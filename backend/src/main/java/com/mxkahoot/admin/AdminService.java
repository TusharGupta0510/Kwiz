package com.mxkahoot.admin;

import com.mxkahoot.admin.dto.SystemMetricsDto;
import com.mxkahoot.analytics.GameResultRepository;
import com.mxkahoot.game.GameSessionRepository;
import com.mxkahoot.organization.OrgRepository;
import com.mxkahoot.quiz.QuizRepository;
import com.mxkahoot.quiz.QuizService;
import com.mxkahoot.user.User;
import com.mxkahoot.user.UserRepository;
import com.mxkahoot.user.UserService;
import com.mxkahoot.user.dto.UserProfileDto;
import io.micrometer.observation.annotation.Observed;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional(readOnly = true)
@Observed(name = "admin.service")
public class AdminService {

    private final UserService userService;
    private final UserRepository userRepository;
    private final QuizService quizService;
    private final QuizRepository quizRepository;
    private final OrgRepository orgRepository;
    private final GameResultRepository gameResultRepository;
    private final GameSessionRepository gameSessionRepository;

    public AdminService(UserService userService,
                        UserRepository userRepository,
                        QuizService quizService,
                        QuizRepository quizRepository,
                        OrgRepository orgRepository,
                        GameResultRepository gameResultRepository,
                        GameSessionRepository gameSessionRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.quizService = quizService;
        this.quizRepository = quizRepository;
        this.orgRepository = orgRepository;
        this.gameResultRepository = gameResultRepository;
        this.gameSessionRepository = gameSessionRepository;
    }

    public Page<UserProfileDto> listAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(UserProfileDto::from);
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
