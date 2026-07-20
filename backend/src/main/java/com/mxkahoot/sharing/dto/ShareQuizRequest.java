package com.mxkahoot.sharing.dto;

import com.mxkahoot.sharing.SharePermission;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/**
 * Share a quiz into an organization. {@code groupId} null → whole org; set → that group.
 */
public record ShareQuizRequest(
        @NotNull UUID orgId,
        UUID groupId,
        @NotNull SharePermission permission
) {}
