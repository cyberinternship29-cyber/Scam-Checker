-- ============================================================================
-- WebShield / Scam Checker — Safe Demo Seed Data (Neon Postgres)
-- File: database/seed.sql
--
-- Purpose:
--   Inserts FAKE, SAFE sample rows into `app` tables for local development,
--   chart testing, and diploma project demos.
--
-- Safety Rules:
--   - All domains use RFC 2606 reserved test TLDs (.example, .test, .invalid)
--     so no real brand is defamed and no link resolves to a real scam site.
--   - All password_hash values are NON-USABLE, fake bcrypt-format placeholders
--     (NOT generated from real passwords — these demo users cannot sign in).
--   - Safe to re-run: every INSERT uses fixed UUIDs + ON CONFLICT DO NOTHING.
--
-- Run AFTER database/schema.sql (and before verifying row counts).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Fake Demo Users (disabled placeholder hashes — NOT real passwords)
-- ----------------------------------------------------------------------------
INSERT INTO app.users (id, email, display_name, password_hash, role, created_at)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'asha.demo@webshield.example',
    'Asha Demo',
    '$2b$12$0000000000000000000000DemoOnlyDisabledHashNoLogin0001',
    'user',
    NOW() - INTERVAL '14 days'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'ravi.demo@webshield.example',
    'Ravi Demo',
    '$2b$12$0000000000000000000000DemoOnlyDisabledHashNoLogin0002',
    'user',
    NOW() - INTERVAL '10 days'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'moderator.demo@webshield.example',
    'Moderator Demo',
    '$2b$12$0000000000000000000000DemoOnlyDisabledHashNoLogin0003',
    'admin',
    NOW() - INTERVAL '20 days'
  )
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. Fake Demo Scans (covers low, medium, high verdicts + guest & private)
-- ----------------------------------------------------------------------------
INSERT INTO app.scans (
  id,
  user_id,
  normalized_url,
  domain,
  input_type,
  input_length,
  risk_score,
  verdict,
  is_public,
  created_at
)
VALUES
  -- Low risk (safe) — registered user
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'https://campus-library.example/',
    'campus-library.example',
    'domain',
    22,
    8,
    'low',
    TRUE,
    NOW() - INTERVAL '9 days'
  ),
  -- Low risk (safe) — guest scan (user_id IS NULL)
  (
    '22222222-2222-4222-8222-222222222202',
    NULL,
    'https://docs-portal.example/guides/security',
    'docs-portal.example',
    'url',
    43,
    18,
    'low',
    TRUE,
    NOW() - INTERVAL '7 days'
  ),
  -- Medium risk (warning) — registered user
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111102',
    'http://discount-gadgets.test/flash-sale',
    'discount-gadgets.test',
    'url',
    39,
    46,
    'medium',
    TRUE,
    NOW() - INTERVAL '5 days'
  ),
  -- Medium risk (warning) — private scan (is_public = FALSE)
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111101',
    'https://verify-billing-notice.test/account',
    'verify-billing-notice.test',
    'message',
    184,
    58,
    'medium',
    FALSE,
    NOW() - INTERVAL '4 days'
  ),
  -- High risk (scam/phishing) — registered user
  (
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111102',
    'http://login.paypa1-verify.invalid/urgent-reset',
    'login.paypa1-verify.invalid',
    'url',
    48,
    88,
    'high',
    TRUE,
    NOW() - INTERVAL '2 days'
  ),
  -- High risk (crypto/prize scam) — guest scan
  (
    '22222222-2222-4222-8222-222222222206',
    NULL,
    'https://xn--demo-prize-claim.invalid/bonus',
    'xn--demo-prize-claim.invalid',
    'url',
    42,
    79,
    'high',
    TRUE,
    NOW() - INTERVAL '1 day'
  )
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. Fake Demo Scan Reasons (linked to app.scans via scan_id FK)
-- ----------------------------------------------------------------------------
INSERT INTO app.scan_reasons (
  id,
  scan_id,
  category,
  severity,
  reason_text,
  points_added,
  created_at
)
VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    '22222222-2222-4222-8222-222222222201',
    'headers',
    'info',
    'Missing Permissions-Policy header (optional browser feature restriction).',
    8,
    NOW() - INTERVAL '9 days'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '22222222-2222-4222-8222-222222222202',
    'headers',
    'low',
    'Missing Content-Security-Policy (CSP) header.',
    10,
    NOW() - INTERVAL '7 days'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    '22222222-2222-4222-8222-222222222202',
    'headers',
    'low',
    'Missing Referrer-Policy header.',
    8,
    NOW() - INTERVAL '7 days'
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    '22222222-2222-4222-8222-222222222203',
    'ssl',
    'high',
    'Website uses unencrypted HTTP instead of HTTPS.',
    28,
    NOW() - INTERVAL '5 days'
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    '22222222-2222-4222-8222-222222222203',
    'headers',
    'medium',
    'Missing Strict-Transport-Security (HSTS) and X-Frame-Options headers.',
    18,
    NOW() - INTERVAL '5 days'
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    '22222222-2222-4222-8222-222222222204',
    'urgency',
    'medium',
    'Urgency cue: warns that an account will be suspended unless verified today.',
    20,
    NOW() - INTERVAL '4 days'
  ),
  (
    '33333333-3333-4333-8333-333333333307',
    '22222222-2222-4222-8222-222222222204',
    'credentials',
    'high',
    'Sensitive credential request: references OTP or verification code entry.',
    23,
    NOW() - INTERVAL '4 days'
  ),
  (
    '33333333-3333-4333-8333-333333333308',
    '22222222-2222-4222-8222-222222222204',
    'mismatch',
    'medium',
    'Sender/content mismatch: generic greeting paired with an account demand.',
    15,
    NOW() - INTERVAL '4 days'
  ),
  (
    '33333333-3333-4333-8333-333333333309',
    '22222222-2222-4222-8222-222222222205',
    'urls',
    'high',
    'Suspicious URL pattern: lookalike domain resembles a popular payment brand.',
    25,
    NOW() - INTERVAL '2 days'
  ),
  (
    '33333333-3333-4333-8333-333333333310',
    '22222222-2222-4222-8222-222222222205',
    'blacklist',
    'high',
    'Domain matched a demo phishing blacklist entry.',
    35,
    NOW() - INTERVAL '2 days'
  ),
  (
    '33333333-3333-4333-8333-333333333311',
    '22222222-2222-4222-8222-222222222205',
    'community',
    'high',
    'Approved community scam reports exist for this demo domain.',
    28,
    NOW() - INTERVAL '2 days'
  ),
  (
    '33333333-3333-4333-8333-333333333312',
    '22222222-2222-4222-8222-222222222206',
    'urls',
    'high',
    'Suspicious URL pattern: uses punycode (xn--) which can disguise lookalike characters.',
    24,
    NOW() - INTERVAL '1 day'
  ),
  (
    '33333333-3333-4333-8333-333333333313',
    '22222222-2222-4222-8222-222222222206',
    'credentials',
    'high',
    'High-risk payment cue: mentions bonus release requiring cryptocurrency transfer.',
    30,
    NOW() - INTERVAL '1 day'
  ),
  (
    '33333333-3333-4333-8333-333333333314',
    '22222222-2222-4222-8222-222222222206',
    'community',
    'high',
    'Multiple approved demo reports flag this domain as a prize scam.',
    25,
    NOW() - INTERVAL '1 day'
  )
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 4. Fake Demo Community Scam Reports (approved, pending, and rejected)
-- ----------------------------------------------------------------------------
INSERT INTO app.scam_reports (
  id,
  user_id,
  scan_id,
  domain,
  reported_url,
  category,
  summary,
  status,
  reviewed_by,
  reviewed_at,
  created_at
)
VALUES
  -- Approved report linked to scan #5
  (
    '44444444-4444-4444-8444-444444444401',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222205',
    'login.paypa1-verify.invalid',
    'http://login.paypa1-verify.invalid/urgent-reset',
    'phishing',
    'Demo report: lookalike payment login page pretending to reset a locked account.',
    'approved',
    '11111111-1111-4111-8111-111111111103',
    NOW() - INTERVAL '1 day 18 hours',
    NOW() - INTERVAL '2 days'
  ),
  -- Approved guest report linked to scan #6
  (
    '44444444-4444-4444-8444-444444444402',
    NULL,
    '22222222-2222-4222-8222-222222222206',
    'xn--demo-prize-claim.invalid',
    'https://xn--demo-prize-claim.invalid/bonus',
    'crypto',
    'Demo report: fake giveaway site asking visitors to transfer crypto fees to claim a prize.',
    'approved',
    '11111111-1111-4111-8111-111111111103',
    NOW() - INTERVAL '12 hours',
    NOW() - INTERVAL '1 day'
  ),
  -- Pending report awaiting admin moderation
  (
    '44444444-4444-4444-8444-444444444403',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222203',
    'discount-gadgets.test',
    'http://discount-gadgets.test/flash-sale',
    'fake_shop',
    'Demo report: unencrypted storefront with unrealistic discounts and no contact details.',
    'pending',
    NULL,
    NULL,
    NOW() - INTERVAL '6 hours'
  ),
  -- Rejected report (false positive example)
  (
    '44444444-4444-4444-8444-444444444404',
    NULL,
    NULL,
    'campus-library.example',
    'https://campus-library.example/',
    'other',
    'Demo report: submitted by mistake for a legitimate college library demo portal.',
    'rejected',
    '11111111-1111-4111-8111-111111111103',
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '3 days 4 hours'
  )
ON CONFLICT (id) DO NOTHING;
