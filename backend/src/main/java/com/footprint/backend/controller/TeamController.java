package com.footprint.backend.controller;

import com.footprint.backend.dto.TeamMemberResponse;
import com.footprint.backend.dto.TeamResponse;
import com.footprint.backend.service.TeamService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// 조 정보와 조원 목록 요청을 받아 Service를 호출하고, 결과를 응답 DTO로 바꿔 돌려줍니다.
// 이 클래스의 모든 주소는 /teams로 시작합니다.
@RestController
@RequestMapping("/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    // 조 하나의 정보를 돌려줍니다(GET /teams/{teamId}).
    // teamId는 주소에서 꺼내고, memberId는 로그인 token에서 꺼냅니다. 누가 요청했는지는 사용자가 바꿀 수 없는 token에서만 받습니다.
    @GetMapping("/{teamId}")
    public TeamResponse findById(@PathVariable Long teamId, @AuthenticationPrincipal Long memberId) {
        return TeamResponse.from(teamService.findById(teamId, memberId));
    }

    // 조의 조원 목록을 합류한 순서로 돌려줍니다(GET /teams/{teamId}/members).
    // 조원 기록 하나하나를 TeamMemberResponse.from으로 바꾸고 다시 목록으로 모읍니다.
    @GetMapping("/{teamId}/members")
    public List<TeamMemberResponse> findMembers(@PathVariable Long teamId, @AuthenticationPrincipal Long memberId) {
        return teamService.findMembers(teamId, memberId).stream()
                .map(TeamMemberResponse::from)
                .toList();
    }
}
