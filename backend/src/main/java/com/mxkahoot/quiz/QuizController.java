package com.mxkahoot.quiz;

import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.common.dto.PagedResponse;
import com.mxkahoot.quiz.dto.QuizDto;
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

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/quiz")
@Tag(name = "Quiz", description = "Quiz CRUD and discovery")
public class QuizController extends BaseController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @GetMapping("/public")
    @Operation(summary = "Browse public quizzes")
    public ResponseEntity<ApiResponse<PagedResponse<QuizDto>>> listPublic(
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(quizService.findPublicQuizzes(pageable));
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get my quizzes")
    public ResponseEntity<ApiResponse<PagedResponse<QuizDto>>> listMine(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(quizService.findMyQuizzes(principal.getId(), pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get quiz by ID")
    public ResponseEntity<ApiResponse<QuizDto>> getById(@PathVariable UUID id) {
        return ok(quizService.getQuizDto(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CREATOR','ORG_ADMIN','SUPER_ADMIN')")
    @Operation(summary = "Create a new quiz")
    public ResponseEntity<ApiResponse<QuizDto>> create(
            @Valid @RequestBody QuizDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return created(quizService.create(dto, principal.getId()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CREATOR','ORG_ADMIN','SUPER_ADMIN')")
    @Operation(summary = "Update an existing quiz")
    public ResponseEntity<ApiResponse<QuizDto>> update(
            @PathVariable UUID id,
            @Valid @RequestBody QuizDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(quizService.update(id, dto, principal.getId()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CREATOR','ORG_ADMIN','SUPER_ADMIN')")
    @Operation(summary = "Delete a quiz")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        quizService.delete(id, principal.getId());
        return noContent();
    }
}
