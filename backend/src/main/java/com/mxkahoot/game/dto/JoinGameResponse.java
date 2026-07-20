package com.mxkahoot.game.dto;

public record JoinGameResponse(
        String sessionId,
        String pin,
        String playerId,
        String nickname,
        int playerCount
) {}
