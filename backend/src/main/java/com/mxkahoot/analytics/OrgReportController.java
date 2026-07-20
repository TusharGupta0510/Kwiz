package com.mxkahoot.analytics;

import com.mxkahoot.analytics.dto.OrgReportDto;
import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/analytics")
@PreAuthorize("isAuthenticated()")
@Tag(name = "Org Reports", description = "Organization- and group-level performance reports")
public class OrgReportController extends BaseController {

    private final OrgReportService orgReportService;

    public OrgReportController(OrgReportService orgReportService) {
        this.orgReportService = orgReportService;
    }

    @GetMapping("/org/{orgId}")
    @Operation(summary = "Organization performance report (org admin only)")
    public ResponseEntity<ApiResponse<OrgReportDto>> orgReport(
            @PathVariable UUID orgId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgReportService.organizationReport(orgId, principal.getId()));
    }

    @GetMapping("/group/{groupId}")
    @Operation(summary = "Group performance report (org members)")
    public ResponseEntity<ApiResponse<OrgReportDto>> groupReport(
            @PathVariable UUID groupId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ok(orgReportService.groupReport(groupId, principal.getId()));
    }
}
