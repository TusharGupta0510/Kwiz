package com.mxkahoot.game.dto;

public record LeaderboardEntry(
        int rank,
        String playerId,
        String nickname,
        long score
) {}
