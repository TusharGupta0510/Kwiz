package com.mxkahoot.quiz;

public enum QuestionType {
    MCQ,
    MSQ,        // multiple-select: player may pick more than one option; exact set must match
    TRUE_FALSE,
    TEXT_ANSWER // free-text response; not auto-scored (no AnswerOptions) — always awards 0 points today
}
