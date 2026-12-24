package com.footprint.backend.dto;

import com.footprint.backend.entity.TeamMember;

// GET /teams/{teamId}/members가 돌려주는 조원 한 명의 정보입니다. 조원 수만큼 만들어 목록으로 보냅니다.
// id는 조 참여 기록 번호이고, memberId는 회원 번호입니다. 둘은 다른 번호입니다.
// roleName은 역할을 정하기 전이면 null입니다.
public record TeamMemberResponse(Long id, Long memberId, String name, String roleName, boolean leader) {

    // TeamMember 엔티티 하나를 받아서 응답 DTO로 바꿉니다.
    // 회원 번호와 이름은 TeamMember에 없고 Member에 있어서 getMember()를 거쳐서 꺼냅니다.
    // leader는 boolean이라서 getter 이름이 isLeader()입니다.
    public static TeamMemberResponse from(TeamMember teamMember) {
        return new TeamMemberResponse(
                teamMember.getId(),
                teamMember.getMember().getId(),
                teamMember.getMember().getName(),
                teamMember.getRoleName(),
                teamMember.isLeader());
    }
}
