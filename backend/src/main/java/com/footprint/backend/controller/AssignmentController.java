package com.footprint.backend.controller;

import com.footprint.backend.dto.AssignmentCreateRequest;
import com.footprint.backend.dto.AssignmentDetailResponse;
import com.footprint.backend.dto.AssignmentResponse;
import com.footprint.backend.entity.Assignment;
import com.footprint.backend.entity.TeamMember;
import com.footprint.backend.service.AssignmentService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// /assignments로 들어오는 요청을 받아 AssignmentService를 부르고, 돌려받은 Entity를 응답 DTO로 바꿔 돌려줍니다.
@RestController
@RequestMapping("/assignments")
public class AssignmentController {

    // 과제 규칙은 Service가 처리합니다. Controller는 Service만 부릅니다.
    private final AssignmentService assignmentService;

    // AssignmentService를 생성자로 받습니다.
    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    // GET /assignments: 로그인한 회원의 과제 목록을 돌려줍니다.
    // @AuthenticationPrincipal은 token에서 꺼낸 회원 번호를 넣어 줍니다. token이 없으면 여기 오기 전에 401이 나갑니다.
    @GetMapping
    public List<AssignmentResponse> findAll(@AuthenticationPrincipal Long memberId) {
        return assignmentService.findAllForMember(memberId).stream()
                .map(AssignmentResponse::from)
                .toList();
    }

    // GET /assignments/{assignmentId}: 과제 상세와 볼 수 있는 조 목록을 돌려줍니다.
    // @PathVariable은 주소의 {assignmentId} 값을 넣어 줍니다. 숫자가 아니면 여기 오기 전에 400이 나갑니다.
    @GetMapping("/{assignmentId}")
    public AssignmentDetailResponse findById(@AuthenticationPrincipal Long memberId,
                                             @PathVariable Long assignmentId) {
        Assignment assignment = assignmentService.findById(assignmentId, memberId);
        List<TeamMember> leaders = assignmentService.findVisibleTeamLeaders(assignment, memberId);
        return AssignmentDetailResponse.from(assignment, leaders);
    }

    // POST /assignments: 과제를 만들고, 만든 과제를 목록과 같은 모양으로 돌려줍니다.
    // @Valid는 요청 DTO의 입력값 검사를 실행합니다. 이 메서드보다 먼저 돌아서, 빈 값이면 400이 먼저 나갑니다.
    @PostMapping
    public AssignmentResponse create(@AuthenticationPrincipal Long memberId,
                                     @Valid @RequestBody AssignmentCreateRequest request) {
        Assignment assignment = assignmentService.create(request.title(), request.startDate(), request.endDate(),
                request.leaderEmails(), memberId);
        return AssignmentResponse.from(assignment);
    }
}
