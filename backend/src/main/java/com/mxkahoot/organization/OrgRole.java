package com.mxkahoot.organization;

/**
 * Per-organization membership role, distinct from the platform-wide {@link com.mxkahoot.user.Role}.
 * OWNER > ADMIN > MEMBER. Exactly one OWNER per org (mirrors Organization.owner).
 */
public enum OrgRole {
    OWNER,
    ADMIN,
    MEMBER;

    /** Owner and admins can manage the org (members, groups, sharing, settings). */
    public boolean canAdminister() {
        return this == OWNER || this == ADMIN;
    }
}
