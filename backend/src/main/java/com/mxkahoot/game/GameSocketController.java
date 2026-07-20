package com.mxkahoot.game;

import com.mxkahoot.game.dto.SubmitAnswerRequest;
import com.mxkahoot.game.dto.SubmitAnswerResponse;
import com.mxkahoot.security.UserPrincipal;
import io.micrometer.observation.annotation.Observed;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@Observed(name = "game.socket.controller")
public class GameSocketController {

    private final GameSessionService gameSessionService;

    public GameSocketController(GameSessionService gameSessionService) {
        this.gameSessionService = gameSessionService;
    }

    /**
     * Player sends answer via WebSocket.
     * Client publishes to: /app/game/answer
     * Result sent back to player only: /user/queue/game/answer-result
     */
    @MessageMapping("/game/answer")
    @SendToUser("/queue/game/answer-result")
    public SubmitAnswerResponse submitAnswer(
            @Payload SubmitAnswerRequest request,
            Principal principal) {
        // Authenticated players carry a Spring Security Authentication (set by
        // WebSocketAuthInterceptor on CONNECT). Guests have no principal — they
        // self-identify with the playerId they received when joining.
        String playerId = resolvePlayerId(principal, request);
        return gameSessionService.submitAnswer(request, playerId);
    }

    private String resolvePlayerId(Principal principal, SubmitAnswerRequest request) {
        if (principal instanceof Authentication auth
                && auth.getPrincipal() instanceof UserPrincipal user) {
            return user.getId().toString();
        }
        return request.playerId();
    }
}
