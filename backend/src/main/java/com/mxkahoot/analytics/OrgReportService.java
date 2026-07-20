package com.mxkahoot.analytics;

import com.mxkahoot.analytics.dto.OrgReportDto;
import com.mxkahoot.analytics.dto.OrgReportDto.QuizPerformanceDto;
import com.mxkahoot.common.exception.ResourceNotFoundException;
import com.mxkahoot.organization.Group;
import com.mxkahoot.organization.GroupRepository;
import com.mxkahoot.organization.Organization;
import com.mxkahoot.organization.OrgRepository;
import com.mxkahoot.organization.OrganizationService;
import com.mxkahoot.quiz.Quiz;
import com.mxkahoot.quiz.QuizService;
import com.mxkahoot.sharing.QuizAssignmentRepository;
import com.mxkahoot.sharing.QuizShareRepository;
import io.micrometer.observation.annotation.Observed;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Aggregate reports at organization and group scope. Reuses the existing
 * GameResult/QuestionResult analytics captured per finished game.
 */
@Service
@Transactional(readOnly = true)
@Observed(name = "org.report.service")
public class OrgReportService {

    private final OrgRepository orgRepository;
    private final GroupRepository groupRepository;
    private final OrganizationService orgService;
    private final QuizShareRepository shareRepository;
    private final QuizAssignmentRepository assignmentRepository;
    private final GameResultRepository gameResultRepository;
    private final QuizService quizService;

    public OrgReportService(OrgRepository orgRepository,
                            GroupRepository groupRepository,
                            OrganizationService orgService,
                            QuizShareRepository shareRepository,
                            QuizAssignmentRepository assignmentRepository,
                            GameResultRepository gameResultRepository,
                            QuizService quizService) {
        this.orgRepository = orgRepository;
        this.groupRepository = groupRepository;
        this.orgService = orgService;
        this.shareRepository = shareRepository;
        this.assignmentRepository = assignmentRepository;
        this.gameResultRepository = gameResultRepository;
        this.quizService = quizService;
    }

    /** Org-level report: all quizzes shared into the org. Admin-only. */
    public OrgReportDto organizationReport(UUID orgId, UUID requesterId) {
        Organization org = orgRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", orgId));
        orgService.assertAdmin(org, requesterId);

        // Quiz IDs in scope = everything shared into this org (org-wide or any of its groups).
        var quizIds = shareRepository.findByOrganizationId(orgId).stream()
                .map(s -> s.getQuiz().getId())
                .collect(Collectors.toSet());

        return buildReport(org.getId(), org.getName(), quizIds);
    }

    /** Group-level report: quizzes assigned to the group. Any org member may view. */
    public OrgReportDto groupReport(UUID groupId, UUID requesterId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", groupId));
        orgService.assertMember(group.getOrganization(), requesterId);

        var quizIds = assignmentRepository.findQuizzesAssignedToGroup(groupId).stream()
                .map(Quiz::getId)
                .collect(Collectors.toSet());

        return buildReport(group.getId(), group.getName(), quizIds);
    }

    private OrgReportDto buildReport(UUID scopeId, String scopeName, Set<UUID> quizIds) {
        if (quizIds.isEmpty()) {
            return new OrgReportDto(scopeId, scopeName, 0, 0, 0, 0.0, List.of());
        }

        List<GameResult> games = gameResultRepository.findByQuizIdIn(quizIds);
        if (games.isEmpty()) {
            return new OrgReportDto(scopeId, scopeName, 0, 0, 0, 0.0, List.of());
        }

        // Group games by quiz to build per-quiz performance rows.
        Map<UUID, List<GameResult>> byQuiz = games.stream()
                .collect(Collectors.groupingBy(GameResult::getQuizId, LinkedHashMap::new, Collectors.toList()));

        List<QuizPerformanceDto> quizRows = byQuiz.entrySet().stream().map(e -> {
            List<GameResult> gs = e.getValue();
            int participants = gs.stream().mapToInt(GameResult::getPlayerCount).sum();
            double avgScore = gs.stream()
                    .flatMap(g -> g.getPlayerResults().stream())
                    .mapToLong(pr -> pr.getTotalScore())
                    .average().orElse(0.0);
            double avgAccuracy = gs.stream()
                    .flatMap(g -> g.getQuestionResults().stream())
                    .mapToDouble(qr -> qr.getTotalAnswers() == 0 ? 0.0
                            : (qr.getCorrectAnswers() * 100.0) / qr.getTotalAnswers())
                    .average().orElse(0.0);
            return new QuizPerformanceDto(e.getKey(), quizTitle(e.getKey()), gs.size(), participants,
                    round1(avgScore), round1(avgAccuracy));
        }).toList();

        int gamesPlayed = games.size();
        int totalParticipants = games.stream().mapToInt(GameResult::getPlayerCount).sum();
        double avgScore = games.stream()
                .flatMap(g -> g.getPlayerResults().stream())
                .mapToLong(pr -> pr.getTotalScore())
                .average().orElse(0.0);

        return new OrgReportDto(scopeId, scopeName, byQuiz.size(), gamesPlayed,
                totalParticipants, round1(avgScore), quizRows);
    }

    // Resolve the current quiz title; empty if the quiz was since deleted.
    private String quizTitle(UUID quizId) {
        try {
            return quizService.findById(quizId).getTitle();
        } catch (RuntimeException e) {
            return "";
        }
    }

    private double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}
