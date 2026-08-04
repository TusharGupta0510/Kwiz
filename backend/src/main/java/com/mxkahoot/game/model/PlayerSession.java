package com.mxkahoot.game.model;

import java.io.Serializable;

public class PlayerSession implements Serializable {

    private String playerId;
    private String nickname;
    private String email;
    private long totalScore;
    private int questionsAnswered;
    private boolean connected;

    public PlayerSession() {}

    public PlayerSession(String playerId, String nickname, String email) {
        this.playerId = playerId;
        this.nickname = nickname;
        this.email = email;
        this.totalScore = 0;
        this.questionsAnswered = 0;
        this.connected = true;
    }

    public void addScore(long points) {
        this.totalScore += points;
        this.questionsAnswered++;
    }

    public String getPlayerId() { return playerId; }
    public void setPlayerId(String playerId) { this.playerId = playerId; }
    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public long getTotalScore() { return totalScore; }
    public void setTotalScore(long totalScore) { this.totalScore = totalScore; }
    public int getQuestionsAnswered() { return questionsAnswered; }
    public void setQuestionsAnswered(int questionsAnswered) { this.questionsAnswered = questionsAnswered; }
    public boolean isConnected() { return connected; }
    public void setConnected(boolean connected) { this.connected = connected; }
}
