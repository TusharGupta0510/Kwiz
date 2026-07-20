package com.mxkahoot.analytics;

import com.mxkahoot.analytics.dto.GameSummaryDto;
import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.common.dto.PagedResponse;
import com.mxkahoot.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/analytics")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Analytics", description = "Post-game results and exports")
public class AnalyticsController extends BaseController {

    private final AnalyticsService analyticsService;
    private final ExportService exportService;

    public AnalyticsController(AnalyticsService analyticsService, ExportService exportService) {
        this.analyticsService = analyticsService;
        this.exportService = exportService;
    }

    @GetMapping("/my")
    @Operation(summary = "Get my game history")
    public ResponseEntity<ApiResponse<PagedResponse<GameSummaryDto>>> myHistory(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 20) Pageable pageable) {
        return paged(analyticsService.findByHost(principal.getId(), pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get game summary by result ID")
    public ResponseEntity<ApiResponse<GameSummaryDto>> getSummary(@PathVariable UUID id) {
        return ok(analyticsService.getSummary(id));
    }

    @GetMapping("/{id}/export")
    @Operation(summary = "Export results as Excel (.xlsx)")
    public ResponseEntity<byte[]> export(@PathVariable UUID id) throws IOException {
        var result = analyticsService.findById(id);
        byte[] bytes = exportService.exportGameResultToExcel(result);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"game-result-" + id + ".xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
    }
}
