package com.footprint.backend.service;

import com.footprint.backend.entity.Member;
import com.footprint.backend.entity.MemberType;
import com.footprint.backend.entity.Team;
import com.footprint.backend.entity.TeamMember;
import com.footprint.backend.exception.DuplicateException;
import com.footprint.backend.exception.ForbiddenException;
import com.footprint.backend.exception.NotFoundException;
import com.footprint.backend.repository.TeamMemberRepository;
import com.footprint.backend.repository.TeamRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

// 조와 조원을 조회하고, 초대 코드를 보여 주거나 발급하고, 합류 전 미리보기를 처리합니다.
// 권한은 TeamAccessChecker가, 과제 단계는 AssignmentPhaseChecker가 확인합니다. 통과하지 못하면 예외를 던집니다.
// 엔티티를 그대로 돌려주고, 응답 DTO로 바꾸는 일은 Controller가 합니다.
@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final TeamAccessChecker teamAccessChecker;
    private final MemberService memberService;
    private final AssignmentPhaseChecker assignmentPhaseChecker;

    // 필요한 부품 5개를 Spring이 생성자로 넣어 줍니다(생성자 주입).
    public TeamService(TeamRepository teamRepository,
                       TeamMemberRepository teamMemberRepository,
                       TeamAccessChecker teamAccessChecker,
                       MemberService memberService,
                       AssignmentPhaseChecker assignmentPhaseChecker) {
        this.teamRepository = teamRepository;
        this.teamMemberRepository = teamMemberRepository;
        this.teamAccessChecker = teamAccessChecker;
        this.memberService = memberService;
        this.assignmentPhaseChecker = assignmentPhaseChecker;
    }

    // 조 번호로 조를 찾고, 로그인한 회원이 이 조를 봐도 되는지 확인합니다.
    // 먼저 조를 찾아야 권한을 검사할 수 있으므로 404 검사가 403 검사보다 먼저입니다.
    public Team findById(Long teamId, Long memberId) {
        Team team = findTeam(teamId);
        teamAccessChecker.checkTeamAccess(team, memberId);
        return team;
    }

    // 조의 조원 기록을 합류한 순서(id 작은 순)로 돌려줍니다. 조장이 맨 앞입니다.
    // 404와 403 검사는 findById를 다시 불러서 같게 합니다. 돌려받은 조는 쓰지 않습니다.
    public List<TeamMember> findMembers(Long teamId, Long memberId) {
        findById(teamId, memberId);
        return teamMemberRepository.findByTeamIdOrderByIdAsc(teamId);
    }

    // 조장이 지금 유효한 초대 코드를 봅니다. 코드가 들어 있는 조를 돌려줍니다.
    public Team findInviteCode(Long teamId, Long memberId) {
        Team team = findTeam(teamId);
        teamAccessChecker.checkLeader(team, memberId);
        return team;
    }

    // 조장이 초대 코드를 새로 발급합니다. 새 코드로 바꾸면 이전 코드로는 조를 찾을 수 없습니다.
    // @Transactional이 있어서 save를 부르지 않아도 메서드가 끝날 때 바뀐 코드가 저장됩니다.
    @Transactional
    public Team issueInviteCode(Long teamId, Long memberId) {
        Team team = findTeam(teamId);
        teamAccessChecker.checkLeader(team, memberId);
        assignmentPhaseChecker.checkRecording(team.getAssignment());
        team.changeInviteCode(UUID.randomUUID().toString());
        return team;
    }

    // 초대 코드로 조를 찾고, 합류할 수 있는 학생이면 그 조의 조장 기록을 돌려줍니다. 합류는 하지 않습니다.
    public TeamMember findJoinPreview(String inviteCode, Long memberId) {
        Team team = teamRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new NotFoundException("초대 코드가 올바르지 않습니다"));
        checkJoinable(team, memberId);
        return teamMemberRepository.findByTeamIdAndLeaderTrue(team.getId())
                .orElseThrow(() -> new NotFoundException("조장이 없습니다. teamId=" + team.getId()));
    }

    // 조 번호로 조를 찾습니다. 없으면 404입니다. 여러 메서드가 함께 쓰려고 따로 뺐습니다.
    private Team findTeam(Long teamId) {
        return teamRepository.findById(teamId)
                .orElseThrow(() -> new NotFoundException("조가 없습니다. id=" + teamId));
    }

    // 이 회원이 이 조에 합류할 수 있는지 확인합니다. 합류할 수 없으면 예외를 던집니다.
    // 이미 이 조의 조원이면 true, 새로 합류할 수 있으면 false를 돌려줍니다.
    private boolean checkJoinable(Team team, Long memberId) {
        // 학생만 합류할 수 있습니다.
        Member member = memberService.findById(memberId);
        if (member.getMemberType() != MemberType.STUDENT) {
            throw new ForbiddenException("학생만 조에 합류할 수 있습니다");
        }

        // 같은 과제에서 이미 들어간 조가 있는지 봅니다. 같은 조이면 통과, 다른 조이면 409입니다.
        Optional<TeamMember> joined = teamMemberRepository
                .findByTeamAssignmentIdAndMemberId(team.getAssignment().getId(), memberId);
        if (joined.isPresent()) {
            if (joined.get().getTeam().getId().equals(team.getId())) {
                return true;
            }
            throw new DuplicateException("이미 이 과제의 다른 조에 있습니다");
        }

        // 새로 합류하는 것은 기록 단계에서만 됩니다. 평가 단계이면 400입니다.
        assignmentPhaseChecker.checkRecording(team.getAssignment());
        return false;
    }
}
