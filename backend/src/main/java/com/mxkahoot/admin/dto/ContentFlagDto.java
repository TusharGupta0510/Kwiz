package com.mxkahoot.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ContentFlagDto(
        @NotNull UUID quizId,
        @NotBlank String reason
) {}
