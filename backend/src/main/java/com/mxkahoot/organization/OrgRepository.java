package com.mxkahoot.organization;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface OrgRepository extends JpaRepository<Organization, UUID> {

    Page<Organization> findByOwnerId(UUID ownerId, Pageable pageable);

    Optional<Organization> findByInviteCode(String inviteCode);

    boolean existsByInviteCode(String inviteCode);

    // Orgs the user belongs to (as owner or invited member) — via the membership join.
    @Query("SELECT m.organization FROM OrgMembership m WHERE m.user.id = :userId")
    Page<Organization> findByMemberUserId(@Param("userId") UUID userId, Pageable pageable);
}
