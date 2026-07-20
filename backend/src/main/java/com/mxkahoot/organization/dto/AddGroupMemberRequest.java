package com.mxkahoot.organization.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/** Add an existing org member (by their user id) to a group. */
public record AddGroupMemberRequest(
        @NotNull UUID userId
) {}
