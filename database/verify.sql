-- ============================================================================
-- WebShield / Scam Checker — Read-Only Verification Checks (Neon Postgres)
-- File: database/verify.sql
--
-- Purpose:
--   Safely verifies that schema.sql, seed.sql, and security.sql were applied
--   correctly. Contains ONLY read-only SELECT queries (no edits or deletes).
--
-- Run in Neon SQL Editor AFTER running schema.sql, security.sql, and seed.sql.
-- ============================================================================

-- 1. Confirm the `app` schema exists
SELECT schema_name
FROM information_schema.schemata
WHERE schema_name = 'app';

-- 2. Confirm all 4 Scam Checker tables exist and check RLS status
SELECT
  schemaname,
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'app'
ORDER BY tablename;

-- 3. Inspect columns, data types, and nullability
SELECT
  table_name,
  column_name,
  data_type,
  character_maximum_length,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'app'
ORDER BY table_name, ordinal_position;

-- 4. Inspect primary keys, foreign keys, and check constraints
SELECT
  tc.table_name,
  tc.constraint_type,
  tc.constraint_name,
  pg_get_constraintdef(c.oid) AS definition
FROM information_schema.table_constraints tc
JOIN pg_namespace n
  ON n.nspname = tc.table_schema
JOIN pg_class cl
  ON cl.relname = tc.table_name
 AND cl.relnamespace = n.oid
JOIN pg_constraint c
  ON c.conname = tc.constraint_name
 AND c.conrelid = cl.oid
WHERE tc.table_schema = 'app'
ORDER BY tc.table_name, tc.constraint_type, tc.constraint_name;

-- 5. Inspect indexes on all `app` tables
SELECT
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'app'
ORDER BY tablename, indexname;

-- 6. Inspect Row-Level Security (RLS) policies
SELECT
  tablename,
  policyname,
  cmd AS command,
  qual AS using_rule,
  with_check
FROM pg_policies
WHERE schemaname = 'app'
ORDER BY tablename, policyname;

-- 7. Check sample row counts (after seed.sql: expected 3 users, 6 scans, 14 reasons, 4 reports)
SELECT 'app.users' AS table_name, COUNT(*) AS row_count FROM app.users
UNION ALL
SELECT 'app.scans', COUNT(*) FROM app.scans
UNION ALL
SELECT 'app.scan_reasons', COUNT(*) FROM app.scan_reasons
UNION ALL
SELECT 'app.scam_reports', COUNT(*) FROM app.scam_reports
ORDER BY table_name;

-- 8. Verify scan verdict breakdown (for analytics dashboard check)
SELECT
  verdict,
  COUNT(*) AS total_scans,
  ROUND(AVG(risk_score), 1) AS avg_risk_score
FROM app.scans
GROUP BY verdict
ORDER BY avg_risk_score;

-- 9. Verify foreign key join: scans + detection reasons count
SELECT
  s.domain,
  s.risk_score,
  s.verdict,
  s.is_public,
  COUNT(r.id) AS reason_count
FROM app.scans s
LEFT JOIN app.scan_reasons r
  ON r.scan_id = s.id
GROUP BY s.id, s.domain, s.risk_score, s.verdict, s.is_public
ORDER BY s.risk_score DESC;

-- 10. Verify community scam report moderation counts
SELECT
  status,
  COUNT(*) AS report_count
FROM app.scam_reports
GROUP BY status
ORDER BY status;

-- 11. Security sanity check (all counts MUST be 0)
SELECT
  (SELECT COUNT(*) FROM app.users WHERE password_hash !~ '^\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}$') AS invalid_password_hashes,
  (SELECT COUNT(*) FROM app.scans WHERE risk_score < 0 OR risk_score > 100) AS invalid_risk_scores,
  (SELECT COUNT(*) FROM app.scans WHERE normalized_url ~* '^https?://[^/?#]*@') AS unsafe_urls_with_credentials,
  (SELECT COUNT(*) FROM app.scam_reports WHERE status = 'pending' AND reviewed_at IS NOT NULL) AS inconsistent_pending_reports;
