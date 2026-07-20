package com.mxkahoot.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record OrgDto(
        UUID id,
        @NotBlank @Size(max = 255) String name,
        String description,
        UUID ownerId,
        String ownerDisplayName,
        int memberCount,
        Instant createdAt
) {}
