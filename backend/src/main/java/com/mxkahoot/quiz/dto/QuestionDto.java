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
        // Required to be non-empty for MCQ/MSQ/TRUE_FALSE, enforced in
        // QuizService (type-conditional) rather than here — TEXT_ANSWER
        // questions have no options at all.
        @NotNull List<AnswerOptionDto> options,
        // TEXT_ANSWER-only configuration; null/ignored for option-based types.
        String placeholderText,
        @Min(1) @Max(2000) Integer characterLimit
) {
    public record AnswerOptionDto(
            UUID id,
            @NotBlank String text,
            boolean correct,
            int position
    ) {}
}
