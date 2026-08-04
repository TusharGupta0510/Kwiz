package com.mxkahoot.analytics.dto;

import java.util.List;

public record QuestionStatsDto(
        int questionIndex,
        String questionText,
        int totalAnswers,
        int correctAnswers,
        int incorrectAnswers,
        double accuracyPercent,
        List<OptionStatDto> options,
        // Populated for TEXT_ANSWER questions (no options to aggregate over);
        // empty for MCQ/MSQ/TRUE_FALSE.
        List<TextResponseDto> textResponses
) {
    public record OptionStatDto(
            String text,
            boolean correct,
            int pickCount
    ) {}

    public record TextResponseDto(
            String playerId,
            String nickname,
            String answerText
    ) {}
}
