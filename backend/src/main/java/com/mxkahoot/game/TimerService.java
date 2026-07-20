package com.mxkahoot.game;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Lazy;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.scheduling.concurrent.SimpleAsyncTaskScheduler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ScheduledFuture;

@Service
public class TimerService {

    private static final Logger log = LoggerFactory.getLogger(TimerService.class);

    private final TaskScheduler scheduler;
    private final GameSessionService gameSessionService;
    private final Map<String, ScheduledFuture<?>> pendingTimers = new ConcurrentHashMap<>();

    public TimerService(@Lazy GameSessionService gameSessionService) {
        this.gameSessionService = gameSessionService;
        var s = new SimpleAsyncTaskScheduler();
        s.setVirtualThreads(true);
        this.scheduler = s;
    }

    public void scheduleAutoAdvance(String sessionId, int timeLimitSeconds) {
        cancelIfPending(sessionId);

        Instant fireAt = Instant.now().plusSeconds(timeLimitSeconds + 2L);
        ScheduledFuture<?> future = scheduler.schedule(() -> {
            try {
                var session = gameSessionService.getSession(sessionId);
                if (session.getState() == com.mxkahoot.game.model.GameState.QUESTION) {
                    gameSessionService.nextQuestion(sessionId, session.getHostId());
                }
            } catch (Exception ex) {
                log.warn("Auto-advance failed for session {}: {}", sessionId, ex.getMessage());
            } finally {
                pendingTimers.remove(sessionId);
            }
        }, fireAt);

        pendingTimers.put(sessionId, future);
    }

    public void cancelIfPending(String sessionId) {
        ScheduledFuture<?> existing = pendingTimers.remove(sessionId);
        if (existing != null) existing.cancel(false);
    }
}
