package com.mxkahoot.game;

import com.mxkahoot.common.exception.ResourceNotFoundException;
import com.mxkahoot.common.exception.UnauthorizedException;
import com.mxkahoot.common.util.PinGenerator;
import com.mxkahoot.game.dto.*;
import com.mxkahoot.game.model.AnswerSubmission;
import com.mxkahoot.game.model.GameSession;
import com.mxkahoot.game.model.GameState;
import com.mxkahoot.game.model.PlayerSession;
import com.mxkahoot.game.model.QuestionStat;
import com.mxkahoot.quiz.AnswerOption;
import com.mxkahoot.quiz.Question;
import com.mxkahoot.quiz.QuestionType;
import com.mxkahoot.quiz.QuizService;
import io.micrometer.observation.annotation.Observed;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;
import java.util.stream.Collectors;

@Service
@Observed(name = "game.session.service")
public class GameSessionService {

    private static final Logger log = LoggerFactory.getLogger(GameSessionService.class);

    // Per-session in-JVM lock guarding the load→mutate→save cycle on a
    // GameSession. This is what actually fixes the concurrent-submission /
    // concurrent-join race: without it, two requests can both read the same
    // Redis hash, mutate their own in-memory copy, and save — whichever save
    // lands last silently overwrites the other's change (a lost update). We
    // tried Spring Data Redis's @Version optimistic locking first, but its
    // isNew()/version bookkeeping for @RedisHash entities is unreliable
    // (throws DuplicateKeyException on a plain second save), so we use a
    // straightforward mutex instead. Since this app runs as a single backend
    // instance (see docker-compose — no horizontal scaling), a JVM-local lock
    // per sessionId is sufficient: it serializes all read-modify-write cycles
    // for a given game session while leaving different sessions fully
    // parallel. Virtual threads make blocking on this lock cheap.
    private final Map<String, ReentrantLock> sessionLocks = new ConcurrentHashMap<>();

    private final GameSessionRepository sessionRepository;
    private final QuizService quizService;
    private final ScoringService scoringService;
    private final LeaderboardService leaderboardService;
    private final TimerService timerService;
    private final SimpMessagingTemplate messaging;
    private final PinGenerator pinGenerator;
    private final ApplicationEventPublisher eventPublisher;

    public GameSessionService(GameSessionRepository sessionRepository,
                              QuizService quizService,
                              ScoringService scoringService,
                              LeaderboardService leaderboardService,
                              TimerService timerService,
                              SimpMessagingTemplate messaging,
                              PinGenerator pinGenerator,
                              ApplicationEventPublisher eventPublisher) {
        this.sessionRepository = sessionRepository;
        this.quizService = quizService;
        this.scoringService = scoringService;
        this.leaderboardService = leaderboardService;
        this.timerService = timerService;
        this.messaging = messaging;
        this.pinGenerator = pinGenerator;
        this.eventPublisher = eventPublisher;
    }

    public GameSession createSession(String quizId, String hostId) {
        quizService.findByIdWithQuestions(UUID.fromString(quizId)); // validates quiz exists and eagerly loads
        String pin = generateUniquePin();
        String sessionId = UUID.randomUUID().toString();
        var session = new GameSession(sessionId, pin, quizId, hostId);
        return sessionRepository.save(session);
    }

    public JoinGameResponse joinSession(JoinGameRequest request, String playerId, String email) {
        // Resolve the PIN to a sessionId first (read-only, no lock needed),
        // then take that session's lock for the actual read-modify-write.
        String sessionId = findByPin(request.pin()).getId();

        return withSessionLock(sessionId, () -> {
            var session = getSession(sessionId);

            if (session.getState() != GameState.LOBBY) {
                throw new IllegalStateException("Game already started");
            }
            if (session.getPlayers().containsKey(playerId)) {
                throw new IllegalStateException("Already joined this session");
            }

            var player = new PlayerSession(playerId, request.nickname(), email);
            session.addPlayer(player);
            sessionRepository.save(session);

            // Broadcast updated player list to host lobby
            messaging.convertAndSend("/topic/game/" + session.getId() + "/lobby", roster(session));

            return new JoinGameResponse(session.getId(), session.getPin(), playerId,
                    request.nickname(), session.getPlayers().size());
        });
    }

