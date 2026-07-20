package com.mxkahoot.game.model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class AnswerSubmission implements Serializable {

    private String playerId;
    private List<String> selectedOptionIds = new ArrayList<>();
    private long submittedAtMs;
    private boolean correct;
    private long pointsAwarded;

    public AnswerSubmission() {}

    public AnswerSubmission(String playerId, List<String> selectedOptionIds, long submittedAtMs) {
        this.playerId = playerId;
        this.selectedOptionIds = selectedOptionIds;
        this.submittedAtMs = submittedAtMs;
    }

    public String getPlayerId() { return playerId; }
    public void setPlayerId(String playerId) { this.playerId = playerId; }
    public List<String> getSelectedOptionIds() { return selectedOptionIds; }
    public void setSelectedOptionIds(List<String> selectedOptionIds) { this.selectedOptionIds = selectedOptionIds; }
    public long getSubmittedAtMs() { return submittedAtMs; }
    public void setSubmittedAtMs(long submittedAtMs) { this.submittedAtMs = submittedAtMs; }
    public boolean isCorrect() { return correct; }
    public void setCorrect(boolean correct) { this.correct = correct; }
    public long getPointsAwarded() { return pointsAwarded; }
    public void setPointsAwarded(long pointsAwarded) { this.pointsAwarded = pointsAwarded; }
}
