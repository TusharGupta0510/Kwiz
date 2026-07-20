package com.mxkahoot.analytics;

import com.mxkahoot.common.entity.BaseEntity;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Per-question answer distribution for a finished game, captured during play.
 * Enables the question-wise report (correct/incorrect ratio + per-option picks).
 */
@Entity
@Table(name = "question_results")
public class QuestionResult extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_result_id", nullable = false)
    private GameResult gameResult;

    @Column(nullable = false)
    private int questionIndex;

    @Column(columnDefinition = "TEXT")
    private String questionText;

    @Column(nullable = false)
    private int totalAnswers;

    @Column(nullable = false)
    private int correctAnswers;

    @OneToMany(mappedBy = "questionResult", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<OptionResult> optionResults = new ArrayList<>();

    protected QuestionResult() {}

    public QuestionResult(GameResult gameResult, int questionIndex, String questionText,
                          int totalAnswers, int correctAnswers) {
        this.gameResult = gameResult;
        this.questionIndex = questionIndex;
        this.questionText = questionText;
        this.totalAnswers = totalAnswers;
        this.correctAnswers = correctAnswers;
    }

    public GameResult getGameResult() { return gameResult; }
    public int getQuestionIndex() { return questionIndex; }
    public String getQuestionText() { return questionText; }
    public int getTotalAnswers() { return totalAnswers; }
    public int getCorrectAnswers() { return correctAnswers; }
    public List<OptionResult> getOptionResults() { return optionResults; }
}