    public void startGame(String sessionId, String requesterId) {
        withSessionLock(sessionId, () -> {
            var session = getSession(sessionId);
            assertHost(session, requesterId);

            if (session.getState() != GameState.LOBBY) {
                throw new IllegalStateException("Game is not in LOBBY state");
            }

            session.setState(GameState.QUESTION);
            sessionRepository.save(session);
            broadcastQuestion(session);
            return null;
        });
    }

    public SubmitAnswerResponse submitAnswer(SubmitAnswerRequest request, String playerId) {
        return withSessionLock(request.sessionId(), () -> {
            var session = getSession(request.sessionId());

            if (session.getState() != GameState.QUESTION) {
                throw new IllegalStateException("No active question");
            }
            if (session.hasPlayerAnswered(playerId)) {
                throw new IllegalStateException("Already answered this question");
            }

            var quiz = quizService.findByIdWithQuestions(UUID.fromString(session.getQuizId()));
            Question question = quiz.getQuestions().get(session.getCurrentQuestionIndex());

            long elapsedMs = System.currentTimeMillis() - session.getQuestionStartedAtMs();

            boolean correct;
            long points;
            AnswerSubmission submission;
            if (question.getType() == QuestionType.TEXT_ANSWER) {
                // Not auto-scored — no AnswerOptions to match against. Always 0 points
                // today; the stored answerText is what a future manual/AI-assisted
                // scoring pass would read and update via a separate endpoint (no
                // schema change needed — PlayerQuestionAnswer.answerText already
                // exists and this correct/pointsAwarded pair is designed to be
                // revisable after the fact).
                correct = false;
                points = 0L;
                submission = new AnswerSubmission(playerId, List.of(), System.currentTimeMillis());
                submission.setAnswerText(request.answerText());
            } else {
                // Exact-match, all-or-nothing (MCQ / MSQ / TRUE_FALSE): the selected
                // set must equal the set of correct options exactly.
                var selectedIds = Set.copyOf(request.selectedOptionIds());
                var correctIds = question.getOptions().stream()
                        .filter(AnswerOption::isCorrect)
                        .map(o -> o.getId().toString())
                        .collect(Collectors.toSet());
                correct = selectedIds.equals(correctIds);
                points = scoringService.calculate(correct, elapsedMs, question.getTimeLimitSeconds());
                submission = new AnswerSubmission(playerId, request.selectedOptionIds(),
                        System.currentTimeMillis());
            }
            submission.setCorrect(correct);
            submission.setPointsAwarded(points);
            session.recordSubmission(submission);

            PlayerSession player = session.getPlayers().get(playerId);
            if (player == null) {
                throw new IllegalStateException("Player not in session: " + playerId);
            }
            player.addScore(points);
            sessionRepository.save(session);

            int rank = leaderboardService.getRank(session, playerId);

            // Hide correctness unless the quiz opts in. The cumulative score still updates
            // (and shows on the leaderboard), but the player is not told right/wrong.
            boolean reveal = quiz.isShowAnswerCorrectness();
            return new SubmitAnswerResponse(
                    reveal,
                    reveal && correct,
                    reveal ? points : 0L,
                    player.getTotalScore(),
                    rank);
        });
    }

