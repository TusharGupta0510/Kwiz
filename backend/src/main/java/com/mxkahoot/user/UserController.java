package com.mxkahoot.user;

import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.security.UserPrincipal;
import com.mxkahoot.user.dto.ChangePasswordRequest;
import com.mxkahoot.user.dto.UserProfileDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "Users", description = "User profile management")
public class UserController extends BaseController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get current user profile")
    public ResponseEntity<ApiResponse<UserProfileDto>> getMe(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(userService.getProfile(principal.getId()));
    }

    @PatchMapping("/me/display-name")
    @Operation(summary = "Update display name")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<UserProfileDto>> updateDisplayName(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam @Size(min = 2, max = 100) String displayName) {
        return ok(userService.updateDisplayName(principal.getId(), displayName));
    }

    @PatchMapping("/me/avatar")
    @Operation(summary = "Set profile picture (preset path or uploaded media URL; empty to clear)")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<UserProfileDto>> updateAvatar(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String avatarUrl) {
        return ok(userService.updateAvatar(principal.getId(), avatarUrl));
    }

    @PatchMapping("/me/password")
    @Operation(summary = "Change password")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(principal.getId(), request.currentPassword(), request.newPassword());
        return noContent();
    }
}
