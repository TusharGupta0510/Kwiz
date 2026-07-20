package com.mxkahoot.admin;

import com.mxkahoot.admin.dto.ContentFlagDto;
import com.mxkahoot.admin.dto.SystemMetricsDto;
import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.common.dto.PagedResponse;
import com.mxkahoot.user.dto.UserProfileDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('SUPER_ADMIN')")
@Tag(name = "Admin", description = "Super admin — users, content, metrics")
public class AdminController extends BaseController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    @Operation(summary = "List all users")
    public ResponseEntity<ApiResponse<PagedResponse<UserProfileDto>>> listUsers(
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(adminService.listAllUsers(pageable));
    }

    @PatchMapping("/users/{id}/enable")
    @Operation(summary = "Enable a user account")
    public ResponseEntity<ApiResponse<UserProfileDto>> enableUser(@PathVariable UUID id) {
        return ok(adminService.setUserEnabled(id, true));
    }

    @PatchMapping("/users/{id}/disable")
    @Operation(summary = "Disable (suspend) a user account")
    public ResponseEntity<ApiResponse<UserProfileDto>> disableUser(@PathVariable UUID id) {
        return ok(adminService.setUserEnabled(id, false));
    }

    @DeleteMapping("/quiz/{id}")
    @Operation(summary = "Delete a quiz (content moderation)")
    public ResponseEntity<ApiResponse<Void>> deleteQuiz(
            @PathVariable UUID id,
            @Valid @RequestBody ContentFlagDto flagDto) {
        adminService.deleteQuiz(id);
        return noContent();
    }

    @GetMapping("/metrics")
    @Operation(summary = "System-wide live metrics")
    public ResponseEntity<ApiResponse<SystemMetricsDto>> metrics() {
        return ok(adminService.getSystemMetrics());
    }
}
