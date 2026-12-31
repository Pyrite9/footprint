package com.footprint.backend.dto;

import jakarta.validation.constraints.NotBlank;

// 학생이 조에 합류할 때 보내는 요청 body의 모양입니다. 초대 코드 하나만 받습니다.
// 누가 합류하는지는 body로 받지 않고 로그인 token에서 꺼냅니다. 남의 이름으로 합류하지 못하게 하기 위해서입니다.
public record TeamJoinRequest(
        // 초대 코드입니다. 비어 있거나 공백뿐이면 @Valid 검사에 걸려 400이 나갑니다.
        @NotBlank String inviteCode) {
}
