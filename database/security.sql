-- ============================================================================
-- WebShield / Scam Checker — Database Security & RLS Policies (Neon Postgres)
-- File: database/security.sql
--
-- Purpose:
--   Hardens the `app` schema using least-privilege defaults and Postgres
--   Row-Level Security (RLS) policies on all 4 tables.
--
-- How your Next.js backend works with these policies:
--   Inside a database transaction for an authenticated request, set:
--     SELECT set_config('app.current_user_id',   '<user-uuid>',   true);
--     SELECT set_config('app.current_user_role', 'user' | 'admin', true);
--   For guest (unauthenticated) requests, leave both settings empty/unset.
--
-- Important Neon note:
--   Table owners bypass RLS by default unless FORCE ROW LEVEL SECURITY is set.
--   This script enables RLS without FORCE so your migration/owner role can
--   always administer the tables, while non-owner app roles are strictly gated.
--   If you want RLS enforced even on the app's own connection role, create a
--   dedicated non-owner role (without BYPASSRLS) for DATABASE_URL.
--
-- Run AFTER database/schema.sql.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Revoke public access & lock down default privileges on `app` schema
-- ----------------------------------------------------------------------------
REVOKE ALL ON SCHEMA app FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA app FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA app FROM PUBLIC;

ALTER DEFAULT PRIVILEGES IN SCHEMA app
  REVOKE ALL ON TABLES FROM PUBLIC;

ALTER DEFAULT PRIVILEGES IN SCHEMA app
  REVOKE ALL ON SEQUENCES FROM PUBLIC;

-- ----------------------------------------------------------------------------
-- 2. Enable Row-Level Security (RLS) on all 4 Scam Checker tables
-- ----------------------------------------------------------------------------
ALTER TABLE app.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.scan_reasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.scam_reports ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3. Policies for app.users
--   - Users can read & update only their own profile (admins can read all).
--   - Self-registration inserts can only create `role = 'user'` (never 'admin').
--   - Nobody except admins can delete user rows.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS users_select_own_or_admin ON app.users;
CREATE POLICY users_select_own_or_admin
  ON app.users
  FOR SELECT
  USING (
    id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    OR current_setting('app.current_user_role', true) = 'admin'
  );

DROP POLICY IF EXISTS users_insert_self_user_role ON app.users;
CREATE POLICY users_insert_self_user_role
  ON app.users
  FOR INSERT
  WITH CHECK (role = 'user');

DROP POLICY IF EXISTS users_update_own_or_admin ON app.users;
CREATE POLICY users_update_own_or_admin
  ON app.users
  FOR UPDATE
  USING (
    id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    OR current_setting('app.current_user_role', true) = 'admin'
  )
  WITH CHECK (
    (
      id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
      AND role = 'user'
    )
    OR current_setting('app.current_user_role', true) = 'admin'
  );

DROP POLICY IF EXISTS users_delete_admin_only ON app.users;
CREATE POLICY users_delete_admin_only
  ON app.users
  FOR DELETE
  USING (current_setting('app.current_user_role', true) = 'admin');

-- ----------------------------------------------------------------------------
-- 4. Policies for app.scans
--   - Public scans (is_public = TRUE) are readable by everyone.
--   - Private scans are readable only by their owner or an admin.
--   - Guests may insert scans with user_id IS NULL; logged-in users may
--     insert scans owned by themselves (or anonymous with NULL).
--   - Only the scan owner or an admin may delete a scan.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS scans_select_public_or_own ON app.scans;
CREATE POLICY scans_select_public_or_own
  ON app.scans
  FOR SELECT
  USING (
    is_public = TRUE
    OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    OR current_setting('app.current_user_role', true) = 'admin'
  );

DROP POLICY IF EXISTS scans_insert_guest_or_own ON app.scans;
CREATE POLICY scans_insert_guest_or_own
  ON app.scans
  FOR INSERT
  WITH CHECK (
    user_id IS NULL
    OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    OR current_setting('app.current_user_role', true) = 'admin'
  );

