-- TEXT_ANSWER question type configuration. Nullable/unused for MCQ/MSQ/TRUE_FALSE.
ALTER TABLE questions
    ADD COLUMN placeholder_text VARCHAR(255),
    ADD COLUMN character_limit INT;
