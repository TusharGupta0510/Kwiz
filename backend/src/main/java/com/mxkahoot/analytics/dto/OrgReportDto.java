package com.mxkahoot.analytics.dto;

import java.util.List;
import java.util.UUID;

/**
 * Aggregate performance report for an organization or a group, computed over the
 * games played for the quizzes shared/assigned to that scope.
 */
public record OrgReportDto(
        UUID scopeId,           // org id or group id
        String scopeName,
        int quizCount,          // distinct quizzes in scope that have been played
        int gamesPlayed,
        int totalParticipants,
        double averageScore,
        List<QuizPerformanceDto> quizzes
) {
    public record QuizPerformanceDto(
            UUID quizId,
            String quizTitle,
            int gamesPlayed,
            int totalParticipants,
            double averageScore,
            double averageAccuracyPercent   // avg correct% across questions, across games
    ) {}
}
