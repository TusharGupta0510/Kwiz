package com.mxkahoot.organization;

import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.common.dto.PagedResponse;
import com.mxkahoot.organization.dto.InviteInfoDto;
import com.mxkahoot.organization.dto.InviteMemberRequest;
import com.mxkahoot.organization.dto.MemberDto;
import com.mxkahoot.organization.dto.OrgDto;
import com.mxkahoot.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/organizations")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Organizations", description = "Organization and membership management")
public class OrganizationController extends BaseController {

    private final OrganizationService orgService;

    public OrganizationController(OrganizationService orgService) {
        this.orgService = orgService;
    }

    @GetMapping("/my")
    @Operation(summary = "Get organizations I belong to")
    public ResponseEntity<ApiResponse<PagedResponse<OrgDto>>> listMine(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(orgService.findMyOrganizations(principal.getId(), pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get organization by ID (members only)")
    public ResponseEntity<ApiResponse<OrgDto>> getById(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgService.getDto(id, principal.getId()));
    }

    @PostMapping
    @Operation(summary = "Create a new organization")
    public ResponseEntity<ApiResponse<OrgDto>> create(
            @Valid @RequestBody OrgDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return created(orgService.create(dto, principal.getId()));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update organization")
    public ResponseEntity<ApiResponse<OrgDto>> update(
            @PathVariable UUID id,
            @Valid @RequestBody OrgDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgService.update(id, dto, principal.getId()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete organization (owner only)")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        orgService.delete(id, principal.getId());
        return noContent();
    }

    @GetMapping("/{id}/members")
    @Operation(summary = "List all members (members only)")
    public ResponseEntity<ApiResponse<List<MemberDto>>> getMembers(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgService.getMembers(id, principal.getId()));
    }

    @PostMapping("/{id}/members")
    @Operation(summary = "Invite a member by email")
    public ResponseEntity<ApiResponse<MemberDto>> invite(
            @PathVariable UUID id,
            @Valid @RequestBody InviteMemberRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return created(orgService.inviteMember(id, request, principal.getId()));
    }

    @DeleteMapping("/{id}/members/{userId}")
    @Operation(summary = "Remove a member")
    public ResponseEntity<ApiResponse<Void>> removeMember(
            @PathVariable UUID id,
            @PathVariable UUID userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        orgService.removeMember(id, userId, principal.getId());
        return noContent();
    }

    @PatchMapping("/{id}/members/{userId}/role")
    @Operation(summary = "Update a member's role")
    public ResponseEntity<ApiResponse<MemberDto>> updateRole(
            @PathVariable UUID id,
            @PathVariable UUID userId,
            @RequestParam OrgRole role,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgService.updateMemberRole(id, userId, role, principal.getId()));
    }

    // ── Invite code (link / code / QR) ──

    @GetMapping("/{id}/invite")
    @Operation(summary = "Get the org's shareable invite (code, link, QR) — admin only")
    public ResponseEntity<ApiResponse<InviteInfoDto>> getInvite(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgService.getInviteInfo(id, principal.getId()));
    }

    @PostMapping("/{id}/invite")
    @Operation(summary = "Generate/regenerate the org invite code — admin only")
    public ResponseEntity<ApiResponse<InviteInfoDto>> generateInvite(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgService.generateInviteCode(id, principal.getId()));
    }

    @DeleteMapping("/{id}/invite")
    @Operation(summary = "Disable the org invite code — admin only")
    public ResponseEntity<ApiResponse<Void>> disableInvite(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        orgService.disableInviteCode(id, principal.getId());
        return noContent();
    }

    @PostMapping("/join")
    @Operation(summary = "Join an organization using an invite code")
    public ResponseEntity<ApiResponse<OrgDto>> joinByCode(
            @RequestParam String code,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgService.joinByCode(code, principal.getId()));
    }
}
