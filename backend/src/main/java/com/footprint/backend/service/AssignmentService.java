package com.footprint.backend.service;

import com.footprint.backend.entity.Assignment;
import com.footprint.backend.entity.Member;
import com.footprint.backend.entity.MemberType;
import com.footprint.backend.entity.Team;
import com.footprint.backend.entity.TeamMember;
import com.footprint.backend.exception.ForbiddenException;
import com.footprint.backend.exception.InvalidInputException;
import com.footprint.backend.exception.NotFoundException;
import com.footprint.backend.repository.AssignmentRepository;
import com.footprint.backend.repository.MemberRepository;
import com.footprint.backend.repository.TeamMemberRepository;
import com.footprint.backend.repository.TeamRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

// 과제 목록 조회, 과제 상세 조회, 과제 생성을 처리합니다.
// 누가 볼 수 있는지는 TeamAccessChecker로 확인하고, 과제 생성은 교수만 할 수 있게 막습니다.
@Service
public class AssignmentService {

    // 로그인한 회원을 찾을 때 씁니다. 없으면 MemberService가 404를 던집니다.
    private final MemberService memberService;
    // 과제를 저장하고 조회합니다.
    private final AssignmentRepository assignmentRepository;
    // 조 참여 기록(조원, 조장)을 저장하고 조회합니다.
    private final TeamMemberRepository teamMemberRepository;
    // 과제에 접근해도 되는지 확인합니다. 권한 검사는 이 클래스에 모여 있습니다.
    private final TeamAccessChecker teamAccessChecker;
    // 조장 이메일로 회원을 찾을 때 씁니다. 없으면 404가 아니라 400을 던지려고 Repository를 직접 씁니다.
    private final MemberRepository memberRepository;
    // 과제를 만들 때 조를 저장합니다.
    private final TeamRepository teamRepository;

    // 필요한 부품을 생성자로 받습니다. Spring이 알아서 넣어 줍니다(@Autowired를 쓰지 않습니다).
    public AssignmentService(MemberService memberService, AssignmentRepository assignmentRepository,
                             TeamMemberRepository teamMemberRepository, TeamAccessChecker teamAccessChecker,
                             MemberRepository memberRepository, TeamRepository teamRepository) {
        this.memberService = memberService;
        this.assignmentRepository = assignmentRepository;
        this.teamMemberRepository = teamMemberRepository;
        this.teamAccessChecker = teamAccessChecker;
        this.memberRepository = memberRepository;
        this.teamRepository = teamRepository;
    }

    // 로그인한 회원이 볼 수 있는 과제 목록을 최신순으로 돌려줍니다.
    // 교수는 자기가 만든 과제를, 학생은 조원으로 참여한 과제를 받습니다. 볼 과제가 없으면 빈 목록입니다.
    public List<Assignment> findAllForMember(Long memberId) {
        Member member = memberService.findById(memberId);
        if (member.getMemberType() == MemberType.PROFESSOR) {
            return assignmentRepository.findByProfessorIdOrderByIdDesc(memberId);
        }
        // 학생은 조 참여 기록을 최신순으로 받아, 기록마다 조 → 과제로 따라가 목록에 담습니다.
        // 한 학생은 한 과제에서 한 조에만 있어서 같은 과제가 두 번 들어가지 않습니다.
        List<Assignment> assignments = new ArrayList<>();
        for (TeamMember teamMember : teamMemberRepository.findByMemberIdOrderByIdDesc(memberId)) {
            assignments.add(teamMember.getTeam().getAssignment());
        }
        return assignments;
    }

