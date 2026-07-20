package com.mxkahoot.quiz;

import com.mxkahoot.quiz.dto.QuestionDto;
import com.mxkahoot.quiz.dto.QuizDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface QuizMapper {

    @Mapping(target = "ownerId", source = "owner.id")
    @Mapping(target = "ownerDisplayName", source = "owner.displayName")
    @Mapping(target = "questionCount", expression = "java(quiz.getQuestionCount())")
    // Explicit: the entity's boolean getters (isPublic()/isShowAnswerCorrectness())
    // resolve to bean property names that don't match the DTO components, so map by hand.
    @Mapping(target = "isPublic", expression = "java(quiz.isPublic())")
    @Mapping(target = "showAnswerCorrectness", expression = "java(quiz.isShowAnswerCorrectness())")
    QuizDto toDto(Quiz quiz);

    @Mapping(target = "options", source = "options")
    QuestionDto toDto(Question question);

    @Mapping(target = "correct", source = "correct")
    QuestionDto.AnswerOptionDto toDto(AnswerOption option);
}
