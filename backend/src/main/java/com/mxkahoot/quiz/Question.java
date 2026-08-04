package com.mxkahoot.quiz;

import com.mxkahoot.common.entity.BaseEntity;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "questions")
public class Question extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private QuestionType type;

    private String mediaUrl;

    @Column(name = "time_limit_s", nullable = false)
    private int timeLimitSeconds = 30;

    @Column(nullable = false)
    private int position;

    // TEXT_ANSWER-only configuration; null/unused for option-based types.
    private String placeholderText;
    private Integer characterLimit;

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<AnswerOption> options = new ArrayList<>();

    protected Question() {}

    public Question(Quiz quiz, String text, QuestionType type, int timeLimitSeconds, int position) {
        this.quiz = quiz;
        this.text = text;
        this.type = type;
        this.timeLimitSeconds = timeLimitSeconds;
        this.position = position;
    }

    public void addOption(String text, boolean correct, int pos) {
        options.add(new AnswerOption(this, text, correct, pos));
    }

    public void clearOptions() { options.clear(); }

    public Quiz getQuiz() { return quiz; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public QuestionType getType() { return type; }
    public void setType(QuestionType type) { this.type = type; }
    public String getMediaUrl() { return mediaUrl; }
    public void setMediaUrl(String mediaUrl) { this.mediaUrl = mediaUrl; }
    public int getTimeLimitSeconds() { return timeLimitSeconds; }
    public void setTimeLimitSeconds(int timeLimitSeconds) { this.timeLimitSeconds = timeLimitSeconds; }
    public int getPosition() { return position; }
    public void setPosition(int position) { this.position = position; }
    public String getPlaceholderText() { return placeholderText; }
    public void setPlaceholderText(String placeholderText) { this.placeholderText = placeholderText; }
    public Integer getCharacterLimit() { return characterLimit; }
    public void setCharacterLimit(Integer characterLimit) { this.characterLimit = characterLimit; }
    public List<AnswerOption> getOptions() { return options; }
}
