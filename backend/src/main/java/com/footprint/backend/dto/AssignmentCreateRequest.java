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
        @NotBlank @Size(max = 255) String title,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate,
        @NotEmpty List<String> leaderEmails) {
}
