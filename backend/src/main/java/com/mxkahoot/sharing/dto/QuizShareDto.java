package com.mxkahoot.sharing.dto;

import com.mxkahoot.sharing.SharePermission;

import java.util.UUID;

public record QuizShareDto(
        UUID id,
        UUID quizId,
        String quizTitle,
        UUID orgId,
        String orgName,
        UUID groupId,        // null = whole organization
        String groupName,
        SharePermission permission
) {}
