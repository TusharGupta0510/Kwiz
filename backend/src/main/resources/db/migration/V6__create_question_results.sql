CREATE TABLE question_results
(
    id              UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    game_result_id  UUID        NOT NULL REFERENCES game_results (id) ON DELETE CASCADE,
    question_index  INT         NOT NULL DEFAULT 0,
    question_text   TEXT,
    total_answers   INT         NOT NULL DEFAULT 0,
    correct_answers INT         NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE option_results
(
    id                 UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    question_result_id UUID        NOT NULL REFERENCES question_results (id) ON DELETE CASCADE,
    text               TEXT,
    correct            BOOLEAN     NOT NULL DEFAULT FALSE,
    pick_count         INT         NOT NULL DEFAULT 0,
    position           INT         NOT NULL DEFAULT 0,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_question_results_game   ON question_results (game_result_id);
CREATE INDEX idx_option_results_question ON option_results (question_result_id);
