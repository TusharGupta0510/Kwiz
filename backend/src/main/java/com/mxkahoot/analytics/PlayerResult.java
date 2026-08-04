package com.mxkahoot.analytics;

import com.mxkahoot.common.entity.BaseEntity;
import jakarta.persistence.*;

@Entity
@Table(name = "player_results")
public class PlayerResult extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_result_id", nullable = false)
    private GameResult gameResult;

    @Column(nullable = false)
    private String playerId;

    @Column(nullable = false)
    private String nickname;

    // Nullable: rows persisted before this column existed have no email on record.
    @Column
    private String email;

    @Column(nullable = false)
    private long totalScore;

    @Column(nullable = false)
    private int rank;

    @Column(nullable = false)
    private int questionsAnswered;

    protected PlayerResult() {}

    public PlayerResult(GameResult gameResult, String playerId, String nickname, String email,
                        long totalScore, int rank, int questionsAnswered) {
        this.gameResult = gameResult;
        this.playerId = playerId;
        this.nickname = nickname;
        this.email = email;
        this.totalScore = totalScore;
        this.rank = rank;
        this.questionsAnswered = questionsAnswered;
    }

    public GameResult getGameResult() { return gameResult; }
    public String getPlayerId() { return playerId; }
    public String getNickname() { return nickname; }
    public String getEmail() { return email; }
    public long getTotalScore() { return totalScore; }
    public int getRank() { return rank; }
    public int getQuestionsAnswered() { return questionsAnswered; }
}
