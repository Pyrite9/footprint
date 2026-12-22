package com.footprint.backend.dto;

import com.footprint.backend.entity.TeamMember;

// 과제 상세 화면의 조 목록에서 조 하나를 나타내는 응답 모양입니다.
// 조마다 조장이 한 명이라서, 조장 기록(TeamMember) 하나로 조 번호, 조 이름, 조장 이름을 함께 꺼냅니다.
public record TeamSummaryResponse(Long id, String name, String leaderName) {

    // 조장 기록 하나를 조 요약 하나로 바꿉니다.
    // 조 번호와 조 이름은 조(getTeam())에서, 조장 이름은 회원(getMember())에서 꺼냅니다.
    public static TeamSummaryResponse from(TeamMember leader) {
        return new TeamSummaryResponse(leader.getTeam().getId(), leader.getTeam().getName(),
                leader.getMember().getName());
    }
}
