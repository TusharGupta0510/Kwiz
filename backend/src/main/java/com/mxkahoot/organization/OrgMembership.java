package com.mxkahoot.organization;

import com.mxkahoot.common.entity.BaseEntity;
import com.mxkahoot.user.User;
import jakarta.persistence.*;

@Entity
@Table(name = "org_memberships",
        uniqueConstraints = @UniqueConstraint(columnNames = {"org_id", "user_id"}))
public class OrgMembership extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "org_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrgRole role;

    protected OrgMembership() {}

    public OrgMembership(Organization organization, User user, OrgRole role) {
        this.organization = organization;
        this.user = user;
        this.role = role;
    }

    public Organization getOrganization() { return organization; }
    public User getUser() { return user; }
    public OrgRole getRole() { return role; }
    public void setRole(OrgRole role) { this.role = role; }
}
