-- Profile picture: preset avatar path or uploaded media URL. Nullable.
ALTER TABLE users
    ADD COLUMN avatar_url VARCHAR(512);
