package com.mxkahoot.game.dto;

import jakarta.validation.constraints.NotBlank;

public record StartGameRequest(@NotBlank String sessionId) {}
