package com.mxkahoot.organization.dto;

import com.mxkahoot.organization.OrgRole;

import java.util.UUID;

public record MemberDto(
        UUID userId,
        String email,
        String displayName,
        String avatarUrl,
        OrgRole role
) {}
