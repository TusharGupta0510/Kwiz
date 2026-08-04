package com.mxkahoot.admin;

import com.mxkahoot.admin.dto.AdminGameDto;
import com.mxkahoot.admin.dto.AdminGroupDetailDto;
import com.mxkahoot.admin.dto.AdminOrgDetailDto;
import com.mxkahoot.admin.dto.AdminQuizDetailDto;
import com.mxkahoot.admin.dto.AdminUserDetailDto;
import com.mxkahoot.admin.dto.ContentFlagDto;
import com.mxkahoot.admin.dto.SystemMetricsDto;
import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.common.dto.PagedResponse;
import com.mxkahoot.organization.dto.OrgDto;
import com.mxkahoot.quiz.dto.QuizDto;
import com.mxkahoot.user.Role;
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
@Tag(name = "Admin", description = "Super admin — users, games, organizations, quizzes, metrics")
public class AdminController extends BaseController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    @Operation(summary = "List/search all users")
    public ResponseEntity<ApiResponse<PagedResponse<UserProfileDto>>> listUsers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) Boolean enabled,
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(adminService.listAllUsers(search, role, enabled, pageable));
    }

    @GetMapping("/games")
    @Operation(summary = "List/search all completed games")
    public ResponseEntity<ApiResponse<PagedResponse<AdminGameDto>>> listGames(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(adminService.listAllGames(search, pageable));
    }

    @GetMapping("/organizations")
    @Operation(summary = "List/search all organizations")
    public ResponseEntity<ApiResponse<PagedResponse<OrgDto>>> listOrganizations(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(adminService.listAllOrganizations(search, pageable));
    }

    @GetMapping("/quizzes")
    @Operation(summary = "List/search all quizzes (read-only)")
    public ResponseEntity<ApiResponse<PagedResponse<QuizDto>>> listQuizzes(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(adminService.listAllQuizzes(search, pageable));
    }

    @GetMapping("/users/{id}")
    @Operation(summary = "User detail: profile, orgs, groups, quizzes, games hosted/played")
    public ResponseEntity<ApiResponse<AdminUserDetailDto>> getUserDetail(@PathVariable UUID id) {
        return ok(adminService.getUserDetail(id));
    }

    @GetMapping("/organizations/{id}")
    @Operation(summary = "Organization detail: members, groups, quiz/game counts")
    public ResponseEntity<ApiResponse<AdminOrgDetailDto>> getOrganizationDetail(@PathVariable UUID id) {
        return ok(adminService.getOrganizationDetail(id));
    }

    @GetMapping("/groups/{id}")
    @Operation(summary = "Group detail: members, organization, assigned quizzes, games played")
    public ResponseEntity<ApiResponse<AdminGroupDetailDto>> getGroupDetail(@PathVariable UUID id) {
        return ok(adminService.getGroupDetail(id));
    }

    @GetMapping("/quizzes/{id}")
    @Operation(summary = "Quiz detail: host, plays, org shares, assignments")
    public ResponseEntity<ApiResponse<AdminQuizDetailDto>> getQuizDetail(@PathVariable UUID id) {
        return ok(adminService.getQuizDetail(id));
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
