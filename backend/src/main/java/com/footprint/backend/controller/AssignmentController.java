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

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @GetMapping
    public List<AssignmentResponse> findAll(@AuthenticationPrincipal Long memberId) {
        return assignmentService.findAllForMember(memberId).stream()
                .map(AssignmentResponse::from)
                .toList();
    }

    @GetMapping("/{assignmentId}")
    public AssignmentDetailResponse findById(@AuthenticationPrincipal Long memberId,
                                            @PathVariable Long assignmentId) {
        Assignment assignment = assignmentService.findById(assignmentId, memberId);
        List<TeamMember> leaders = assignmentService.findVisibleTeamLeaders(assignment, memberId);
        return AssignmentDetailResponse.from(assignment, leaders);
    }

    @PostMapping
    public AssignmentResponse create(@AuthenticationPrincipal Long memberId,
                                    @Valid @RequestBody AssignmentCreateRequest request) {
        Assignment assignment = assignmentService.create(request.title(), request.startDate(), request.endDate(),
                request.leaderEmails(), memberId);
        return AssignmentResponse.from(assignment);
    }
}
