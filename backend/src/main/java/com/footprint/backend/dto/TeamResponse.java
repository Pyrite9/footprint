package com.footprint.backend.dto;

import com.footprint.backend.entity.AssignmentPhase;
import com.footprint.backend.entity.Team;

import java.time.LocalDate;

// GET /teams/{teamId}가 돌려주는 조 정보입니다. 조의 값 2개와 그 조가 속한 과제의 값 5개를 담습니다.
// 값의 이름과 순서는 docs/api-draft.md의 응답 JSON과 같습니다. 초대 코드처럼 화면에 필요 없는 값은 담지 않습니다.
public record TeamResponse(Long id, String name, Long assignmentId, String assignmentTitle, AssignmentPhase phase,
                           LocalDate startDate, LocalDate endDate) {

    // Team 엔티티 하나를 받아서 응답 DTO로 바꿉니다. 과제 값은 team.getAssignment()를 거쳐서 꺼냅니다.
    // 값은 record의 순서대로 넣습니다. startDate와 endDate는 타입이 같아서 순서가 바뀌어도 컴파일 에러가 나지 않으니 조심합니다.
    public static TeamResponse from(Team team) {
        return new TeamResponse(
                team.getId(),
                team.getName(),
                team.getAssignment().getId(),
                team.getAssignment().getTitle(),
                team.getAssignment().getPhase(),
                team.getAssignment().getStartDate(),
                team.getAssignment().getEndDate());
    }
}
