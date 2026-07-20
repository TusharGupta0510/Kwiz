package com.mxkahoot.game.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;
import org.springframework.data.redis.core.TimeToLive;
import org.springframework.data.redis.core.index.Indexed;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@RedisHash("game_session")
public class GameSession implements Serializable {

    @Id
    private String id;

    @Indexed
    private String pin;

    private String quizId;
    private String hostId;
    private GameState state;
    private int currentQuestionIndex;
    private long questionStartedAtMs;

    private Map<String, PlayerSession> players = new HashMap<>();

    // submissions for the current question only — cleared each round
    private List<AnswerSubmission> currentSubmissions = new ArrayList<>();

    // per-question answer distribution, accumulated across the whole game (for reports)
    private List<QuestionStat> questionStats = new ArrayList<>();

    @TimeToLive(unit = TimeUnit.MINUTES)
    private long ttlMinutes = 120;

    public GameSession() {}

    public GameSession(String id, String pin, String quizId, String hostId) {
        this.id = id;
        this.pin = pin;
        this.quizId = quizId;
        this.hostId = hostId;
        this.state = GameState.LOBBY;
        this.currentQuestionIndex = 0;
    }

    public void addPlayer(PlayerSession player) {
        players.put(player.getPlayerId(), player);
    }

    public void removePlayer(String playerId) {
        PlayerSession p = players.get(playerId);
        if (p != null) p.setConnected(false);
    }

    public void recordSubmission(AnswerSubmission submission) {
        currentSubmissions.add(submission);
    }

    public void advanceQuestion() {
        currentQuestionIndex++;
        currentSubmissions.clear();
    }

    public boolean hasPlayerAnswered(String playerId) {
        return currentSubmissions.stream()
                .anyMatch(s -> s.getPlayerId().equals(playerId));
    }

    public String getId() { return id; }
    public String getPin() { return pin; }
    public String getQuizId() { return quizId; }
    public String getHostId() { return hostId; }
    public GameState getState() { return state; }
    public void setState(GameState state) { this.state = state; }
    public int getCurrentQuestionIndex() { return currentQuestionIndex; }
    public long getQuestionStartedAtMs() { return questionStartedAtMs; }
    public void setQuestionStartedAtMs(long ms) { this.questionStartedAtMs = ms; }
    public Map<String, PlayerSession> getPlayers() { return players; }
    public List<AnswerSubmission> getCurrentSubmissions() { return currentSubmissions; }
    public List<QuestionStat> getQuestionStats() { return questionStats; }
    public long getTtlMinutes() { return ttlMinutes; }
}
