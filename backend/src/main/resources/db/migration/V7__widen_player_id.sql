-- Guest player IDs are "guest-" + UUID (42 chars), which overflowed VARCHAR(36)
-- and silently failed analytics persistence for any game with guest players.
ALTER TABLE player_results
    ALTER COLUMN player_id TYPE VARCHAR(64);
