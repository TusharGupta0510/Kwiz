package com.mxkahoot.analytics.dto;

public record PodiumDto(
        int rank,
        String playerId,
        String nickname,
        long totalScore,
        int questionsAnswered
) {}
