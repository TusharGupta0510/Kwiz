-- Quiz sharing: a quiz shared into an org (group_id NULL = whole org, else scoped to a group).
CREATE TABLE quiz_shares
(
    id          UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    quiz_id     UUID        NOT NULL REFERENCES quizzes (id) ON DELETE CASCADE,
    org_id      UUID        NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    group_id    UUID        REFERENCES "groups" (id) ON DELETE CASCADE,
    permission  VARCHAR(20) NOT NULL DEFAULT 'VIEW',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Uniqueness across (quiz, org, group). NULL group_id must still be unique per (quiz, org),
-- so use a coalesced expression index in addition to the plain multi-column one.
CREATE UNIQUE INDEX uq_quiz_shares_target
    ON quiz_shares (quiz_id, org_id, COALESCE(group_id, '00000000-0000-0000-0000-000000000000'::uuid));

CREATE INDEX idx_quiz_shares_quiz  ON quiz_shares (quiz_id);
CREATE INDEX idx_quiz_shares_org   ON quiz_shares (org_id);
CREATE INDEX idx_quiz_shares_group ON quiz_shares (group_id);

-- Quiz assignments: target is EITHER a group OR a specific member (exactly one set).
CREATE TABLE quiz_assignments
(
    id          UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    quiz_id     UUID        NOT NULL REFERENCES quizzes (id) ON DELETE CASCADE,
    org_id      UUID        NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    group_id    UUID        REFERENCES "groups" (id) ON DELETE CASCADE,
    assignee_id UUID        REFERENCES users (id) ON DELETE CASCADE,
    assigned_by UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_assignment_target CHECK (
        (group_id IS NOT NULL AND assignee_id IS NULL)
        OR (group_id IS NULL AND assignee_id IS NOT NULL))
);

CREATE INDEX idx_quiz_assignments_org      ON quiz_assignments (org_id);
CREATE INDEX idx_quiz_assignments_group    ON quiz_assignments (group_id);
CREATE INDEX idx_quiz_assignments_assignee ON quiz_assignments (assignee_id);
CREATE INDEX idx_quiz_assignments_quiz     ON quiz_assignments (quiz_id);
