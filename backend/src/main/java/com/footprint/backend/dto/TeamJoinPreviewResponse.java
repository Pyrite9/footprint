package com.footprint.backend.dto;

import com.footprint.backend.entity.TeamMember;

// GET /teams/join/{inviteCode}가 돌려주는 합류 전 미리보기입니다. 과제 제목, 조 이름, 조장 이름만 담습니다.
// 아직 조원이 아닌 사람이 보는 응답이라서 조 번호나 조원 목록은 담지 않습니다.
public record TeamJoinPreviewResponse(String assignmentTitle, String teamName, String leaderName) {

    // 조장의 조 참여 기록 하나에서 값 3개를 모두 꺼냅니다. 조와 과제는 leader.getTeam()을 거쳐서 갑니다.
    public static TeamJoinPreviewResponse from(TeamMember leader) {
        return new TeamJoinPreviewResponse(
                leader.getTeam().getAssignment().getTitle(),
                leader.getTeam().getName(),
                leader.getMember().getName());
    }
}
