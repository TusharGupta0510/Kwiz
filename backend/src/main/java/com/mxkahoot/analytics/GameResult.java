package com.mxkahoot.analytics;

import com.mxkahoot.common.entity.BaseEntity;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "game_results")
public class GameResult extends BaseEntity {

    @Column(nullable = false, unique = true)
    private String sessionId;

    @Column(nullable = false)
    private UUID quizId;

    @Column(nullable = false)
    private UUID hostId;

    @Column(nullable = false)
    private int playerCount;

    @Column(nullable = false)
    private Instant playedAt;

    @OneToMany(mappedBy = "gameResult", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("rank ASC")
    private List<PlayerResult> playerResults = new ArrayList<>();

    @OneToMany(mappedBy = "gameResult", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("questionIndex ASC")
    private List<QuestionResult> questionResults = new ArrayList<>();

    protected GameResult() {}

    public GameResult(String sessionId, UUID quizId, UUID hostId, int playerCount, Instant playedAt) {
        this.sessionId = sessionId;
        this.quizId = quizId;
        this.hostId = hostId;
        this.playerCount = playerCount;
        this.playedAt = playedAt;
    }

    public String getSessionId() { return sessionId; }
    public UUID getQuizId() { return quizId; }
    public UUID getHostId() { return hostId; }
    public int getPlayerCount() { return playerCount; }
    public Instant getPlayedAt() { return playedAt; }
    public List<PlayerResult> getPlayerResults() { return playerResults; }
    public List<QuestionResult> getQuestionResults() { return questionResults; }
}
