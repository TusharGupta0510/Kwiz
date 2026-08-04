package com.mxkahoot.admin.dto;

import com.mxkahoot.organization.dto.GroupDto;
import com.mxkahoot.organization.dto.OrgDto;
import com.mxkahoot.quiz.dto.QuizDto;
import com.mxkahoot.user.dto.UserProfileDto;

import java.util.List;

/**
 * Full drill-down view for the admin User Details page — composes existing
 * DTOs rather than duplicating their fields. Games use the lean AdminGameDto
 * (same as the admin Games tab) rather than GameSummaryDto, which eagerly
 * builds podium/question stats per game — too expensive for a list.
 */
public record AdminUserDetailDto(
        UserProfileDto profile,
        List<OrgDto> organizations,
        List<GroupDto> groups,
        List<QuizDto> quizzesCreated,
        List<AdminGameDto> gamesHosted,
        List<AdminGameDto> gamesPlayed
) {}