    public void nextQuestion(String sessionId, String requesterId) {
        withSessionLock(sessionId, () -> {
            var session = getSession(sessionId);
            assertHost(session, requesterId);

            if (session.getState() == GameState.QUESTION) {
                var quiz = quizService.findByIdWithQuestions(UUID.fromString(session.getQuizId()));

                // Capture this question's answer distribution for reporting BEFORE
                // currentSubmissions is cleared on the next advance. Independent of the
                // showAnswerCorrectness setting — reports are always recorded.
                captureQuestionStats(session, quiz.getQuestions().get(session.getCurrentQuestionIndex()));

                // Only reveal correct answers when the quiz opts in. Otherwise skip the
                // ANSWER_REVEAL broadcast and go straight to the leaderboard.
                if (quiz.isShowAnswerCorrectness()) {
                    session.setState(GameState.ANSWER_REVEAL);
                    sessionRepository.save(session);
                    messaging.convertAndSend("/topic/game/" + sessionId + "/answer-reveal",
                            buildAnswerReveal(session, quiz.getQuestions().get(session.getCurrentQuestionIndex())));
                }

                session.setState(GameState.LEADERBOARD);
                sessionRepository.save(session);
                messaging.convertAndSend("/topic/game/" + sessionId + "/leaderboard",
                        leaderboardService.getTopN(session));

            } else if (session.getState() == GameState.LEADERBOARD) {
                var quiz = quizService.findByIdWithQuestions(UUID.fromString(session.getQuizId()));

                session.advanceQuestion();

                if (session.getCurrentQuestionIndex() >= quiz.getQuestions().size()) {
                    finishGame(session);
                } else {
                    session.setState(GameState.QUESTION);
                    sessionRepository.save(session);
                    broadcastQuestion(session);
                }
            } else {
                throw new IllegalStateException("Cannot advance from state: " + session.getState());
            }
            return null;
        });
    }

    public List<LeaderboardEntry> getLeaderboard(String sessionId) {
        return leaderboardService.getTopN(getSession(sessionId));
    }

    /**
     * Current lobby roster (state-agnostic). Lets a host that (re)connects or
     * subscribes late reconcile the full player list instead of relying solely
     * on incremental join broadcasts.
     */
    public List<LeaderboardEntry> getLobbyPlayers(String sessionId) {
        return roster(getSession(sessionId));
    }

    /**
     * The question currently on screen, or null if the game isn't showing one
     * (LOBBY / LEADERBOARD / FINISHED). Used by clients to self-heal a missed
     * WebSocket broadcast (e.g. the /question push fired during a route change).
     */
    public QuestionBroadcast getCurrentQuestion(String sessionId) {
        var session = getSession(sessionId);
        if (session.getState() != GameState.QUESTION && session.getState() != GameState.ANSWER_REVEAL) {
            return null;
        }
        var quiz = quizService.findByIdWithQuestions(UUID.fromString(session.getQuizId()));
        Question q = quiz.getQuestions().get(session.getCurrentQuestionIndex());
        return buildQuestionBroadcast(session, quiz, q);
    }

    private List<LeaderboardEntry> roster(GameSession session) {
        return session.getPlayers().values().stream()
                .map(p -> new LeaderboardEntry(0, p.getPlayerId(), p.getNickname(), 0))
                .toList();
    }

