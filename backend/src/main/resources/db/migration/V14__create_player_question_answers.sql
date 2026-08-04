-- Per-player-per-question answers, for the "who answered what" export.
-- Previously only aggregate per-question counts existed (question_results /
-- option_results) — no row tied an individual player to their answer.
CREATE TABLE player_question_answers
(
    id              UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    game_result_id  UUID        NOT NULL REFERENCES game_results (id) ON DELETE CASCADE,
    question_index  INT         NOT NULL,
    player_id       VARCHAR(64) NOT NULL,
    answer_text     TEXT,
    correct         BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_player_question_answers_game ON player_question_answers (game_result_id);
CREATE INDEX idx_player_question_answers_player ON player_question_answers (game_result_id, player_id);
