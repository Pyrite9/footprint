package com.footprint.backend.dto;

import com.footprint.backend.entity.Team;

// 초대 코드 보기와 발급이 돌려주는 응답입니다. 초대 코드 하나만 담습니다.
// 코드를 발급한 적이 없으면 inviteCode는 null입니다.
public record InviteCodeResponse(String inviteCode) {

    // Team 엔티티에서 초대 코드만 꺼내 응답 DTO로 바꿉니다.
    public static InviteCodeResponse from(Team team) {
        return new InviteCodeResponse(team.getInviteCode());
    }
}
