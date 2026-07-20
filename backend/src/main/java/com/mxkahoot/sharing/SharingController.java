package com.mxkahoot.sharing;

import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.quiz.dto.QuizDto;
import com.mxkahoot.security.UserPrincipal;
import com.mxkahoot.sharing.dto.AssignQuizRequest;
import com.mxkahoot.sharing.dto.QuizShareDto;
import com.mxkahoot.sharing.dto.ShareQuizRequest;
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
@RequestMapping("/api/v1/quiz")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Quiz Sharing", description = "Share and assign quizzes to organizations, groups, and members")
public class SharingController extends BaseController {

    private final SharingService sharingService;

    public SharingController(SharingService sharingService) {
        this.sharingService = sharingService;
    }

    // ── quizzes accessible to me by channel ──

    @GetMapping("/shared/org")
    @Operation(summary = "Quizzes shared org-wide with me")
    public ResponseEntity<ApiResponse<List<QuizDto>>> orgShared(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(sharingService.orgSharedWithMe(principal.getId()));
    }

    @GetMapping("/shared/group")
    @Operation(summary = "Quizzes shared with my groups")
    public ResponseEntity<ApiResponse<List<QuizDto>>> groupShared(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(sharingService.groupSharedWithMe(principal.getId()));
    }

    @GetMapping("/assigned")
    @Operation(summary = "Quizzes assigned to me (directly or via my groups)")
    public ResponseEntity<ApiResponse<List<QuizDto>>> assigned(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(sharingService.assignedToMe(principal.getId()));
    }

    // ── manage sharing/assignment on a quiz I own ──

    @GetMapping("/{quizId}/shares")
    @Operation(summary = "List shares for a quiz I own")
    public ResponseEntity<ApiResponse<List<QuizShareDto>>> listShares(
            @PathVariable UUID quizId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(sharingService.getSharesForQuiz(quizId, principal.getId()));
    }

    @PostMapping("/{quizId}/share")
    @Operation(summary = "Share a quiz with an organization or a group")
    public ResponseEntity<ApiResponse<QuizShareDto>> share(
            @PathVariable UUID quizId,
            @Valid @RequestBody ShareQuizRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return created(sharingService.shareQuiz(quizId, request, principal.getId()));
    }

    @DeleteMapping("/shares/{shareId}")
    @Operation(summary = "Revoke a share")
    public ResponseEntity<ApiResponse<Void>> unshare(
            @PathVariable UUID shareId,
            @AuthenticationPrincipal UserPrincipal principal) {
        sharingService.unshare(shareId, principal.getId());
        return noContent();
    }

    @PostMapping("/{quizId}/assign")
    @Operation(summary = "Assign a quiz to a group or a specific member")
    public ResponseEntity<ApiResponse<Void>> assign(
            @PathVariable UUID quizId,
            @Valid @RequestBody AssignQuizRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        sharingService.assignQuiz(quizId, request, principal.getId());
        return noContent();
    }

    @DeleteMapping("/assignments/{assignmentId}")
    @Operation(summary = "Remove an assignment")
    public ResponseEntity<ApiResponse<Void>> unassign(
            @PathVariable UUID assignmentId,
            @AuthenticationPrincipal UserPrincipal principal) {
        sharingService.unassign(assignmentId, principal.getId());
        return noContent();
    }
}
