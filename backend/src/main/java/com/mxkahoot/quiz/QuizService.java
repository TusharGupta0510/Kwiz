package com.mxkahoot.quiz;

import com.mxkahoot.common.exception.UnauthorizedException;
import com.mxkahoot.common.service.BaseService;
import com.mxkahoot.quiz.dto.QuestionDto;
import com.mxkahoot.quiz.dto.QuizDto;
import com.mxkahoot.sharing.QuizShareRepository;
import com.mxkahoot.user.User;
import com.mxkahoot.user.UserService;
import io.micrometer.observation.annotation.Observed;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@Transactional(readOnly = true)
@Observed(name = "quiz.service")
public class QuizService extends BaseService<Quiz, QuizRepository> {

    private final UserService userService;
    private final QuizMapper mapper;
    private final QuestionRepository questionRepository;
    private final QuizShareRepository quizShareRepository;

    public QuizService(QuizRepository repository, @Lazy UserService userService, QuizMapper mapper,
                       QuestionRepository questionRepository, QuizShareRepository quizShareRepository) {
        super(repository);
        this.userService = userService;
        this.mapper = mapper;
        this.questionRepository = questionRepository;
        this.quizShareRepository = quizShareRepository;
    }

    /** Public mapping helper so other services (e.g. sharing) can build QuizDtos. */
    public QuizDto toDto(Quiz quiz) {
        return mapper.toDto(quiz);
    }

    public List<QuizDto> toDtos(List<Quiz> quizzes) {
        return quizzes.stream().map(mapper::toDto).toList();
    }

    public Page<QuizDto> findMyQuizzes(UUID ownerId, Pageable pageable) {
        return repository.findByOwnerId(ownerId, pageable).map(mapper::toDto);
    }

    public Page<QuizDto> findPublicQuizzes(Pageable pageable) {
        return repository.findByIsPublicTrue(pageable).map(mapper::toDto);
    }

    public QuizDto getQuizDto(UUID quizId) {
        return mapper.toDto(findById(quizId));
    }

    public Quiz findByIdWithQuestions(UUID quizId) {
        Quiz quiz = repository.findByIdWithQuestions(quizId)
                .orElseThrow(() -> new com.mxkahoot.common.exception.ResourceNotFoundException("Quiz", quizId));
        // Second query to load options per question (avoids MultipleBagFetchException)
        var questionsWithOptions = questionRepository.findByQuizIdWithOptions(quizId);
        quiz.getQuestions().clear();
        quiz.getQuestions().addAll(questionsWithOptions);
        return quiz;
    }

    @Transactional
    public QuizDto create(QuizDto dto, UUID ownerId) {
        User owner = userService.findById(ownerId);
        var quiz = new Quiz(dto.title(), dto.description(), owner);
        quiz.setPublic(dto.isPublic());
        quiz.setShowAnswerCorrectness(dto.showAnswerCorrectness());
        if (dto.questions() != null) {
            applyQuestions(quiz, dto);
        }
        return mapper.toDto(repository.save(quiz));
    }

    @Transactional
    public QuizDto update(UUID quizId, QuizDto dto, UUID requesterId) {
        var quiz = findById(quizId);
        assertCanEdit(quiz, requesterId);

        quiz.setTitle(dto.title());
        quiz.setDescription(dto.description());
        quiz.setPublic(dto.isPublic());
        quiz.setShowAnswerCorrectness(dto.showAnswerCorrectness());

        if (dto.questions() != null) {
            quiz.getQuestions().clear();
            applyQuestions(quiz, dto);
        }

        return mapper.toDto(repository.save(quiz));
    }

    @Transactional
    public void delete(UUID quizId, UUID requesterId) {
        var quiz = findById(quizId);
        assertOwner(quiz, requesterId);

        int orgCount = (int) quizShareRepository.findByQuizId(quizId).stream()
                .map(share -> share.getOrganization().getId())
                .distinct()
                .count();
        if (orgCount > 0) {
            throw new IllegalStateException(
                    "This quiz is shared with " + orgCount + " organization" + (orgCount == 1 ? "" : "s")
                            + ". Revoke organization access before deleting it.");
        }

        repository.delete(quiz);
    }

    private void applyQuestions(Quiz quiz, QuizDto dto) {
        var position = new AtomicInteger(0);
        dto.questions().forEach(qDto -> {
            if (qDto.type() != QuestionType.TEXT_ANSWER && qDto.options().isEmpty()) {
                throw new IllegalArgumentException(
                        "Question \"" + qDto.text() + "\" requires at least one answer option");
            }
            var question = new Question(
                    quiz, qDto.text(), qDto.type(),
                    qDto.timeLimitSeconds(), position.getAndIncrement()
            );
            question.setMediaUrl(qDto.mediaUrl());
            question.setPlaceholderText(qDto.placeholderText());
            question.setCharacterLimit(qDto.characterLimit());
            addOptions(question, qDto);
            quiz.getQuestions().add(question);
        });
    }

    private void addOptions(Question question, QuestionDto dto) {
        var pos = new AtomicInteger(0);
        dto.options().forEach(opt ->
                question.addOption(opt.text(), opt.correct(), pos.getAndIncrement()));
    }

    private void assertOwner(Quiz quiz, UUID requesterId) {
        if (!quiz.getOwner().getId().equals(requesterId)) {
            throw new UnauthorizedException("You do not own this quiz");
        }
    }

    // The owner can always edit; collaborators can edit only via an EDIT-permission share.
    private void assertCanEdit(Quiz quiz, UUID requesterId) {
        if (quiz.getOwner().getId().equals(requesterId)) return;
        if (quizShareRepository.hasEditAccess(quiz.getId(), requesterId)) return;
        throw new UnauthorizedException("You do not have edit access to this quiz");
    }

    @Override
    protected String getEntityName() { return "Quiz"; }
}
