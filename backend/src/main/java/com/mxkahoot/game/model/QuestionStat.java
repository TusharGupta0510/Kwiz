package com.mxkahoot.game.model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

/**
 * Per-question answer distribution, accumulated during the game (at the
 * QUESTION → LEADERBOARD transition, while that question's submissions are still
 * in the session). Retained for the whole game so reports can be built at finish.
 */
public class QuestionStat implements Serializable {

    private String questionId;
    private int questionIndex;
    private String questionText;
    private int totalAnswers;      // how many players submitted an answer
    private int correctAnswers;    // how many were fully correct (exact-match)
    private List<OptionStat> options = new ArrayList<>();
    // Per-player answer for this question (for the "who answered what" export).
    // Only players who submitted appear here; absent players are "Not Answered".
    private List<PlayerAnswer> playerAnswers = new ArrayList<>();

    public QuestionStat() {}

    public QuestionStat(String questionId, int questionIndex, String questionText) {
        this.questionId = questionId;
        this.questionIndex = questionIndex;
        this.questionText = questionText;
    }

    public String getQuestionId() { return questionId; }
    public void setQuestionId(String questionId) { this.questionId = questionId; }
    public int getQuestionIndex() { return questionIndex; }
    public void setQuestionIndex(int questionIndex) { this.questionIndex = questionIndex; }
    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }
    public int getTotalAnswers() { return totalAnswers; }
    public void setTotalAnswers(int totalAnswers) { this.totalAnswers = totalAnswers; }
    public int getCorrectAnswers() { return correctAnswers; }
    public void setCorrectAnswers(int correctAnswers) { this.correctAnswers = correctAnswers; }
    public List<OptionStat> getOptions() { return options; }
    public void setOptions(List<OptionStat> options) { this.options = options; }
    public List<PlayerAnswer> getPlayerAnswers() { return playerAnswers; }
    public void setPlayerAnswers(List<PlayerAnswer> playerAnswers) { this.playerAnswers = playerAnswers; }

    /** One player's answer to this question, for the per-player export. */
    public static class PlayerAnswer implements Serializable {
        private String playerId;
        private String answerText;
        private boolean correct;

        public PlayerAnswer() {}

        public PlayerAnswer(String playerId, String answerText, boolean correct) {
            this.playerId = playerId;
            this.answerText = answerText;
            this.correct = correct;
        }

        public String getPlayerId() { return playerId; }
        public void setPlayerId(String playerId) { this.playerId = playerId; }
        public String getAnswerText() { return answerText; }
        public void setAnswerText(String answerText) { this.answerText = answerText; }
        public boolean isCorrect() { return correct; }
        public void setCorrect(boolean correct) { this.correct = correct; }
    }

    /** Per-option pick count within a question. */
    public static class OptionStat implements Serializable {
        private String optionId;
        private String text;
        private boolean correct;
        private int pickCount;   // how many players selected this option

        public OptionStat() {}

        public OptionStat(String optionId, String text, boolean correct, int pickCount) {
            this.optionId = optionId;
            this.text = text;
            this.correct = correct;
            this.pickCount = pickCount;
        }

        public String getOptionId() { return optionId; }
        public void setOptionId(String optionId) { this.optionId = optionId; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public boolean isCorrect() { return correct; }
        public void setCorrect(boolean correct) { this.correct = correct; }
        public int getPickCount() { return pickCount; }
        public void setPickCount(int pickCount) { this.pickCount = pickCount; }
    }
}
