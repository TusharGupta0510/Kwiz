package com.mxkahoot.user.dto;

import com.mxkahoot.user.Role;
import com.mxkahoot.user.User;

import java.time.Instant;
import java.util.UUID;

public record UserProfileDto(
        UUID id,
        String email,
        String displayName,
        Role role,
        boolean enabled,
        String avatarUrl,
        Instant createdAt
) {
    public static UserProfileDto from(User user) {
        return new UserProfileDto(user.getId(), user.getEmail(), user.getDisplayName(),
                user.getRole(), user.isEnabled(), user.getAvatarUrl(), user.getCreatedAt());
    }
}
