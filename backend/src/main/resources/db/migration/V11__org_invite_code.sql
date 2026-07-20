-- Shareable, reusable invite code per organization (powers link / code / QR).
ALTER TABLE organizations
    ADD COLUMN invite_code VARCHAR(32);

CREATE UNIQUE INDEX uq_organizations_invite_code
    ON organizations (invite_code)
    WHERE invite_code IS NOT NULL;
