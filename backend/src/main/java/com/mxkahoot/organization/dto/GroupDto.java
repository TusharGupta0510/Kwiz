package com.mxkahoot.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record GroupDto(
        UUID id,
        UUID orgId,
        @NotBlank @Size(max = 255) String name,
        String description,
        int memberCount,
        Instant createdAt
) {}
