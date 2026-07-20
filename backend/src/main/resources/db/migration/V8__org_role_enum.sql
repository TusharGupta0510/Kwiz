-- Migrate org_memberships.role from the overloaded global Role enum
-- (PLAYER/CREATOR/ORG_ADMIN/SUPER_ADMIN) to a dedicated OrgRole (OWNER/ADMIN/MEMBER).

-- Drop the old default so it can't clash with the new value set.
ALTER TABLE org_memberships ALTER COLUMN role DROP DEFAULT;

-- Admin-ish global roles become ADMIN; everything else becomes MEMBER.
UPDATE org_memberships SET role = 'ADMIN'
    WHERE role IN ('ORG_ADMIN', 'SUPER_ADMIN');
UPDATE org_memberships SET role = 'MEMBER'
    WHERE role NOT IN ('ADMIN');

-- The organization owner's membership is always OWNER.
UPDATE org_memberships m SET role = 'OWNER'
    FROM organizations o
    WHERE m.org_id = o.id AND m.user_id = o.owner_id;

ALTER TABLE org_memberships ALTER COLUMN role SET DEFAULT 'MEMBER';

-- Index owner_id (OrgRepository queries by it; V3 omitted this).
CREATE INDEX IF NOT EXISTS idx_organizations_owner ON organizations (owner_id);
