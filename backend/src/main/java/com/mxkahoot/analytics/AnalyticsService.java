package com.mxkahoot.analytics;

import com.mxkahoot.analytics.dto.GameSummaryDto;
import com.mxkahoot.analytics.dto.PodiumDto;
import com.mxkahoot.analytics.dto.QuestionStatsDto;
import com.mxkahoot.common.service.BaseService;
import com.mxkahoot.game.GameFinishedEvent;
import com.mxkahoot.game.model.GameSession;
import com.mxkahoot.game.model.PlayerSession;
import com.mxkahoot.quiz.QuizService;
import com.mxkahoot.user.UserService;
import io.micrometer.observation.annotation.Observed;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Lazy;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@Observed(name = "analytics.service")
public class AnalyticsService extends BaseService<GameResult, GameResultRepository> {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsService.class);

    private final QuizService quizService;
    private final UserService userService;
    private final ExportService exportService;

    public AnalyticsService(GameResultRepository repository, @Lazy QuizService quizService,
                            UserService userService, ExportService exportService) {
        super(repository);
        this.quizService = quizService;
        this.userService = userService;
        this.exportService = exportService;
    }

    @Async
    @EventListener
    @Transactional
    public void onGameFinished(GameFinishedEvent event) {
        GameSession session = event.getSession();
        try {
            persist(session);
        } catch (Exception ex) {
            log.error("Failed to persist analytics for session {}: {}", session.getId(), ex.getMessage());
        }
    }

    public Page<GameSummaryDto> findByHost(UUID hostId, Pageable pageable) {
        return repository.findByHostId(hostId, pageable).map(this::toSummary);
    }

    public GameSummaryDto getSummary(UUID resultId) {
        return toSummary(findById(resultId));
    }

    /**
     * Builds the Excel workbook while still inside this read-only transaction,
     * so ExportService can safely traverse GameResult's lazy collections
     * (playerResults / questionResults / optionResults). Previously the
     * controller called findById(...) then handed the (now-detached) entity to
     * ExportService outside any transaction, which threw
     * LazyInitializationException — that's the bug that made the Export Excel
     * button silently fail.
     */
    public byte[] exportToExcel(UUID resultId) throws IOException {
        return exportService.exportGameResultToExcel(findById(resultId));
    }

    private void persist(GameSession session) {
        if (repository.findBySessionId(session.getId()).isPresent()) return;

        var result = new GameResult(
                session.getId(),
                UUID.fromString(session.getQuizId()),
                UUID.fromString(session.getHostId()),
                session.getPlayers().size(),
                Instant.now()
        );

        var rank = new AtomicInteger(1);
        session.getPlayers().values().stream()
                .filter(PlayerSession::isConnected)
                .sorted(Comparator.comparingLong(PlayerSession::getTotalScore).reversed())
                .forEach(p -> result.getPlayerResults().add(new PlayerResult(
                        result, p.getPlayerId(), p.getNickname(), p.getEmail(),
                        p.getTotalScore(), rank.getAndIncrement(), p.getQuestionsAnswered()
                )));

        // Per-question distribution captured during the game (for the question-wise report).
        session.getQuestionStats().forEach(qs -> {
            var qr = new QuestionResult(result, qs.getQuestionIndex(), qs.getQuestionText(),
                    qs.getTotalAnswers(), qs.getCorrectAnswers());
            qs.getOptions().forEach(os -> qr.getOptionResults().add(new OptionResult(
                    qr, os.getText(), os.isCorrect(), os.getPickCount(), qr.getOptionResults().size()
            )));
            result.getQuestionResults().add(qr);

            // Per-player answer for this question (who-answered-what export).
            qs.getPlayerAnswers().forEach(pa -> result.getPlayerQuestionAnswers().add(
                    new PlayerQuestionAnswer(result, qs.getQuestionIndex(), pa.getPlayerId(),
                            pa.getAnswerText(), pa.isCorrect())
            ));
        });

        repository.save(result);
        log.info("Analytics persisted for session {}", session.getId());
    }

    private static final String DELETED_QUIZ_LABEL = "Quiz Deleted";
    private static final String DELETED_USER_LABEL = "Deleted User";

    private GameSummaryDto toSummary(GameResult result) {
        String quizTitle = DELETED_QUIZ_LABEL;
        if (result.getQuizId() != null) {
            try {
                quizTitle = quizService.findById(result.getQuizId()).getTitle();
            } catch (Exception ignored) {}
        }

        String hostDisplayName = DELETED_USER_LABEL;
        if (result.getHostId() != null) {
            try {
                hostDisplayName = userService.findById(result.getHostId()).getDisplayName();
            } catch (Exception ignored) {}
        }

        List<PodiumDto> podium = result.getPlayerResults().stream()
                .limit(3)
                .map(p -> new PodiumDto(p.getRank(), p.getPlayerId(), p.getNickname(),
                        p.getTotalScore(), p.getQuestionsAnswered()))
                .toList();

        Map<String, String> nicknameByPlayerId = result.getPlayerResults().stream()
                .collect(Collectors.toMap(PlayerResult::getPlayerId, PlayerResult::getNickname,
                        (existing, replacement) -> existing));

        List<QuestionStatsDto> questions = result.getQuestionResults().stream()
                .map(q -> {
                    int incorrect = Math.max(0, q.getTotalAnswers() - q.getCorrectAnswers());
                    double accuracy = q.getTotalAnswers() == 0 ? 0.0
                            : (q.getCorrectAnswers() * 100.0) / q.getTotalAnswers();
                    var options = q.getOptionResults().stream()
                            .map(o -> new QuestionStatsDto.OptionStatDto(
                                    o.getText(), o.isCorrect(), o.getPickCount()))
                            .toList();
                    // Free-text responses for this question, if any were recorded
                    // (TEXT_ANSWER questions only — option-based types have none here).
                    var textResponses = result.getPlayerQuestionAnswers().stream()
                            .filter(a -> a.getQuestionIndex() == q.getQuestionIndex())
                            .map(a -> new QuestionStatsDto.TextResponseDto(a.getPlayerId(),
                                    nicknameByPlayerId.getOrDefault(a.getPlayerId(), a.getPlayerId()),
                                    a.getAnswerText()))
                            .toList();
                    return new QuestionStatsDto(q.getQuestionIndex(), q.getQuestionText(),
                            q.getTotalAnswers(), q.getCorrectAnswers(), incorrect, accuracy, options,
                            textResponses);
                })
                .toList();

        return new GameSummaryDto(result.getId(), result.getSessionId(), result.getQuizId(),
                quizTitle, result.getHostId(), hostDisplayName,
                result.getPlayerCount(), result.getPlayedAt(), podium, questions);
    }

    @Override
    protected String getEntityName() { return "GameResult"; }
}
