package com.mxkahoot.sharing;

import com.mxkahoot.common.entity.BaseEntity;
import com.mxkahoot.organization.Group;
import com.mxkahoot.organization.Organization;
import com.mxkahoot.quiz.Quiz;
import jakarta.persistence.*;

/**
 * Shares a quiz into an organization. If {@code group} is null the share is
 * organization-wide; otherwise it is scoped to that group. The quiz's owner is
 * unchanged and retains full edit rights regardless of the share permission.
 */
@Entity
@Table(name = "quiz_shares",
        uniqueConstraints = @UniqueConstraint(columnNames = {"quiz_id", "org_id", "group_id"}))
public class QuizShare extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "org_id", nullable = false)
    private Organization organization;

    // null → shared with the entire organization; non-null → scoped to a group.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private Group group;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SharePermission permission;

    protected QuizShare() {}

    public QuizShare(Quiz quiz, Organization organization, Group group, SharePermission permission) {
        this.quiz = quiz;
        this.organization = organization;
        this.group = group;
        this.permission = permission;
    }

    public Quiz getQuiz() { return quiz; }
    public Organization getOrganization() { return organization; }
    public Group getGroup() { return group; }
    public SharePermission getPermission() { return permission; }
    public void setPermission(SharePermission permission) { this.permission = permission; }
}
