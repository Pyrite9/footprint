package com.footprint.backend.controller;

import com.footprint.backend.dto.InviteCodeResponse;
import com.footprint.backend.dto.TeamJoinPreviewResponse;
import com.footprint.backend.dto.TeamJoinRequest;
import com.footprint.backend.dto.TeamMemberResponse;
import com.footprint.backend.dto.TeamResponse;
import com.footprint.backend.service.TeamService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// 조 정보, 조원 목록, 초대 코드, 합류 미리보기, 합류 요청을 받아 Service를 호출하고, 결과를 응답 DTO로 바꿔 돌려줍니다.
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

    // 조장이 지금 초대 코드를 봅니다(GET /teams/{teamId}/invite-code).
    @GetMapping("/{teamId}/invite-code")
    public InviteCodeResponse findInviteCode(@PathVariable Long teamId, @AuthenticationPrincipal Long memberId) {
        return InviteCodeResponse.from(teamService.findInviteCode(teamId, memberId));
    }

    // 조장이 초대 코드를 새로 발급합니다(POST /teams/{teamId}/invite-code). 주소는 위와 같고 GET과 POST만 다릅니다.
    // 새 코드는 서버가 만들므로 요청 body를 받지 않습니다.
    @PostMapping("/{teamId}/invite-code")
    public InviteCodeResponse issueInviteCode(@PathVariable Long teamId, @AuthenticationPrincipal Long memberId) {
        return InviteCodeResponse.from(teamService.issueInviteCode(teamId, memberId));
    }

    // 합류하기 전에 어느 과제의 어느 조인지 보여 줍니다(GET /teams/join/{inviteCode}).
    // 초대 코드는 숫자가 아니라 글자라서 String으로 받습니다.
    @GetMapping("/join/{inviteCode}")
    public TeamJoinPreviewResponse findJoinPreview(@PathVariable String inviteCode, @AuthenticationPrincipal Long memberId) {
        return TeamJoinPreviewResponse.from(teamService.findJoinPreview(inviteCode, memberId));
    }

    // 초대 코드로 조에 합류합니다(POST /teams/join). 합류한 조의 정보를 돌려줍니다.
    // @RequestBody는 요청 body의 JSON을 TeamJoinRequest에 담고, @Valid는 그 안의 @NotBlank를 검사하게 합니다.
    @PostMapping("/join")
    public TeamResponse join(@Valid @RequestBody TeamJoinRequest request, @AuthenticationPrincipal Long memberId) {
        return TeamResponse.from(teamService.join(request.inviteCode(), memberId));
    }
}
