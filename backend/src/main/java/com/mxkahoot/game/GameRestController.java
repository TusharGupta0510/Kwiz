package com.mxkahoot.game;

import com.mxkahoot.common.controller.BaseController;
import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.common.util.QrCodeUtil;
import com.mxkahoot.game.dto.*;
import com.mxkahoot.game.model.GameSession;
import com.mxkahoot.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/game")
@Tag(name = "Game", description = "Game lifecycle — create, join, control")
public class GameRestController extends BaseController {

    private final GameSessionService gameSessionService;
    private final QrCodeUtil qrCodeUtil;

    @Value("${app.cors.allowed-origins}")
    private String frontendOrigin;

    public GameRestController(GameSessionService gameSessionService, QrCodeUtil qrCodeUtil) {
        this.gameSessionService = gameSessionService;
        this.qrCodeUtil = qrCodeUtil;
    }

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('CREATOR','ORG_ADMIN','SUPER_ADMIN')")
    @Operation(summary = "Create a game session for a quiz")
    public ResponseEntity<ApiResponse<GameSessionDto>> create(
            @RequestParam String quizId,
            @AuthenticationPrincipal UserPrincipal principal) {
        GameSession session = gameSessionService.createSession(quizId, principal.getId().toString());
        String joinUrl = frontendOrigin.split(",")[0] + "/join?pin=" + session.getPin();
        String qrCode = qrCodeUtil.generateBase64Png(joinUrl);
        return created(GameSessionDto.from(session, qrCode, joinUrl));
    }

    @PostMapping("/join")
    @Operation(summary = "Join a game by PIN (no auth required)")
    public ResponseEntity<ApiResponse<JoinGameResponse>> join(
            @Valid @RequestBody JoinGameRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        String playerId;
        String email;
        if (principal != null) {
            playerId = principal.getId().toString();
            email = principal.getUsername(); // account email; ignore any email in the request
        } else {
            if (request.email() == null || request.email().isBlank()) {
                throw new IllegalArgumentException("Email is required to join as a guest");
            }
            playerId = "guest-" + java.util.UUID.randomUUID();
            email = request.email();
        }
        return ok(gameSessionService.joinSession(request, playerId, email));
    }

    @PostMapping("/start")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Host starts the game")
    public ResponseEntity<ApiResponse<Void>> start(
            @Valid @RequestBody StartGameRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        gameSessionService.startGame(request.sessionId(), principal.getId().toString());
        return noContent();
    }

    @PostMapping("/next")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Host advances to next question")
    public ResponseEntity<ApiResponse<Void>> next(
            @RequestParam String sessionId,
            @AuthenticationPrincipal UserPrincipal principal) {
        gameSessionService.nextQuestion(sessionId, principal.getId().toString());
        return noContent();
    }

    @GetMapping("/{sessionId}/leaderboard")
    @Operation(summary = "Get current top-5 leaderboard")
    public ResponseEntity<ApiResponse<List<LeaderboardEntry>>> leaderboard(
            @PathVariable String sessionId) {
        return ok(gameSessionService.getLeaderboard(sessionId));
    }

    @GetMapping("/{sessionId}/lobby")
    @Operation(summary = "Get current lobby roster (host reconciliation / reconnect)")
    public ResponseEntity<ApiResponse<List<LeaderboardEntry>>> lobby(
            @PathVariable String sessionId) {
        return ok(gameSessionService.getLobbyPlayers(sessionId));
    }

    @GetMapping("/{sessionId}/current-question")
    @Operation(summary = "Get the question currently on screen (missed-broadcast self-heal); null if none")
    public ResponseEntity<ApiResponse<QuestionBroadcast>> currentQuestion(
            @PathVariable String sessionId) {
        return ok(gameSessionService.getCurrentQuestion(sessionId));
    }

    public record GameSessionDto(String sessionId, String pin, String qrCode, String joinUrl,
                                  String state, int playerCount) {
        public static GameSessionDto from(GameSession s, String qrCode, String joinUrl) {
            return new GameSessionDto(s.getId(), s.getPin(), qrCode, joinUrl,
                    s.getState().name(), s.getPlayers().size());
        }
    }
}
