package com.mxkahoot.organization;

import com.mxkahoot.common.entity.BaseEntity;
import com.mxkahoot.user.User;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "organizations")
public class Organization extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    // Shareable, reusable invite code (null = invites disabled). Powers the join
    // link, the typed code, and the QR. Regenerating replaces it (revokes the old).
    @Column(name = "invite_code", unique = true)
    private String inviteCode;

    @OneToMany(mappedBy = "organization", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrgMembership> memberships = new ArrayList<>();

    protected Organization() {}

    public Organization(String name, String description, User owner) {
        this.name = name;
        this.description = description;
        this.owner = owner;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public User getOwner() { return owner; }
    public String getInviteCode() { return inviteCode; }
    public void setInviteCode(String inviteCode) { this.inviteCode = inviteCode; }
    public List<OrgMembership> getMemberships() { return memberships; }
    public int getMemberCount() { return memberships.size(); }
}
