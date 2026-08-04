package com.mxkahoot.admin.dto;

import com.mxkahoot.organization.dto.GroupDto;
import com.mxkahoot.organization.dto.MemberDto;
import com.mxkahoot.organization.dto.OrgDto;

import java.util.List;

public record AdminOrgDetailDto(
        OrgDto organization,
        List<MemberDto> members,
        List<GroupDto> groups,
        int quizCount,
        int gamesPlayed
) {}
