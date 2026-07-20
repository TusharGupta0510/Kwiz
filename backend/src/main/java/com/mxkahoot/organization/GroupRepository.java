package com.mxkahoot.organization;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface GroupRepository extends JpaRepository<Group, UUID> {

    List<Group> findByOrganizationId(UUID orgId);

    boolean existsByOrganizationIdAndNameIgnoreCase(UUID orgId, String name);
}
