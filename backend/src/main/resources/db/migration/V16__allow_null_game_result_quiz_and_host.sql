-- game_results.quiz_id/host_id were NOT NULL but declared ON DELETE SET NULL —
-- a contradiction that made Postgres reject deleting any quiz/user with game
-- history ("null value in column ... violates not-null constraint"). Deleting
-- a quiz/user is legitimate (with the right guardrails enforced in the
-- application layer); historical reports should survive as "Quiz Deleted" /
-- "(deleted user)" rather than block the delete outright.
ALTER TABLE game_results
    ALTER COLUMN quiz_id DROP NOT NULL,
    ALTER COLUMN host_id DROP NOT NULL;
