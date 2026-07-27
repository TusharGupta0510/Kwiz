package com.mxkahoot.user.dto;

import com.mxkahoot.user.Role;

import java.util.UUID;

public record AuthResponse(
        String accessToken,
        String tokenType,
        UUID userId,
        String displayName,
        String email,
        Role role,
        String avatarUrl
) {
    public static AuthResponse of(String token, com.mxkahoot.user.User user) {
        return new AuthResponse(token, "Bearer", user.getId(),
                user.getDisplayName(), user.getEmail(), user.getRole(), user.getAvatarUrl());
    }
}