    // 과제 번호로 과제를 찾고, 볼 권한이 있는지 확인한 뒤 돌려줍니다.
    // 과제가 없으면 404, 만든 교수도 아니고 조원도 아니면 403입니다.
    public Assignment findById(Long assignmentId, Long memberId) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new NotFoundException("과제가 없습니다. id=" + assignmentId));
        teamAccessChecker.checkAssignmentAccess(assignment, memberId);
        return assignment;
    }

    // 과제 상세에 보여 줄 조의 조장 기록을 돌려줍니다.
    // 과제를 만든 교수는 조 전부를, 학생은 자기 조 하나만 받습니다.
    public List<TeamMember> findVisibleTeamLeaders(Assignment assignment, Long memberId) {
        if (teamAccessChecker.isProfessorOf(assignment, memberId)) {
            return teamMemberRepository.findByTeamAssignmentIdAndLeaderTrueOrderByTeamId(assignment.getId());
        }
        // 교수가 아니면 내 조 참여 기록을 찾습니다. 조원이 아니면 여기서 403이 나갑니다.
        TeamMember myTeamMember = teamAccessChecker.checkAssignmentMember(assignment, memberId);
        Long myTeamId = myTeamMember.getTeam().getId();
        // 내 조의 조장 기록을 찾습니다. 조장은 과제를 만들 때 함께 저장되므로 보통 항상 있습니다.
        TeamMember leader = teamMemberRepository.findByTeamIdAndLeaderTrue(myTeamId)
                .orElseThrow(() -> new NotFoundException("조장이 없습니다. teamId=" + myTeamId));
        return List.of(leader);
    }

    // 교수가 과제, 조, 조장을 한 번에 만듭니다. 조 개수는 조장 이메일 개수와 같습니다.
    // @Transactional: 과제, 조, 조장 저장을 하나로 묶습니다. 중간에 예외가 나면 앞에서 저장한 것도 모두 취소됩니다.
    @Transactional
    public Assignment create(String title, LocalDate startDate, LocalDate endDate,
                             List<String> leaderEmails, Long memberId) {
        Member professor = memberService.findById(memberId);
        checkProfessor(professor);
        if (endDate.isBefore(startDate)) {
            throw new InvalidInputException("종료일이 시작일보다 앞입니다");
        }
        // 조장 이메일 검사를 저장하기 전에 모두 끝냅니다. 틀린 이메일이 있으면 아무것도 저장하지 않습니다.
        List<Member> leaders = findLeaders(leaderEmails);

        Assignment assignment = assignmentRepository.save(new Assignment(title, startDate, endDate, professor));
        // 조장 순서대로 "1조", "2조"를 만들고, 그 조에 조장 기록을 저장합니다. true는 조장이라는 뜻입니다.
        for (int i = 0; i < leaders.size(); i++) {
            Team team = teamRepository.save(new Team(assignment, (i + 1) + "조"));
            teamMemberRepository.save(new TeamMember(team, leaders.get(i), true));
        }
        return assignment;
    }

    // 교수인지 확인합니다. 학생이면 403을 던집니다.
    private void checkProfessor(Member member) {
        if (member.getMemberType() != MemberType.PROFESSOR) {
            throw new ForbiddenException("교수만 과제를 만들 수 있습니다");
        }
    }

    // 조장 이메일을 하나씩 검사하고, 통과한 회원을 받은 순서대로 담아 돌려줍니다.
    // 같은 이메일이 두 번 있거나, 가입하지 않았거나, 학생이 아니면 400을 던집니다.
    private List<Member> findLeaders(List<String> leaderEmails) {
        Set<String> seenEmails = new HashSet<>();
        List<Member> leaders = new ArrayList<>();
        for (String email : leaderEmails) {
            // Set의 add는 이미 있는 값이면 false를 돌려줍니다. 이것으로 중복 이메일을 찾습니다.
            if (!seenEmails.add(email)) {
                throw new InvalidInputException("같은 이메일을 두 조의 조장으로 지정할 수 없습니다: " + email);
            }
            Member member = memberRepository.findByEmail(email)
                    .orElseThrow(() -> new InvalidInputException("가입하지 않은 이메일입니다: " + email));
            if (member.getMemberType() != MemberType.STUDENT) {
                throw new InvalidInputException("학생이 아닌 회원은 조장이 될 수 없습니다: " + email);
            }
            leaders.add(member);
        }
        return leaders;
    }
}
