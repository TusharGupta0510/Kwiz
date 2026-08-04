-- Guest players now supply an email at join time; logged-in players' account
-- email is captured too. Nullable because pre-existing rows have no email on
-- record, and email was never required for the (now impossible) case of a
-- join that predates this migration.
ALTER TABLE player_results
    ADD COLUMN email VARCHAR(255);
