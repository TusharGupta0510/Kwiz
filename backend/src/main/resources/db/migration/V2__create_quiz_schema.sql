CREATE TABLE quizzes
(
    id          UUID         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id    UUID         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    is_public   BOOLEAN      NOT NULL DEFAULT FALSE,
    cover_image_url VARCHAR(512),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE questions
(
    id           UUID         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    quiz_id      UUID         NOT NULL REFERENCES quizzes (id) ON DELETE CASCADE,
    text         TEXT         NOT NULL,
    type         VARCHAR(50)  NOT NULL,
    media_url    VARCHAR(512),
    time_limit_s INT          NOT NULL DEFAULT 30,
    position     INT          NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE answer_options
(
    id          UUID         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    question_id UUID         NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
    text        VARCHAR(500) NOT NULL,
    is_correct  BOOLEAN      NOT NULL DEFAULT FALSE,
    position    INT          NOT NULL DEFAULT 0
);

CREATE INDEX idx_quizzes_owner ON quizzes (owner_id);
CREATE INDEX idx_questions_quiz ON questions (quiz_id);
CREATE INDEX idx_answer_options_question ON answer_options (question_id);
