package com.mxkahoot.analytics;

import com.mxkahoot.common.entity.BaseEntity;
import jakarta.persistence.*;

/** How many participants picked a given option for a question. */
@Entity
@Table(name = "option_results")
public class OptionResult extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_result_id", nullable = false)
    private QuestionResult questionResult;

    @Column(columnDefinition = "TEXT")
    private String text;

    @Column(nullable = false)
    private boolean correct;

    @Column(nullable = false)
    private int pickCount;

    @Column(nullable = false)
    private int position;

    protected OptionResult() {}

    public OptionResult(QuestionResult questionResult, String text, boolean correct,
                        int pickCount, int position) {
        this.questionResult = questionResult;
        this.text = text;
        this.correct = correct;
        this.pickCount = pickCount;
        this.position = position;
    }

    public QuestionResult getQuestionResult() { return questionResult; }
    public String getText() { return text; }
    public boolean isCorrect() { return correct; }
    public int getPickCount() { return pickCount; }
    public int getPosition() { return position; }
}
