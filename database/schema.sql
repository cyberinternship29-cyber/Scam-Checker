-- ============================================================================
-- WebShield / Scam Checker — Database Schema (Neon Postgres)
-- File: database/schema.sql
--
-- Purpose:
--   Creates the 4 core Scam Checker tables inside the dedicated `app` schema:
--     1. app.users         - Registered accounts (bcrypt hash only, never plaintext)
--     2. app.scans         - URL / domain scam check results & scores
--     3. app.scan_reasons  - Individual detection reasons & findings per scan
--     4. app.scam_reports  - Community-submitted scam reports with moderation
--
-- Safety Rules:
--   - Never store plaintext passwords, API keys, JWT secrets, or raw sensitive
--     inputs (such as OTPs, card numbers, credentials, or full message bodies).
--   - Always run queries with parameterized SQL from server-side code only.
--
-- Note for existing codebase:
--   lib/db.js currently queries unqualified `users`. After running this file,
--   update lib/db.js to query `app.users` (or set search_path = app, public).
--
-- DO NOT execute blindly on production. Review first, then run in Neon SQL Editor.
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS app;

-- ----------------------------------------------------------------------------
-- 1. app.users
-- Stores registered user accounts.
-- `password_hash` must be a 60-character bcrypt hash ($2a$, $2b$, or $2y$).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(254) NOT NULL,
  display_name VARCHAR(80),
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT users_email_format_chk
    CHECK (
      char_length(email) BETWEEN 5 AND 254
      AND email = lower(btrim(email))
      AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
    ),
  CONSTRAINT users_display_name_not_blank_chk
    CHECK (display_name IS NULL OR char_length(btrim(display_name)) BETWEEN 1 AND 80),
  CONSTRAINT users_password_hash_bcrypt_chk
    CHECK (
      char_length(password_hash) = 60
      AND password_hash ~ '^\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}$'
    ),
  CONSTRAINT users_role_chk
    CHECK (role IN ('user', 'admin'))
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_uidx
  ON app.users (lower(email));

CREATE INDEX IF NOT EXISTS users_role_idx
  ON app.users (role);

-- ----------------------------------------------------------------------------
-- 2. app.scans
-- Stores one row per URL / domain scam check.
-- `user_id` is nullable so guests can scan without logging in.
-- Only sanitized URL/domain metadata and scores are stored — never raw
-- sensitive message bodies, credentials, or URL user:pass@ authority parts.
-- Scoring matches lib/scoreScam.js (0 = safest, 100 = highest risk):
--   low:    0..30
--   medium: 31..65
--   high:   66..100
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app.scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES app.users(id) ON DELETE SET NULL,
  normalized_url VARCHAR(2048) NOT NULL,
  domain VARCHAR(253) NOT NULL,
  input_type VARCHAR(20) NOT NULL DEFAULT 'url',
  input_length INTEGER NOT NULL DEFAULT 0,
  risk_score INTEGER NOT NULL,
  verdict VARCHAR(10) NOT NULL,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT scans_normalized_url_safe_chk
    CHECK (
      normalized_url ~* '^https?://'
      AND normalized_url !~ '[[:space:]]'
      AND normalized_url !~* '^https?://[^/?#]*@'
    ),
  CONSTRAINT scans_domain_format_chk
    CHECK (
      char_length(domain) BETWEEN 1 AND 253
      AND domain = lower(btrim(domain))
      AND domain !~ '[[:space:]]'
      AND domain ~ '^[a-z0-9.-]+$'
    ),
  CONSTRAINT scans_input_type_chk
    CHECK (input_type IN ('url', 'domain', 'message')),
  CONSTRAINT scans_input_length_chk
    CHECK (input_length BETWEEN 0 AND 5000),
  CONSTRAINT scans_risk_score_range_chk
    CHECK (risk_score BETWEEN 0 AND 100),
  CONSTRAINT scans_verdict_chk
    CHECK (verdict IN ('low', 'medium', 'high')),
  CONSTRAINT scans_score_verdict_match_chk
    CHECK (
      (verdict = 'low' AND risk_score <= 30)
      OR (verdict = 'medium' AND risk_score BETWEEN 31 AND 65)
      OR (verdict = 'high' AND risk_score >= 66)
    )
);

