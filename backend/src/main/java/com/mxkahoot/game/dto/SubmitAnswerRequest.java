package com.mxkahoot.game.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record SubmitAnswerRequest(
        @NotEmpty String sessionId,
        // One or more selected option IDs. MCQ/TRUE_FALSE send a single element;
        // MSQ may send several. Correctness = the selected set exactly equals the
        // set of correct options for the question. Empty/absent for TEXT_ANSWER,
        // which submits via answerText instead — GameSessionService branches on
        // the question's type, not on which of these two fields is populated.
        List<String> selectedOptionIds,
        // Free-text response for TEXT_ANSWER questions; null/ignored otherwise.
        String answerText,
        // Client-supplied identity for guest players (no JWT). Ignored when the
        // WebSocket connection is authenticated — the principal wins in that case.
        String playerId
) {}
