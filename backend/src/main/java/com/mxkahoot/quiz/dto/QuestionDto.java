package com.mxkahoot.quiz.dto;

import com.mxkahoot.quiz.QuestionType;
import jakarta.validation.constraints.*;

import java.util.List;
import java.util.UUID;

public record QuestionDto(
        UUID id,
        @NotBlank String text,
        @NotNull QuestionType type,
        String mediaUrl,
        @Min(5) @Max(120) int timeLimitSeconds,
        int position,
        @NotEmpty List<AnswerOptionDto> options
) {
    public record AnswerOptionDto(
            UUID id,
            @NotBlank String text,
            boolean correct,
            int position
    ) {}
}
