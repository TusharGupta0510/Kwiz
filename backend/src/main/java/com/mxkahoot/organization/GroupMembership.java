package com.mxkahoot.organization;

import com.mxkahoot.common.entity.BaseEntity;
import com.mxkahoot.user.User;
import jakarta.persistence.*;

/** Join entity: a User's membership in a Group. */
@Entity
@Table(name = "group_memberships",
        uniqueConstraints = @UniqueConstraint(columnNames = {"group_id", "user_id"}))
public class GroupMembership extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private Group group;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    protected GroupMembership() {}

    public GroupMembership(Group group, User user) {
        this.group = group;
        this.user = user;
    }

    public Group getGroup() { return group; }
    public User getUser() { return user; }
}
