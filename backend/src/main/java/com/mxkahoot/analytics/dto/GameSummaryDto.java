package com.mxkahoot.analytics.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record GameSummaryDto(
        UUID id,
        String sessionId,
        UUID quizId,
        String quizTitle,
        UUID hostId,
        String hostDisplayName,
        int playerCount,
        Instant playedAt,
        List<PodiumDto> podium,
        List<QuestionStatsDto> questions
) {}
