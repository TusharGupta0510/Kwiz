package com.mxkahoot.sharing;

import com.mxkahoot.common.entity.BaseEntity;
import com.mxkahoot.organization.Group;
import com.mxkahoot.organization.Organization;
import com.mxkahoot.quiz.Quiz;
import com.mxkahoot.user.User;
import jakarta.persistence.*;

/**
 * Assigns a quiz to a target within an organization — either a whole group
 * ({@code group} set) or a specific member ({@code assignee} set). Exactly one
 * of the two is populated. Assignments are a stronger signal than shares:
 * "you are expected to take/run this".
 */
@Entity
@Table(name = "quiz_assignments")
public class QuizAssignment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "org_id", nullable = false)
    private Organization organization;

    // Target: a group (all its members) ...
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private Group group;

    // ... or a specific member. Exactly one of group/assignee is non-null.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignee_id")
    private User assignee;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assigned_by", nullable = false)
    private User assignedBy;

    protected QuizAssignment() {}

    public QuizAssignment(Quiz quiz, Organization organization, Group group, User assignee, User assignedBy) {
        this.quiz = quiz;
        this.organization = organization;
        this.group = group;
        this.assignee = assignee;
        this.assignedBy = assignedBy;
    }

    public Quiz getQuiz() { return quiz; }
    public Organization getOrganization() { return organization; }
    public Group getGroup() { return group; }
    public User getAssignee() { return assignee; }
    public User getAssignedBy() { return assignedBy; }
}
