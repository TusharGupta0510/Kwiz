CREATE TABLE game_results
(
    id           UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id   VARCHAR(36) NOT NULL UNIQUE,
    quiz_id      UUID        NOT NULL REFERENCES quizzes (id) ON DELETE SET NULL,
    host_id      UUID        NOT NULL REFERENCES users (id) ON DELETE SET NULL,
    player_count INT         NOT NULL DEFAULT 0,
    played_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE player_results
(
    id              UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    game_result_id  UUID        NOT NULL REFERENCES game_results (id) ON DELETE CASCADE,
    player_id       VARCHAR(36) NOT NULL,
    nickname        VARCHAR(100) NOT NULL,
    total_score     BIGINT      NOT NULL DEFAULT 0,
    rank            INT         NOT NULL DEFAULT 0,
    questions_answered INT      NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_game_results_quiz    ON game_results (quiz_id);
CREATE INDEX idx_game_results_host    ON game_results (host_id);
CREATE INDEX idx_player_results_game  ON player_results (game_result_id);
