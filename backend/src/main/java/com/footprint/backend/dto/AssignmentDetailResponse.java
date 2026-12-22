package com.footprint.backend.dto;

import com.footprint.backend.entity.Assignment;
import com.footprint.backend.entity.AssignmentPhase;
import com.footprint.backend.entity.TeamMember;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

// 과제 상세 조회의 응답 모양입니다. 과제 정보에 교수 이름과 조 목록을 더했습니다.
// 조 목록은 보는 사람에 따라 다릅니다. 과제를 만든 교수는 조 전부를, 학생은 자기 조만 받습니다.
public record AssignmentDetailResponse(Long id, String title, LocalDate startDate, LocalDate endDate,
                                AssignmentPhase phase, LocalDateTime evaluationStartedAt,
                                String professorName, List<TeamSummaryResponse> teams) {

        public static AssignmentDetailResponse from(Assignment assignment, List<TeamMember> leaders) {
        List<TeamSummaryResponse> teams = leaders.stream()
                .map(TeamSummaryResponse::from)
                .toList();
        return new AssignmentDetailResponse(assignment.getId(), assignment.getTitle(), assignment.getStartDate(),
                assignment.getEndDate(), assignment.getPhase(), assignment.getEvaluationStartedAt(),
                assignment.getProfessor().getName(), teams);
        }
}