DROP POLICY IF EXISTS scans_delete_own_or_admin ON app.scans;
CREATE POLICY scans_delete_own_or_admin
  ON app.scans
  FOR DELETE
  USING (
    user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    OR current_setting('app.current_user_role', true) = 'admin'
  );

-- ----------------------------------------------------------------------------
-- 5. Policies for app.scan_reasons
--   - Visibility follows the parent scan in app.scans.
--   - Inserts are allowed only for a scan owned by the caller, guest scan, or admin.
--   - Deletes are allowed only for the parent scan's owner or an admin.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS scan_reasons_select_via_scan ON app.scan_reasons;
CREATE POLICY scan_reasons_select_via_scan
  ON app.scan_reasons
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM app.scans s
      WHERE s.id = scan_reasons.scan_id
        AND (
          s.is_public = TRUE
          OR s.user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
          OR current_setting('app.current_user_role', true) = 'admin'
        )
    )
  );

DROP POLICY IF EXISTS scan_reasons_insert_via_scan ON app.scan_reasons;
CREATE POLICY scan_reasons_insert_via_scan
  ON app.scan_reasons
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM app.scans s
      WHERE s.id = scan_reasons.scan_id
        AND (
          s.user_id IS NULL
          OR s.user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
          OR current_setting('app.current_user_role', true) = 'admin'
        )
    )
  );

DROP POLICY IF EXISTS scan_reasons_delete_via_scan ON app.scan_reasons;
CREATE POLICY scan_reasons_delete_via_scan
  ON app.scan_reasons
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM app.scans s
      WHERE s.id = scan_reasons.scan_id
        AND (
          s.user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
          OR current_setting('app.current_user_role', true) = 'admin'
        )
    )
  );

-- ----------------------------------------------------------------------------
-- 6. Policies for app.scam_reports
--   - Public can read ONLY approved reports.
--   - Reporters can also read their own pending/rejected submissions.
--   - Admins can read, approve/reject (UPDATE), and delete any report.
--   - New submissions must start with status = 'pending' and no reviewer set.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS scam_reports_select_approved_or_own ON app.scam_reports;
CREATE POLICY scam_reports_select_approved_or_own
  ON app.scam_reports
  FOR SELECT
  USING (
    status = 'approved'
    OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    OR current_setting('app.current_user_role', true) = 'admin'
  );

DROP POLICY IF EXISTS scam_reports_insert_pending_only ON app.scam_reports;
CREATE POLICY scam_reports_insert_pending_only
  ON app.scam_reports
  FOR INSERT
  WITH CHECK (
    status = 'pending'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
    AND (
      user_id IS NULL
      OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    )
  );

DROP POLICY IF EXISTS scam_reports_update_admin_only ON app.scam_reports;
CREATE POLICY scam_reports_update_admin_only
  ON app.scam_reports
  FOR UPDATE
  USING (current_setting('app.current_user_role', true) = 'admin')
  WITH CHECK (current_setting('app.current_user_role', true) = 'admin');

DROP POLICY IF EXISTS scam_reports_delete_admin_only ON app.scam_reports;
CREATE POLICY scam_reports_delete_admin_only
  ON app.scam_reports
  FOR DELETE
  USING (current_setting('app.current_user_role', true) = 'admin');

-- ----------------------------------------------------------------------------
-- 7. Optional least-privilege app role template (uncomment & adjust if allowed)
--    Do NOT hardcode any real password here — set it securely in Neon Console.
-- ----------------------------------------------------------------------------
-- CREATE ROLE webshield_app LOGIN PASSWORD '<SET-STRONG-SECRET-IN-NEON>' NOBYPASSRLS;
-- GRANT USAGE ON SCHEMA app TO webshield_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA app TO webshield_app;
-- ALTER DEFAULT PRIVILEGES IN SCHEMA app
--   GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO webshield_app;
