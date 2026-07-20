package com.mxkahoot.quiz.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record QuizDto(
        UUID id,
        @NotBlank @Size(max = 255) String title,
        String description,
        boolean isPublic,
        boolean showAnswerCorrectness,
        String coverImageUrl,
        @Valid List<QuestionDto> questions,
        int questionCount,
        UUID ownerId,
        String ownerDisplayName,
        Instant createdAt,
        Instant updatedAt
) {}
