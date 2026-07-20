package com.mxkahoot.organization;

import com.mxkahoot.organization.dto.GroupDto;
import com.mxkahoot.organization.dto.MemberDto;
import com.mxkahoot.organization.dto.OrgDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface OrgMapper {

    @Mapping(target = "ownerId", source = "owner.id")
    @Mapping(target = "ownerDisplayName", source = "owner.displayName")
    @Mapping(target = "memberCount", expression = "java(org.getMemberCount())")
    OrgDto toDto(Organization org);

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "email", source = "user.email")
    @Mapping(target = "displayName", source = "user.displayName")
    MemberDto toMemberDto(OrgMembership membership);

    @Mapping(target = "orgId", source = "organization.id")
    @Mapping(target = "memberCount", expression = "java(group.getMemberCount())")
    GroupDto toGroupDto(Group group);

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "email", source = "user.email")
    @Mapping(target = "displayName", source = "user.displayName")
    @Mapping(target = "role", ignore = true)
    MemberDto toGroupMemberDto(GroupMembership membership);
}
