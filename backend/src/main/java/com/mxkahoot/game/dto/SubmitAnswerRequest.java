package com.mxkahoot.game.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record SubmitAnswerRequest(
        @NotEmpty String sessionId,
        // One or more selected option IDs. MCQ/TRUE_FALSE send a single element;
        // MSQ may send several. Correctness = the selected set exactly equals the
        // set of correct options for the question.
        @NotEmpty List<String> selectedOptionIds,
        // Client-supplied identity for guest players (no JWT). Ignored when the
        // WebSocket connection is authenticated — the principal wins in that case.
        String playerId
) {}
