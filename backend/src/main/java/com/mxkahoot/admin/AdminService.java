package com.mxkahoot.admin;

import com.mxkahoot.admin.dto.AdminGameDto;
import com.mxkahoot.admin.dto.AdminGroupDetailDto;
import com.mxkahoot.admin.dto.AdminOrgDetailDto;
import com.mxkahoot.admin.dto.AdminQuizDetailDto;
import com.mxkahoot.admin.dto.AdminUserDetailDto;
import com.mxkahoot.admin.dto.SystemMetricsDto;
import com.mxkahoot.analytics.GameResult;
import com.mxkahoot.analytics.GameResultRepository;
import com.mxkahoot.common.exception.ResourceNotFoundException;
import com.mxkahoot.game.GameSessionRepository;
import com.mxkahoot.organization.Group;
import com.mxkahoot.organization.GroupMembershipRepository;
import com.mxkahoot.organization.GroupRepository;
import com.mxkahoot.organization.OrgMapper;
import com.mxkahoot.organization.OrgMembershipRepository;
import com.mxkahoot.organization.OrgRepository;
import com.mxkahoot.organization.Organization;
import com.mxkahoot.organization.dto.OrgDto;
import com.mxkahoot.quiz.Quiz;
import com.mxkahoot.quiz.QuizRepository;
import com.mxkahoot.quiz.QuizService;
import com.mxkahoot.quiz.dto.QuizDto;
import com.mxkahoot.sharing.QuizAssignment;
import com.mxkahoot.sharing.QuizAssignmentRepository;
import com.mxkahoot.sharing.QuizShareRepository;
import com.mxkahoot.user.Role;
import com.mxkahoot.user.User;
import com.mxkahoot.user.UserRepository;
import com.mxkahoot.user.UserService;
import com.mxkahoot.user.dto.UserProfileDto;
import io.micrometer.observation.annotation.Observed;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@Observed(name = "admin.service")
public class AdminService {

    private final UserService userService;
    private final UserRepository userRepository;
    private final QuizService quizService;
    private final QuizRepository quizRepository;
    private final OrgRepository orgRepository;
    private final OrgMapper orgMapper;
    private final OrgMembershipRepository orgMembershipRepository;
    private final GroupRepository groupRepository;
    private final GroupMembershipRepository groupMembershipRepository;
    private final QuizShareRepository quizShareRepository;
    private final QuizAssignmentRepository quizAssignmentRepository;
    private final GameResultRepository gameResultRepository;
    private final GameSessionRepository gameSessionRepository;

    public AdminService(UserService userService,
                        UserRepository userRepository,
                        QuizService quizService,
                        QuizRepository quizRepository,
                        OrgRepository orgRepository,
                        OrgMapper orgMapper,
                        OrgMembershipRepository orgMembershipRepository,
                        GroupRepository groupRepository,
                        GroupMembershipRepository groupMembershipRepository,
                        QuizShareRepository quizShareRepository,
                        QuizAssignmentRepository quizAssignmentRepository,
                        GameResultRepository gameResultRepository,
                        GameSessionRepository gameSessionRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.quizService = quizService;
        this.quizRepository = quizRepository;
        this.orgRepository = orgRepository;
        this.orgMapper = orgMapper;
        this.orgMembershipRepository = orgMembershipRepository;
        this.groupRepository = groupRepository;
        this.groupMembershipRepository = groupMembershipRepository;
        this.quizShareRepository = quizShareRepository;
        this.quizAssignmentRepository = quizAssignmentRepository;
        this.gameResultRepository = gameResultRepository;
        this.gameSessionRepository = gameSessionRepository;
    }

    public Page<UserProfileDto> listAllUsers(String search, Role role, Boolean enabled, Pageable pageable) {
        return userRepository.search(blankToNull(search), role, enabled, pageable).map(UserProfileDto::from);
    }

    public Page<QuizDto> listAllQuizzes(String search, Pageable pageable) {
        return quizRepository.search(blankToNull(search), pageable).map(quizService::toDto);
    }

    public Page<OrgDto> listAllOrganizations(String search, Pageable pageable) {
        return orgRepository.search(blankToNull(search), pageable).map(orgMapper::toDto);
    }

    public Page<AdminGameDto> listAllGames(String search, Pageable pageable) {
        return toAdminGameDtos(gameResultRepository.search(blankToNull(search), pageable));
    }

    // Batch-resolves quiz titles and host names for a page of games in two
    // queries total, instead of one query per row (GameResult.quizId/hostId
    // are plain UUID columns, not JPA relations, so there's no free join).
    private Page<AdminGameDto> toAdminGameDtos(Page<GameResult> page) {
        // quizId/hostId are null once the quiz/user is deleted — filter those out
        // before findAllById (which doesn't accept null elements).
        var quizIds = page.getContent().stream().map(GameResult::getQuizId)
                .filter(java.util.Objects::nonNull).distinct().toList();
        var hostIds = page.getContent().stream().map(GameResult::getHostId)
                .filter(java.util.Objects::nonNull).distinct().toList();
        Map<UUID, String> quizTitles = quizRepository.findAllById(quizIds).stream()
                .collect(Collectors.toMap(Quiz::getId, Quiz::getTitle));
        Map<UUID, String> hostNames = userRepository.findAllById(hostIds).stream()
                .collect(Collectors.toMap(User::getId, User::getDisplayName));

        return page.map(g -> new AdminGameDto(
                g.getId(), g.getSessionId(), g.getQuizId(),
                quizTitles.getOrDefault(g.getQuizId(), "Quiz Deleted"),
                g.getHostId(), hostNames.getOrDefault(g.getHostId(), "Deleted User"),
                g.getPlayerCount(), g.getPlayedAt()
        ));
    }