CREATE INDEX IF NOT EXISTS scans_domain_idx
  ON app.scans (domain);

CREATE INDEX IF NOT EXISTS scans_verdict_created_idx
  ON app.scans (verdict, created_at DESC);

CREATE INDEX IF NOT EXISTS scans_user_created_idx
  ON app.scans (user_id, created_at DESC)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS scans_public_created_idx
  ON app.scans (created_at DESC)
  WHERE is_public = TRUE;

-- ----------------------------------------------------------------------------
-- 3. app.scan_reasons
-- Stores individual scam detection reasons / findings for each scan.
-- Keeping reasons in a separate table makes charts and filtering easy.
-- Deleting a scan automatically removes its reasons (ON DELETE CASCADE).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app.scan_reasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES app.scans(id) ON DELETE CASCADE,
  category VARCHAR(20) NOT NULL,
  severity VARCHAR(10) NOT NULL DEFAULT 'medium',
  reason_text VARCHAR(500) NOT NULL,
  points_added INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT scan_reasons_category_chk
    CHECK (category IN (
      'urgency',
      'credentials',
      'urls',
      'mismatch',
      'ssl',
      'headers',
      'blacklist',
      'community'
    )),
  CONSTRAINT scan_reasons_severity_chk
    CHECK (severity IN ('info', 'low', 'medium', 'high')),
  CONSTRAINT scan_reasons_text_not_blank_chk
    CHECK (char_length(btrim(reason_text)) BETWEEN 1 AND 500),
  CONSTRAINT scan_reasons_points_chk
    CHECK (points_added BETWEEN 0 AND 100)
);

CREATE INDEX IF NOT EXISTS scan_reasons_scan_id_idx
  ON app.scan_reasons (scan_id);

CREATE INDEX IF NOT EXISTS scan_reasons_category_severity_idx
  ON app.scan_reasons (category, severity);

-- ----------------------------------------------------------------------------
-- 4. app.scam_reports
-- Stores community-submitted scam reports with admin moderation workflow.
-- New reports always start as `pending` so fake reports cannot harm a site.
-- `summary` should contain a brief description only — never personal secrets.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app.scam_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES app.users(id) ON DELETE SET NULL,
  scan_id UUID REFERENCES app.scans(id) ON DELETE SET NULL,
  domain VARCHAR(253) NOT NULL,
  reported_url VARCHAR(2048),
  category VARCHAR(30) NOT NULL,
  summary VARCHAR(1000) NOT NULL,
  status VARCHAR(15) NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES app.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT scam_reports_domain_format_chk
    CHECK (
      char_length(domain) BETWEEN 1 AND 253
      AND domain = lower(btrim(domain))
      AND domain !~ '[[:space:]]'
      AND domain ~ '^[a-z0-9.-]+$'
    ),
  CONSTRAINT scam_reports_url_safe_chk
    CHECK (
      reported_url IS NULL
      OR (
        reported_url ~* '^https?://'
        AND reported_url !~ '[[:space:]]'
        AND reported_url !~* '^https?://[^/?#]*@'
      )
    ),
  CONSTRAINT scam_reports_category_chk
    CHECK (category IN (
      'phishing',
      'fake_shop',
      'crypto',
      'tech_support',
      'malware',
      'other'
    )),
  CONSTRAINT scam_reports_summary_length_chk
    CHECK (char_length(btrim(summary)) BETWEEN 10 AND 1000),
  CONSTRAINT scam_reports_status_chk
    CHECK (status IN ('pending', 'approved', 'rejected')),
  CONSTRAINT scam_reports_review_consistency_chk
    CHECK (
      (status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL)
      OR (status IN ('approved', 'rejected') AND reviewed_at IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS scam_reports_domain_status_idx
  ON app.scam_reports (domain, status);

CREATE INDEX IF NOT EXISTS scam_reports_status_created_idx
  ON app.scam_reports (status, created_at DESC);

CREATE INDEX IF NOT EXISTS scam_reports_category_idx
  ON app.scam_reports (category)
  WHERE status = 'approved';

CREATE INDEX IF NOT EXISTS scam_reports_user_idx
  ON app.scam_reports (user_id, created_at DESC)
  WHERE user_id IS NOT NULL;