    public GameSession getSession(String sessionId) {
        return sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("GameSession", UUID.fromString(sessionId)));
    }

    /**
     * Runs the given read-modify-write action while holding an exclusive,
     * in-JVM lock scoped to this sessionId. This serializes all mutations
     * (join, submitAnswer, startGame, nextQuestion, etc.) for a single game
     * session so a load→mutate→save cycle can never race with another one
     * for the SAME session — eliminating the lost-update bug where two
     * players answering/joining at nearly the same instant could otherwise
     * silently overwrite each other's Redis write. Different sessions are
     * completely unaffected by each other's locks, so concurrency across
     * separate games is unlimited; only per-session correctness matters.
     * Virtual threads (enabled app-wide) make blocking on this lock cheap
     * even under heavy contention (e.g. 150 players answering at once).
     */
    private <T> T withSessionLock(String sessionId, Supplier<T> action) {
        ReentrantLock lock = sessionLocks.computeIfAbsent(sessionId, k -> new ReentrantLock());
        lock.lock();
        try {
            return action.get();
        } finally {
            lock.unlock();
        }
    }

    private GameSession findByPin(String pin) {
        return sessionRepository.findByPin(pin)
                .orElseThrow(() -> new ResourceNotFoundException("GameSession", "pin", pin));
    }

    private void broadcastQuestion(GameSession session) {
        var quiz = quizService.findByIdWithQuestions(UUID.fromString(session.getQuizId()));
        Question q = quiz.getQuestions().get(session.getCurrentQuestionIndex());

        session.setQuestionStartedAtMs(System.currentTimeMillis());
        sessionRepository.save(session);

        messaging.convertAndSend("/topic/game/" + session.getId() + "/question",
                buildQuestionBroadcast(session, quiz, q));
        timerService.scheduleAutoAdvance(session.getId(), q.getTimeLimitSeconds());
    }

    private QuestionBroadcast buildQuestionBroadcast(GameSession session, com.mxkahoot.quiz.Quiz quiz, Question q) {
        return new QuestionBroadcast(
                session.getCurrentQuestionIndex(),
                quiz.getQuestions().size(),
                q.getId().toString(),
                q.getText(),
                q.getType(),
                q.getMediaUrl(),
                q.getTimeLimitSeconds(),
                q.getOptions().stream()
                        .map(o -> new QuestionBroadcast.OptionBroadcast(
                                o.getId().toString(), o.getText(), o.getPosition()))
                        .toList(),
                q.getPlaceholderText(),
                q.getCharacterLimit()
        );
    }

    /**
     * Records the current question's answer distribution into the session's
     * questionStats (retained for the whole game). Called at QUESTION → LEADERBOARD,
     * while currentSubmissions still holds this question's answers.
     */
    private void captureQuestionStats(GameSession session, Question question) {
        String questionId = question.getId().toString();
        // Idempotency: don't double-record if nextQuestion is somehow called twice.
        boolean already = session.getQuestionStats().stream()
                .anyMatch(s -> s.getQuestionId().equals(questionId));
        if (already) return;

        var submissions = session.getCurrentSubmissions();
        var stat = new QuestionStat(questionId, session.getCurrentQuestionIndex(), question.getText());
        stat.setTotalAnswers(submissions.size());
        stat.setCorrectAnswers((int) submissions.stream().filter(AnswerSubmission::isCorrect).count());

        // Per-option pick counts across all submissions for this question.
        stat.setOptions(question.getOptions().stream()
                .map(o -> {
                    String optId = o.getId().toString();
                    int picks = (int) submissions.stream()
                            .filter(s -> s.getSelectedOptionIds() != null
                                    && s.getSelectedOptionIds().contains(optId))
                            .count();
                    return new QuestionStat.OptionStat(optId, o.getText(), o.isCorrect(), picks);
                })
                .toList());

        // Per-player answer text (joined option text, for MSQ multi-selects) — for
        // the "who answered what" export. Players who never submitted are absent
        // here; the export renders them as "Not Answered".
        var optionTextById = question.getOptions().stream()
                .collect(Collectors.toMap(o -> o.getId().toString(), AnswerOption::getText));
        stat.setPlayerAnswers(submissions.stream()
                .map(s -> {
                    // TEXT_ANSWER submissions carry their answer directly (no options
                    // to join against); option-based types derive it from picks.
                    String answerText = s.getAnswerText() != null ? s.getAnswerText()
                            : s.getSelectedOptionIds() == null ? ""
                            : s.getSelectedOptionIds().stream()
                                    .map(optionTextById::get)
                                    .filter(java.util.Objects::nonNull)
                                    .collect(Collectors.joining(", "));
                    return new QuestionStat.PlayerAnswer(s.getPlayerId(), answerText, s.isCorrect());
                })
                .toList());

        session.getQuestionStats().add(stat);
    }

    private record AnswerReveal(String questionId, List<String> correctOptionIds) {}

    private AnswerReveal buildAnswerReveal(GameSession session, Question question) {
        var correctIds = question.getOptions().stream()
                .filter(o -> o.isCorrect())
                .map(o -> o.getId().toString())
                .toList();
        return new AnswerReveal(question.getId().toString(), correctIds);
    }

    private void finishGame(GameSession session) {
        session.setState(GameState.FINISHED);
        sessionRepository.save(session);
        messaging.convertAndSend("/topic/game/" + session.getId() + "/finished",
                leaderboardService.getTopN(session, session.getPlayers().size()));
        eventPublisher.publishEvent(new GameFinishedEvent(session));
    }

    private void assertHost(GameSession session, String requesterId) {
        if (!session.getHostId().equals(requesterId)) {
            throw new UnauthorizedException("Only the host can perform this action");
        }
    }

    private String generateUniquePin() {
        String pin;
        do {
            pin = pinGenerator.generate();
        } while (sessionRepository.findByPin(pin).isPresent());
        return pin;
    }
}
