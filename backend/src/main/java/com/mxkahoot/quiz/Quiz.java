package com.mxkahoot.quiz;

import com.mxkahoot.common.entity.BaseEntity;
import com.mxkahoot.user.User;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "quizzes")
public class Quiz extends BaseEntity {

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(name = "is_public", nullable = false)
    private boolean isPublic = false;

    // When true, players are told whether each answer was correct after the question.
    // When false (default), correctness stays hidden — only cumulative scores are shown.
    @Column(name = "show_answer_correctness", nullable = false)
    private boolean showAnswerCorrectness = false;

    private String coverImageUrl;

    @OneToMany(mappedBy = "quiz", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<Question> questions = new ArrayList<>();

    protected Quiz() {}

    public Quiz(String title, String description, User owner) {
        this.title = title;
        this.description = description;
        this.owner = owner;
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public User getOwner() { return owner; }
    public boolean isPublic() { return isPublic; }
    public void setPublic(boolean isPublic) { this.isPublic = isPublic; }
    public boolean isShowAnswerCorrectness() { return showAnswerCorrectness; }
    public void setShowAnswerCorrectness(boolean showAnswerCorrectness) { this.showAnswerCorrectness = showAnswerCorrectness; }
    public String getCoverImageUrl() { return coverImageUrl; }
    public void setCoverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; }
    public List<Question> getQuestions() { return questions; }
    public int getQuestionCount() { return questions.size(); }
}
