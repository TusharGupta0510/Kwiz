package com.mxkahoot.organization;

import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.organization.dto.AddGroupMemberRequest;
import com.mxkahoot.organization.dto.GroupDto;
import com.mxkahoot.organization.dto.MemberDto;
import com.mxkahoot.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Groups", description = "Groups within an organization")
public class GroupController extends BaseController {

    private final GroupService groupService;

    public GroupController(GroupService groupService) {
        this.groupService = groupService;
    }

    @GetMapping("/organizations/{orgId}/groups")
    @Operation(summary = "List groups in an organization (members only)")
    public ResponseEntity<ApiResponse<List<GroupDto>>> list(
            @PathVariable UUID orgId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(groupService.listGroups(orgId, principal.getId()));
    }

    @PostMapping("/organizations/{orgId}/groups")
    @Operation(summary = "Create a group (org admin only)")
    public ResponseEntity<ApiResponse<GroupDto>> create(
            @PathVariable UUID orgId,
            @Valid @RequestBody GroupDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return created(groupService.createGroup(orgId, dto, principal.getId()));
    }

    @PutMapping("/groups/{groupId}")
    @Operation(summary = "Rename/update a group (org admin only)")
    public ResponseEntity<ApiResponse<GroupDto>> rename(
            @PathVariable UUID groupId,
            @Valid @RequestBody GroupDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(groupService.renameGroup(groupId, dto, principal.getId()));
    }

    @DeleteMapping("/groups/{groupId}")
    @Operation(summary = "Delete a group (org admin only)")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable UUID groupId,
            @AuthenticationPrincipal UserPrincipal principal) {
        groupService.deleteGroup(groupId, principal.getId());
        return noContent();
    }

    @GetMapping("/groups/{groupId}/members")
    @Operation(summary = "List group members (org members only)")
    public ResponseEntity<ApiResponse<List<MemberDto>>> members(
            @PathVariable UUID groupId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(groupService.getGroupMembers(groupId, principal.getId()));
    }

    @PostMapping("/groups/{groupId}/members")
    @Operation(summary = "Add an org member to a group (org admin only)")
    public ResponseEntity<ApiResponse<MemberDto>> addMember(
            @PathVariable UUID groupId,
            @Valid @RequestBody AddGroupMemberRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return created(groupService.addMember(groupId, request.userId(), principal.getId()));
    }

    @DeleteMapping("/groups/{groupId}/members/{userId}")
    @Operation(summary = "Remove a member from a group (org admin only)")
    public ResponseEntity<ApiResponse<Void>> removeMember(
            @PathVariable UUID groupId,
            @PathVariable UUID userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        groupService.removeMember(groupId, userId, principal.getId());
        return noContent();
    }
}
