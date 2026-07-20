-- Groups: flat teams within an organization (a user may belong to many).
-- "groups" is a reserved word in SQL, so it is always quoted.
CREATE TABLE "groups"
(
    id          UUID         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    org_id      UUID         NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, name)
);

CREATE TABLE group_memberships
(
    id         UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    group_id   UUID        NOT NULL REFERENCES "groups" (id) ON DELETE CASCADE,
    user_id    UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (group_id, user_id)
);

CREATE INDEX idx_groups_org             ON "groups" (org_id);
CREATE INDEX idx_group_memberships_grp  ON group_memberships (group_id);
CREATE INDEX idx_group_memberships_user ON group_memberships (user_id);
