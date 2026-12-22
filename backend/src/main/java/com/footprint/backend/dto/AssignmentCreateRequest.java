package com.footprint.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

// 교수가 과제를 만들 때 보내는 요청 body의 모양입니다. 조장 이메일 개수만큼 조가 만들어집니다.
// 제목이 비었거나 날짜나 조장 이메일이 없으면 @Valid 검사에 걸려 400이 나갑니다.
public record AssignmentCreateRequest(
        // 과제 제목입니다. 비어 있거나 공백뿐이면 안 되고, DB 칸 길이에 맞춰 255자까지만 받습니다.
        @NotBlank @Size(max = 255) String title,
        // 과제 시작일입니다. "2026-12-01" 모양의 글자를 Spring이 LocalDate로 바꿔 줍니다.
        @NotNull LocalDate startDate,
        // 과제 종료일입니다. 시작일보다 앞인지는 여기서 볼 수 없어서 Service가 확인합니다.
        @NotNull LocalDate endDate,
        // 조장으로 지정할 학생 이메일 목록입니다. 이메일 하나가 조 하나가 되므로 적어도 하나는 있어야 합니다.
        @NotEmpty List<String> leaderEmails) {
}
