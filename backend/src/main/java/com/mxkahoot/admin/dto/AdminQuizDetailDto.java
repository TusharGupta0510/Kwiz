package com.mxkahoot.admin.dto;

import com.mxkahoot.quiz.dto.QuizDto;
import com.mxkahoot.sharing.dto.QuizShareDto;

import java.util.List;
import java.util.UUID;

public record AdminQuizDetailDto(
        QuizDto quiz,
        int playCount,
        List<AdminGameDto> recentGames,
        List<QuizShareDto> orgShares,
        List<AssignmentDto> assignments
) {
    public record AssignmentDto(
            UUID id,
            UUID orgId,
            String orgName,
            UUID groupId,
            String groupName,
            UUID assigneeId,
            String assigneeName
    ) {}
}
