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

    private final MemberService memberService;
    private final AssignmentRepository assignmentRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final TeamAccessChecker teamAccessChecker;
    private final MemberRepository memberRepository;
    private final TeamRepository teamRepository;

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

    public List<Assignment> findAllForMember(Long memberId) {
        Member member = memberService.findById(memberId);
        if (member.getMemberType() == MemberType.PROFESSOR) {
            return assignmentRepository.findByProfessorIdOrderByIdDesc(memberId);
        }
        List<Assignment> assignments = new ArrayList<>();
        for (TeamMember teamMember : teamMemberRepository.findByMemberIdOrderByIdDesc(memberId)) {
            assignments.add(teamMember.getTeam().getAssignment());
        }
        return assignments;
    }

    public Assignment findById(Long assignmentId, Long memberId) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new NotFoundException("과제가 없습니다. id=" + assignmentId));
        teamAccessChecker.checkAssignmentAccess(assignment, memberId);
        return assignment;
    }

    public List<TeamMember> findVisibleTeamLeaders(Assignment assignment, Long memberId) {
        if (teamAccessChecker.isProfessorOf(assignment, memberId)) {
            return teamMemberRepository.findByTeamAssignmentIdAndLeaderTrueOrderByTeamId(assignment.getId());
        }
        TeamMember myTeamMember = teamAccessChecker.checkAssignmentMember(assignment, memberId);
        Long myTeamId = myTeamMember.getTeam().getId();
        TeamMember leader = teamMemberRepository.findByTeamIdAndLeaderTrue(myTeamId)
                .orElseThrow(() -> new NotFoundException("조장이 없습니다. teamId=" + myTeamId));
        return List.of(leader);
    }

    @Transactional
    public Assignment create(String title, LocalDate startDate, LocalDate endDate,
                            List<String> leaderEmails, Long memberId) {
        Member professor = memberService.findById(memberId);
        checkProfessor(professor);
        if (endDate.isBefore(startDate)) {
            throw new InvalidInputException("종료일이 시작일보다 앞입니다");
        }
        List<Member> leaders = findLeaders(leaderEmails);

        Assignment assignment = assignmentRepository.save(new Assignment(title, startDate, endDate, professor));
        for (int i = 0; i < leaders.size(); i++) {
            Team team = teamRepository.save(new Team(assignment, (i + 1) + "조"));
            teamMemberRepository.save(new TeamMember(team, leaders.get(i), true));
        }
        return assignment;
    }

    private void checkProfessor(Member member) {
        if (member.getMemberType() != MemberType.PROFESSOR) {
            throw new ForbiddenException("교수만 과제를 만들 수 있습니다");
        }
    }

    private List<Member> findLeaders(List<String> leaderEmails) {
        Set<String> seenEmails = new HashSet<>();
        List<Member> leaders = new ArrayList<>();
        for (String email : leaderEmails) {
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
