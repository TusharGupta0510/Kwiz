package com.mxkahoot.admin.dto;

import com.mxkahoot.organization.dto.GroupDto;
import com.mxkahoot.organization.dto.MemberDto;
import com.mxkahoot.organization.dto.OrgDto;
import com.mxkahoot.quiz.dto.QuizDto;

import java.util.List;

public record AdminGroupDetailDto(
        GroupDto group,
        OrgDto organization,
        List<MemberDto> members,
        List<QuizDto> assignedQuizzes,
        int gamesPlayed
) {}
