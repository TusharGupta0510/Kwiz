package com.mxkahoot.analytics;

import com.mxkahoot.common.entity.BaseEntity;
import jakarta.persistence.*;

/**
 * One player's answer to one question in a finished game — the "who answered
 * what" record the Excel export needs. answerText is null when the player
 * never submitted for that question (rendered as "Not Answered" in exports).
 */
@Entity
@Table(name = "player_question_answers")
public class PlayerQuestionAnswer extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_result_id", nullable = false)
    private GameResult gameResult;

    @Column(nullable = false)
    private int questionIndex;

    @Column(nullable = false)
    private String playerId;

    @Column(columnDefinition = "TEXT")
    private String answerText;

    @Column(nullable = false)
    private boolean correct;

    protected PlayerQuestionAnswer() {}

    public PlayerQuestionAnswer(GameResult gameResult, int questionIndex, String playerId,
                                String answerText, boolean correct) {
        this.gameResult = gameResult;
        this.questionIndex = questionIndex;
        this.playerId = playerId;
        this.answerText = answerText;
        this.correct = correct;
    }

    public GameResult getGameResult() { return gameResult; }
    public int getQuestionIndex() { return questionIndex; }
    public String getPlayerId() { return playerId; }
    public String getAnswerText() { return answerText; }
    public boolean isCorrect() { return correct; }
}
