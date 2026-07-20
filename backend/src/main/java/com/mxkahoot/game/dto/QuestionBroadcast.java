package com.mxkahoot.game.dto;

import com.mxkahoot.quiz.QuestionType;

import java.util.List;

public record QuestionBroadcast(
        int questionIndex,
        int totalQuestions,
        String questionId,
        String text,
        QuestionType type,
        String mediaUrl,
        int timeLimitSeconds,
        List<OptionBroadcast> options
) {
    // Options sent to players never include isCorrect — revealed only after time expires
    public record OptionBroadcast(String id, String text, int position) {}
}
