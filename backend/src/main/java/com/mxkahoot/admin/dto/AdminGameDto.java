package com.mxkahoot.admin.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * Lean summary row for the admin Games list — avoids GameSummaryDto's eager
 * podium/question-stats loading, which the table view doesn't need.
 */
public record AdminGameDto(
        UUID id,
        String sessionId,
        UUID quizId,
        String quizTitle,
        UUID hostId,
        String hostDisplayName,
        int playerCount,
        Instant playedAt
) {}
