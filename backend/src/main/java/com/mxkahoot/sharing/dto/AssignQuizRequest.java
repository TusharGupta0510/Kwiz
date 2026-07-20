package com.mxkahoot.sharing.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/**
 * Assign a quiz within an organization to EITHER a group OR a specific member.
 * Exactly one of groupId / assigneeId must be provided (validated in the service).
 */
public record AssignQuizRequest(
        @NotNull UUID orgId,
        UUID groupId,
        UUID assigneeId
) {}
