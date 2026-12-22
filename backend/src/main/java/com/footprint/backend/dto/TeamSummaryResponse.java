package com.footprint.backend.dto;

import com.footprint.backend.entity.TeamMember;

// 과제 상세 화면의 조 목록에서 조 하나를 나타내는 응답 모양입니다.
// 조마다 조장이 한 명이라서, 조장 기록(TeamMember) 하나로 조 번호, 조 이름, 조장 이름을 함께 꺼냅니다.
public record TeamSummaryResponse(Long id, String name, String leaderName) {

    public static TeamSummaryResponse from(TeamMember leader) {
        return new TeamSummaryResponse(leader.getTeam().getId(), leader.getTeam().getName(),
                leader.getMember().getName());
    }
}
