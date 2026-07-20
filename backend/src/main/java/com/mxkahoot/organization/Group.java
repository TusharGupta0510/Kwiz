package com.mxkahoot.organization;

import com.mxkahoot.common.entity.BaseEntity;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/**
 * A team/collection of members within an Organization. Flat (no nesting) — a user
 * may belong to multiple groups in the same org.
 */
@Entity
@Table(name = "`groups`",
        uniqueConstraints = @UniqueConstraint(columnNames = {"org_id", "name"}))
public class Group extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "org_id", nullable = false)
    private Organization organization;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @OneToMany(mappedBy = "group", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<GroupMembership> memberships = new ArrayList<>();

    protected Group() {}

    public Group(Organization organization, String name, String description) {
        this.organization = organization;
        this.name = name;
        this.description = description;
    }

    public Organization getOrganization() { return organization; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<GroupMembership> getMemberships() { return memberships; }
    public int getMemberCount() { return memberships.size(); }
}
