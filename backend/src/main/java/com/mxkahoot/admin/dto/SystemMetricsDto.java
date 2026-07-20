package com.mxkahoot.admin.dto;

public record SystemMetricsDto(
        long totalUsers,
        long totalQuizzes,
        long totalGamesPlayed,
        long activeGameSessions,
        long totalOrganizations
) {}
