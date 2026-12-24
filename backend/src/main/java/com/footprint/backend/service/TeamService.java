package com.footprint.backend.service;

import com.footprint.backend.entity.Team;
import com.footprint.backend.entity.TeamMember;
import com.footprint.backend.exception.NotFoundException;
import com.footprint.backend.repository.TeamMemberRepository;
import com.footprint.backend.repository.TeamRepository;
import org.springframework.stereotype.Service;

import java.util.List;

// 조와 조원을 조회합니다. 조가 없으면 NotFoundException(404)을 던집니다.
// 그 조의 조원도 아니고 그 과제를 만든 교수도 아니면 TeamAccessChecker가 ForbiddenException(403)을 던집니다.
// 엔티티를 그대로 돌려주고, 응답 DTO로 바꾸는 일은 Controller가 합니다.
@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final TeamAccessChecker teamAccessChecker;

    // 필요한 부품 3개를 Spring이 생성자로 넣어 줍니다(생성자 주입).
    public TeamService(TeamRepository teamRepository,
                       TeamMemberRepository teamMemberRepository,
                       TeamAccessChecker teamAccessChecker) {
        this.teamRepository = teamRepository;
        this.teamMemberRepository = teamMemberRepository;
        this.teamAccessChecker = teamAccessChecker;
    }

    // 조 번호로 조를 찾고, 로그인한 회원이 이 조를 봐도 되는지 확인합니다.
    // 먼저 조를 찾아야 권한을 검사할 수 있으므로 404 검사가 403 검사보다 먼저입니다.
    public Team findById(Long teamId, Long memberId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new NotFoundException("조가 없습니다. id=" + teamId));
        teamAccessChecker.checkTeamAccess(team, memberId);
        return team;
    }

    // 조의 조원 기록을 합류한 순서(id 작은 순)로 돌려줍니다. 조장이 맨 앞입니다.
    // 404와 403 검사는 findById를 다시 불러서 같게 합니다. 돌려받은 조는 쓰지 않습니다.
    public List<TeamMember> findMembers(Long teamId, Long memberId) {
        findById(teamId, memberId);
        return teamMemberRepository.findByTeamIdOrderByIdAsc(teamId);
    }
}
