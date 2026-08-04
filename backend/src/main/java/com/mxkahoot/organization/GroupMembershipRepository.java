package com.mxkahoot.organization;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GroupMembershipRepository extends JpaRepository<GroupMembership, UUID> {

    List<GroupMembership> findByGroupId(UUID groupId);

    Optional<GroupMembership> findByGroupIdAndUserId(UUID groupId, UUID userId);

    boolean existsByGroupIdAndUserId(UUID groupId, UUID userId);

    // All group memberships for a user within a given org (for "my groups" + report scoping).
    List<GroupMembership> findByUserIdAndGroupOrganizationId(UUID userId, UUID orgId);

    // All group memberships for a user across every org (for the admin User Details page).
    List<GroupMembership> findByUserId(UUID userId);
}