    // ── Detail / drill-down pages ──

    public AdminUserDetailDto getUserDetail(UUID userId) {
        var user = userService.findById(userId);
        var profile = UserProfileDto.from(user);

        List<OrgDto> orgs = orgRepository.findByMemberUserId(userId, Pageable.unpaged())
                .map(orgMapper::toDto).getContent();
        List<com.mxkahoot.organization.dto.GroupDto> groups = groupMembershipRepository.findByUserId(userId)
                .stream().map(m -> orgMapper.toGroupDto(m.getGroup())).toList();
        List<QuizDto> quizzesCreated = quizRepository.findByOwnerId(userId, Pageable.unpaged())
                .map(quizService::toDto).getContent();
        List<AdminGameDto> gamesHosted = toAdminGameDtos(
                gameResultRepository.findByHostId(userId, Pageable.unpaged())).getContent();
        List<AdminGameDto> gamesPlayed = toAdminGameDtos(
                gameResultRepository.findByPlayerId(userId.toString(), Pageable.unpaged())).getContent();

        return new AdminUserDetailDto(profile, orgs, groups, quizzesCreated, gamesHosted, gamesPlayed);
    }

    public AdminOrgDetailDto getOrganizationDetail(UUID orgId) {
        Organization org = orgRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", orgId));
        var members = orgMembershipRepository.findByOrganizationId(orgId).stream()
                .map(orgMapper::toMemberDto).toList();
        var groups = groupRepository.findByOrganizationId(orgId).stream()
                .map(orgMapper::toGroupDto).toList();

        // Quizzes shared into this org (org-wide or to any of its groups) — the
        // closest existing concept to "quizzes belonging to this org", since a
        // Quiz itself has no direct orgId field (ownership is per-user).
        int quizCount = (int) quizShareRepository.findByOrganizationId(orgId).stream()
                .map(s -> s.getQuiz().getId()).distinct().count();
        var quizIds = quizShareRepository.findByOrganizationId(orgId).stream()
                .map(s -> s.getQuiz().getId()).distinct().toList();
        int gamesPlayed = gameResultRepository.findByQuizIdIn(quizIds).size();

        return new AdminOrgDetailDto(orgMapper.toDto(org), members, groups, quizCount, gamesPlayed);
    }

    public AdminGroupDetailDto getGroupDetail(UUID groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", groupId));
        var members = groupMembershipRepository.findByGroupId(groupId).stream()
                .map(orgMapper::toGroupMemberDto).toList();
        var assignedQuizzes = quizService.toDtos(quizAssignmentRepository.findQuizzesAssignedToGroup(groupId));
        var quizIds = assignedQuizzes.stream().map(QuizDto::id).toList();
        int gamesPlayed = gameResultRepository.findByQuizIdIn(quizIds).size();

        return new AdminGroupDetailDto(orgMapper.toGroupDto(group), orgMapper.toDto(group.getOrganization()),
                members, assignedQuizzes, gamesPlayed);
    }

    public AdminQuizDetailDto getQuizDetail(UUID quizId) {
        Quiz quiz = quizService.findById(quizId);
        QuizDto dto = quizService.toDto(quiz);

        Page<GameResult> gamesPage = gameResultRepository.findByQuizId(quizId, PageRequest.of(0, 20));
        int playCount = (int) gameResultRepository.findByQuizId(quizId, Pageable.unpaged()).getTotalElements();
        var recentGames = toAdminGameDtos(gamesPage).getContent();

        var shares = quizShareRepository.findByQuizId(quizId).stream()
                .map(s -> new com.mxkahoot.sharing.dto.QuizShareDto(
                        s.getId(), s.getQuiz().getId(), s.getQuiz().getTitle(),
                        s.getOrganization().getId(), s.getOrganization().getName(),
                        s.getGroup() != null ? s.getGroup().getId() : null,
                        s.getGroup() != null ? s.getGroup().getName() : null,
                        s.getPermission()))
                .toList();

        var assignments = quizAssignmentRepository.findByQuizId(quizId).stream()
                .map(this::toAssignmentDto)
                .toList();

        return new AdminQuizDetailDto(dto, playCount, recentGames, shares, assignments);
    }

    private AdminQuizDetailDto.AssignmentDto toAssignmentDto(QuizAssignment a) {
        return new AdminQuizDetailDto.AssignmentDto(
                a.getId(),
                a.getOrganization().getId(), a.getOrganization().getName(),
                a.getGroup() != null ? a.getGroup().getId() : null,
                a.getGroup() != null ? a.getGroup().getName() : null,
                a.getAssignee() != null ? a.getAssignee().getId() : null,
                a.getAssignee() != null ? a.getAssignee().getDisplayName() : null
        );
    }

    private static String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }

    @Transactional
    public UserProfileDto setUserEnabled(UUID userId, boolean enabled) {
        User user = userService.findById(userId);
        user.setEnabled(enabled);
        return UserProfileDto.from(userRepository.save(user));
    }

    @Transactional
    public void deleteQuiz(UUID quizId) {
        quizService.findById(quizId);
        quizRepository.deleteById(quizId);
    }

    public SystemMetricsDto getSystemMetrics() {
        long activeSessions = 0;
        for (var ignored : gameSessionRepository.findAll()) activeSessions++;

        return new SystemMetricsDto(
                userRepository.count(),
                quizRepository.count(),
                gameResultRepository.count(),
                activeSessions,
                orgRepository.count()
        );
    }
}
