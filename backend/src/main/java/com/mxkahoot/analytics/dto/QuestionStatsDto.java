package com.mxkahoot.analytics.dto;

import java.util.List;

public record QuestionStatsDto(
        int questionIndex,
        String questionText,
        int totalAnswers,
        int correctAnswers,
        int incorrectAnswers,
        double accuracyPercent,
        List<OptionStatDto> options
) {
    public record OptionStatDto(
            String text,
            boolean correct,
            int pickCount
    ) {}
}
