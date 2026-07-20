package com.mxkahoot.game.dto;

public record SubmitAnswerResponse(
        // Whether answer correctness is being revealed to the player for this quiz.
        // When false, `correct` and `pointsAwarded` are withheld (sent as false/0) so
        // the client cannot reveal whether the answer was right — only the cumulative
        // score on the between-round leaderboard is shown.
        boolean revealed,
        boolean correct,
        long pointsAwarded,
        long totalScore,
        int rank
) {}
