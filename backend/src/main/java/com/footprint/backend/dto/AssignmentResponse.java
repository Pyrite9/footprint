package com.footprint.backend.dto;

import com.footprint.backend.entity.Assignment;
import com.footprint.backend.entity.AssignmentPhase;

import java.time.LocalDate;
import java.time.LocalDateTime;

// 과제 하나를 화면에 돌려줄 때 쓰는 응답 모양입니다. 과제 목록 조회, 과제 생성, 평가 시작이 모두 이 모양으로 응답합니다.
// from은 Assignment Entity에서 필요한 값만 꺼내 이 DTO로 바꿉니다.
public record AssignmentResponse(Long id, String title, LocalDate startDate, LocalDate endDate,
                                 AssignmentPhase phase, LocalDateTime evaluationStartedAt) {

    // 과제 Entity에서 화면에 보낼 값 6개를 꺼내 응답 DTO로 바꿉니다.
    // 교수 같은 연관 Entity는 꺼내지 않아서, 응답에 교수 정보나 비밀번호가 섞여 나가지 않습니다.
    public static AssignmentResponse from(Assignment assignment) {
        return new AssignmentResponse(assignment.getId(), assignment.getTitle(), assignment.getStartDate(),
                assignment.getEndDate(), assignment.getPhase(), assignment.getEvaluationStartedAt());
    }
}
