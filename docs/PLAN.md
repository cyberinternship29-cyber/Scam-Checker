# WebShield — Project Plan (Diploma Project Guide)

**Project Name:** WebShield (Website Vulnerability & Scam Checker)  
**Team Level:** Diploma Students (with mentor guidance)  
**Status:** Planning Phase (no application code written yet)  
**Tech Stack:** Next.js 16 App Router (JavaScript), Tailwind CSS v4, API Route Handlers, Neon Postgres, ApexCharts, deployed on Vercel

---

## 1. What Are We Building?

**WebShield** is a web app that helps everyday internet users and website owners check whether a website looks safe, has security weaknesses, or shows signs of being a scam **before** they trust it or enter personal data.

### What the user enters (Input)
- A **full website URL** (for example: `https://example.com/login?ref=1`)
- Or a **plain domain name** (for example: `example.com` or `www.example.com`)

### What WebShield returns (Output)
1. **Safety Trust Score:** A number from **0 to 100**
2. **Clear Risk Status:**
   - **75 – 100:** `Safe` (Green)
   - **40 – 74:** `Warning` (Amber / Yellow)
   - **0 – 39:** `Vulnerable / High Risk` (Red)
3. **Detailed Findings List:**
   - SSL/TLS certificate status (valid, expired, expiring soon, issuer, expiry date)
   - Present and missing HTTP security headers (explained in simple English, plus how to fix)
   - Phishing and blacklist warnings (suspicious URL tricks, lookalike domains, known threat lists)
   - Approved community scam reports for that domain
4. **Visual Analytics Charts (ApexCharts):**
   - Trust score gauge / radial chart
   - Risk breakdown (Safe vs Warning vs High Risk)
   - Most common missing security headers across scans
   - Scans over time trend chart

### Important Scope Rule (Ethical & Legal Safety)
WebShield only performs **passive, read-only checks**: checking public DNS/IP safety, reading the public SSL/TLS certificate, reading HTTP response headers, checking URL patterns/threat lists, and reading community reports.  
We will **never** run aggressive hacking tests (like SQL injection attacks, port scanning, password guessing, or fuzzing) against other people's websites.

---

## 2. How Trust Scoring Works (Simple Rules)

Every website scan starts with a **base score of 100 points**, and points are subtracted for issues found. The final score always stays between **0 and 100**.

| Category | Max Penalty | Example Issues |
| :--- | :--- | :--- |
| **SSL/TLS & HTTPS** | up to `-40` | No HTTPS (`-40`), invalid/untrusted certificate (`-35`), expired certificate (`-35`), expires within 14 days (`-10`) |
| **Security Headers** | up to `-25` | Missing `Content-Security-Policy` (`-6`), missing `Strict-Transport-Security` (`-5`), missing `X-Frame-Options` (`-4`), missing `X-Content-Type-Options` (`-4`), missing `Referrer-Policy` (`-3`), missing `Permissions-Policy` (`-3`) |
| **Phishing & Blacklist** | up to `-60` | Known blacklist match (see hard cap below), raw IP as host (`-25`), deceptive `@` symbol (`-20`), punycode/homograph warning (`-15`), lookalike brand typosquatting (`-20`), suspicious keywords or many subdomains (`-5` to `-15`) |
| **Community Scam Reports** | up to `-30` | Approved scam reports for the same normalized domain (scaled by number of verified reports so one fake report cannot destroy a good site) |

**Hard Cap Rule (Mentor Tip):**  
If a domain matches a **confirmed phishing or malware blacklist**, cap its score at **25** automatically (`Vulnerable / High Risk`). Why? Because scammers often use free valid HTTPS certificates — a padlock icon alone does not make a scam site safe!

**Unreachable Website Rule:**  
If a website refuses to respond or times out, still return a clear result labeled as **"Unreachable / Could Not Fully Scan"** with the phishing/blacklist and community report checks completed, rather than crashing or pretending the site is safe.

---

## 3. Users (Who Uses WebShield?)

| User Role | Who They Are | What They Can Do | Needs Login? |
| :--- | :--- | :--- | :--- |
| **Guest / Everyday User** | Students, shoppers, parents checking a link | Scan any URL or domain, view full report & score, browse public community scam warnings, view public analytics dashboard, submit a scam report (pending review) | No |
| **Registered User / Website Owner** | Developers, small business owners, repeat users | Everything a Guest can do, **plus** view their own private/saved scan history, delete their own scans, re-scan domains easily, and track the status of reports they submitted | Yes (email + password) |
| **Admin / Moderator** | Project team / site maintainer | Everything above, **plus** review community scam reports (`approve` / `reject`), manage local blacklist entries, and remove spam | Yes (admin role) |

*Why include login when scanning works without it?*  
Visitors should get value immediately on the home page (no forced sign-up barrier). Login is powered by `bcryptjs` (password hashing) and `jose` (signed HTTP-only session cookies) — both are already installed in this project!

---

## 4. Screens (Next.js App Router Pages)

| Route Path | Screen Name | Purpose | Main UI Components |
| :--- | :--- | :--- | :--- |
| `/` | **Home & Quick Scanner** | First impression + instant scan | Hero section, dual URL/domain input bar, "Scan Website" button, trust score explainer strip, recent flagged domains preview |
| `/scan/[id]` | **Scan Result Report** | Shows the complete result of one scan | Trust score radial gauge (ApexCharts), risk status badge (`Safe` / `Warning` / `Vulnerable / High Risk`), normalized URL summary, SSL/TLS card, security headers checklist table, phishing & blacklist findings, community reports for this domain, "Report as Scam" button, "Re-scan" button |
| `/report` | **Report a Scam** | Lets users submit a suspicious website | URL/domain input (auto-normalized), scam category dropdown (Phishing, Fake Shop, Crypto/Investment, Fake Tech Support, Malware, Other), description text area, optional evidence URL, submit feedback message |
| `/history` | **Scan History** | Browse past scans and re-open reports | Search by domain, filter by risk status (`All` / `Safe` / `Warning` / `Vulnerable / High Risk`), paginated table with score, status badge, scan date, and "View Report" link (shows user's own scans when logged in, or recent public/anonymized scans) |
| `/dashboard` | **Interactive Analytics Dashboard** | Visual summary of WebShield scan data | Summary KPI cards (Total Scans, Safe %, Warning %, High Risk %, Approved Scam Reports), 4 ApexCharts charts (Risk Distribution Donut, Daily Scans Area/Line Chart, Most Missing Security Headers Bar Chart, Top Scam Categories Bar Chart), time range filter (7d / 30d / All) |
| `/scams` | **Community Scam Feed** | Public list of approved scam domains | Search & category filter cards showing domain, category, approved report count, summary, and quick link to view latest scan |
| `/login` | **Sign In** | Log in for Registered Users & Admins | Email & password form with clear validation errors |
| `/register` | **Create Account** | Sign up as a Registered User | Name, email, password form (creates `user` role only — never `admin`!) |
| `/admin` | **Moderation Panel** | Admin-only review queue | Tabs for Pending Scam Reports (`Approve` / `Reject` buttons with moderator note) and Local Blacklist Manager (add/remove known bad domains) |

*Note on charts:* ApexCharts uses browser APIs (`window`), so every chart will live inside a Client Component (`"use client"`) and load cleanly with dynamic import (`ssr: false`) to avoid server-side rendering errors.

---

## 5. API Routes (Next.js Route Handlers)

All backend logic lives under `app/api/` as Next.js Route Handlers. Every route validates input and returns clean JSON with proper HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `429`, `500`).

### Scanning & History
| Method & Path | Purpose | Who Can Call | Request Body / Query | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `POST /api/scan` | Normalize input, run all security checks, calculate score, save to Postgres | Public (rate-limited) | `{ "input": "example.com" }` | `201`: full scan record (`id`, `normalizedUrl`, `domain`, `trustScore`, `riskStatus`, `checks`, `findings`, `createdAt`) |
| `GET /api/scans` | List scan history with search, status filter, and pagination | Public (public summary) / User (own scans if `mine=true`) | `?search=&status=&page=1&limit=10&mine=false` | `200`: `{ items: [...], total, page, limit }` |
| `GET /api/scans/[id]` | Get one complete scan report with its checks and findings | Public (or owner for private scans) | Path param `id` (UUID) | `200`: complete scan object + related approved reports count |
| `DELETE /api/scans/[id]` | Delete a scan from the user's own history | Owner or Admin | Path param `id` | `200`: `{ deleted: true }` |

### Community Scam Reporting
| Method & Path | Purpose | Who Can Call | Request Body / Query | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `GET /api/reports` | Fetch **approved** community scam reports (supports domain/category filter) | Public | `?domain=&category=&page=1` | `200`: `{ items: [...], total }` |
| `POST /api/reports` | Submit a new community scam report (always saved with status `pending`) | Public (rate-limited) or Logged-in User | `{ "input", "category", "description", "evidenceUrl?" }` | `201`: `{ id, domain, status: "pending", message }` |
| `GET /api/reports/mine` | View status (`pending` / `approved` / `rejected`) of the logged-in user's reports | Logged-in User | None | `200`: `{ items: [...] }` |

### Analytics Dashboard
| Method & Path | Purpose | Who Can Call | Request Body / Query | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `GET /api/analytics` | Return aggregated counts and time-series data for ApexCharts | Public | `?range=7d\|30d\|all` | `200`: `{ kpis, riskDistribution, scansOverTime, missingHeaders, scamCategories }` |

### Authentication
| Method & Path | Purpose | Who Can Call | Request Body / Query | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `POST /api/auth/register` | Create a new regular user account (hashes password with `bcryptjs`) | Public | `{ "name", "email", "password" }` | `201`: sets HTTP-only cookie, returns safe user info (no password hash!) |
| `POST /api/auth/login` | Verify credentials and create signed JWT cookie (`jose`) | Public (rate-limited) | `{ "email", "password" }` | `200`: sets HTTP-only cookie, returns safe user info |
| `POST /api/auth/logout` | Clear the session cookie | Public | None | `200`: `{ ok: true }` |
| `GET /api/auth/me` | Return the currently logged-in user (or `null`) | Public | None | `200`: `{ user }` |

### Admin / Moderation
| Method & Path | Purpose | Who Can Call | Request Body / Query | Response Summary |
| :--- | :--- | :--- | :--- | :--- |
| `GET /api/admin/reports` | List reports filtered by `pending`, `approved`, or `rejected` | Admin only | `?status=pending` | `200`: `{ items: [...] }` |
| `PATCH /api/admin/reports/[id]` | Approve or reject a scam report (and optionally add its domain to the blacklist) | Admin only | `{ "status": "approved" \| "rejected", "moderatorNote?", "addToBlacklist?" }` | `200`: updated report |
| `GET /api/admin/blacklist` | List custom blacklist domains | Admin only | `?search=` | `200`: `{ items: [...] }` |
| `POST /api/admin/blacklist` | Add a known phishing/scam domain to the local blacklist | Admin only | `{ "domain", "threatType", "source", "reason" }` | `201`: created blacklist entry |
| `DELETE /api/admin/blacklist/[id]` | Remove a domain from the local blacklist | Admin only | Path param `id` | `200`: `{ deleted: true }` |

---

## 6. Database Tables (Neon Postgres)

We use **Neon Postgres** with `@neondatabase/serverless` (SQL queries run **only** on the server using **parameterized queries** to stop SQL injection).

### Entity Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ SCANS : "creates (optional)"
    USERS ||--o{ SCAM_REPORTS : "submits (optional)"
    USERS ||--o{ SCAM_REPORTS : "reviews (admin)"
    SCANS ||--o{ SCAN_FINDINGS : "contains"
    BLACKLIST_DOMAINS ||--o{ SCANS : "checked against by domain"

    USERS {
        uuid id PK
        varchar name
        varchar email UK
        text password_hash
        varchar role
        timestamp created_at
    }

    SCANS {
        uuid id PK
        uuid user_id FK
        text original_input
        text normalized_url
        varchar domain
        int trust_score
        varchar risk_status
        boolean is_reachable
        int response_time_ms
        int final_http_status
        jsonb ssl_summary
        jsonb headers_summary
        jsonb phishing_summary
        int community_report_count
        boolean is_public
        timestamp created_at
    }

    SCAN_FINDINGS {
        uuid id PK
        uuid scan_id FK
        varchar category
        varchar severity
        varchar title
        text description
        text recommendation
        int score_impact
    }

    SCAM_REPORTS {
        uuid id PK
        uuid user_id FK
        varchar domain
        text reported_url
        varchar category
        text description
        text evidence_url
        varchar status
        uuid reviewed_by FK
        text moderator_note
        timestamp created_at
        timestamp reviewed_at
    }

    BLACKLIST_DOMAINS {
        uuid id PK
        varchar domain UK
        varchar threat_type
        varchar source
        text reason
        boolean is_active
        timestamp created_at
    }

    RATE_LIMITS {
        varchar key PK
        int hit_count
        timestamp window_start
    }
```

### Simple Explanation of Each Table

1. **`users`**
   - Stores registered accounts.
   - `role` is `'user'` or `'admin'` (default is always `'user'`).
   - `password_hash` stores a salted `bcryptjs` hash — never plain text passwords.
   - Index: unique index on lowercase `email`.

2. **`scans`**
   - Stores one row for every website scan.
   - `user_id` is nullable so Guests can scan without logging in.
   - `ssl_summary`, `headers_summary`, and `phishing_summary` use `JSONB` so we can neatly store structured check details (certificate issuer, expiry date, each header's status, triggered phishing rules) without creating 30 extra columns.
   - Indexes: `(domain)`, `(risk_status)`, `(created_at DESC)`, `(user_id, created_at DESC)`.

3. **`scan_findings`**
   - Stores individual problems or warnings found during a scan (for example: *"Missing Strict-Transport-Security header"*).
   - Keeping findings in their own table makes the analytics dashboard super easy (e.g., `GROUP BY title` to chart the most common missing security headers!).
   - Foreign key `scan_id` uses `ON DELETE CASCADE` so deleting a scan removes its findings too.
   - Index: `(scan_id)`, `(category, title)`.

4. **`scam_reports`**
   - Stores community scam reports submitted by users.
   - `status` starts as `'pending'`, and only `'approved'` reports show publicly and affect trust scores.
   - `evidence_url` is optional and validated to accept only `http://` or `https://`.
   - Indexes: `(domain, status)`, `(status, created_at DESC)`, `(category)`.

5. **`blacklist_domains`**
   - Stores known phishing, malware, and scam domains (seeded with safe demo/test domains like fictional test sites and maintained by admins or synced from public feeds).
   - Using our own Postgres table makes checks fast and avoids hitting external API limits on every scan.
   - Index: unique index on lowercase `domain`.

6. **`rate_limits`**
   - Tracks recent request counts per hashed IP/action window (e.g., max 15 scans per minute per IP) so rate limiting works reliably even across Vercel serverless function instances. (In-memory counters reset on serverless cold starts!)

*Note about schema migrations:* We will store our SQL schema in `database/schema.sql` and safe demo test data in `sample_data/` (plus a small seed script for Neon Postgres) when we start coding.

---

## 7. Data Flow (Mermaid Flowchart)

This flowchart shows what happens from the moment a user types a website URL or domain to the moment they see their trust score and charts.

```mermaid
flowchart TD
    A["User enters URL or domain (e.g. example.com or https://example.com)"] --> B["POST /api/scan"]
    B --> C["Rate limit check (rate_limits table)"]
    C -->|"Too many requests"| C1["Return 429 Too Many Requests"]
    C -->|"Allowed"| D["Dual URL / Domain Normalizer"]

    D -->|"Invalid format or blocked scheme"| D1["Return 400 with friendly error"]
    D -->|"Valid URL + clean domain"| E["SSRF Safety Check (DNS lookup & block private/local IPs)"]

    E -->|"Private / internal IP blocked"| E1["Return 400 Unsafe target address"]
    E -->|"Public IP safe to scan"| F["Run Checks in Parallel (with short timeout)"]

    F --> G["SSL/TLS Scanner (cert validity, expiry, issuer)"]
    F --> H["Security Header Scanner (CSP, HSTS, X-Frame, etc.)"]
    F --> I["Phishing & Blacklist Checker (heuristics + local DB + optional external API)"]
    F --> J["Community Reports Lookup (approved reports for domain)"]

    G --> K["Trust Score Calculator (0-100 + hard cap rule)"]
    H --> K
    I --> K
    J --> K

    K --> L["Assign Risk Status (Safe / Warning / Vulnerable / High Risk)"]
    L --> M["Save to Neon Postgres (scans + scan_findings)"]
    M --> N["Return JSON Scan Report"]
    N --> O["Scan Result Page /scan/[id] (Gauge, Checklist, Findings)"]
    M --> P["Analytics API GET /api/analytics"]
    P --> Q["Dashboard /dashboard (ApexCharts Visuals)"]
```

---

## 8. Security Risks & How We Protect WebShield

Because WebShield accepts URLs from strangers and connects to other servers on their behalf, **security is extra important**! Here are the main risks and our defenses in simple English.

| # | Security Risk | What It Means (Simple English) | How WebShield Prevents It |
| :--- | :--- | :--- | :--- |
| 1 | **SSRF (Server-Side Request Forgery)** | An attacker enters `http://localhost:3000`, `http://127.0.0.1`, or `http://169.254.169.254` to trick our server into reading private internal services or cloud secrets. | Before fetching anything, resolve the domain via DNS and **block** loopback (`127.0.0.0/8`, `::1`), private LAN (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local/cloud metadata (`169.254.169.254`), and `.localhost`/`.local` hostnames. Also re-check **every redirect hop**! |
| 2 | **Dangerous URL Schemes** | Someone enters `javascript:alert(1)`, `file:///etc/passwd`, or `ftp://...` instead of a website link. | Normalizer only allows `http:` and `https:` protocols. Reject everything else with a clear error message. |
| 3 | **XSS (Cross-Site Scripting)** | A scammer puts `<script>` tags inside a scam report description, URL, or fetched page header to steal cookies or hijack visitors' browsers. | React escapes output by default. Never use `dangerouslySetInnerHTML`, never render raw HTML from scanned websites, sanitize/truncate header values, and validate `evidence_url` before turning it into a clickable `<a href>` link. |
| 4 | **Slow Sites / Redirect Loops (DoS)** | Someone submits a URL that hangs forever, redirects 50 times, or returns a 500 MB file to crash or bill our Vercel server. | Set strict timeouts (e.g., 5–8 seconds per check), allow max 3–5 redirects, use `HEAD` or stream-stop reading after the headers/first few KB (do not download huge bodies), and never parse big files. |
| 5 | **SQL Injection** | Attacker types SQL code into search boxes, report forms, or URL fields to read or wipe our database. | Always use parameterized SQL queries through `@neondatabase/serverless` tagged templates — never build SQL strings with `+` concatenation or unescaped input. |
| 6 | **Fake / Abusive Scam Reports (Defamation & Spam)** | A rival business spams 100 fake scam reports to ruin an innocent website's score. | New reports default to `pending` and do **not** show publicly or lower the score until an Admin approves them. Add rate limiting, text length limits, and optional duplicate checks. |
| 7 | **Broken Authentication / Admin Takeover** | Weak passwords, exposed JWT secrets, or letting someone pass `role: "admin"` during sign-up. | Hash passwords with `bcryptjs`, sign cookies with `jose` using a strong `JWT_SECRET` env var, set `HttpOnly`, `SameSite=Lax`, `Secure` (in prod) flags, hardcode `'user'` on `/api/auth/register`, and verify admin role on the server in every `/api/admin/*` route. |
| 8 | **Leaking Secrets** | Accidentally pushing `.env.local`, `DATABASE_URL`, `JWT_SECRET`, or threat API keys to GitHub or client-side code. | Keep `.env*` in `.gitignore`, never prefix private secrets with `NEXT_PUBLIC_`, and keep all database/API calls strictly inside server-side routes and helpers. |
| 9 | **Accidental Click-Through to Dangerous Sites** | A user sees a scam domain in our feed and accidentally clicks a live link to it. | Display flagged/scam URLs as **defanged text** (for example: `hxxps://bad-site[.]com`) or plain non-clickable text with a clear warning banner instead of auto-linking to live scam websites! |
| 10 | **Rate Limit / Abuse of Scan Endpoint** | Bots spam `/api/scan` thousands of times to spike Neon/Vercel usage or use WebShield to bother another site. | Apply DB-backed rate limiting (hash the client IP before storing for privacy) and short-term caching/deduplication (e.g., if the same domain was scanned in the last 60 seconds, optionally offer cached result unless user clicks Force Re-scan). |

---

## 9. Detailed Plan for Each Feature

Below is the step-by-step plan for all **6 core features**, written so each team member can pick up a feature, build it cleanly, and test it.

### Feature 1: Dual URL / Domain Input Normalizer
- **Goal:** Accept messy real-world inputs from users and turn them into one clean, standard format before scanning or searching.
- **Examples:**
  - `example.com` → URL: `https://example.com/`, Domain: `example.com`
  - `  HTTPS://WWW.Example.COM/login?a=1#top  ` → URL: `https://www.example.com/login?a=1`, Domain: `example.com` (keep hostname for fetching, store normalized base domain for grouping reports/blacklist)
  - `http://sub.example.com/pay` → URL: `http://sub.example.com/pay`, Domain: `sub.example.com`
  - `not a url` or `ftp://example.com` or `javascript:alert(1)` → Clear validation error
- **Steps:**
  1. Trim whitespace and reject empty or overly long input (e.g., > 2,048 chars).
  2. Reject dangerous schemes (`javascript:`, `data:`, `file:`, `ftp:`, etc.).
  3. If input does not start with `http://` or `https://`, prepend `https://` automatically.
  4. Parse using JavaScript's built-in `URL` constructor inside a `try/catch`.
  5. Lowercase the hostname, remove trailing dot (`.`), remove URL hash fragment (`#...`), and keep punycode (`xn--...`) visible so we can flag homograph tricks.
  6. Compute a clean `domain` (strip leading `www.` for consistent blacklist and community report matching) and also validate it has a real hostname format (no spaces, valid characters, valid TLD or IPv4 check).
  7. Return `{ ok: true, originalInput, normalizedUrl, fetchHost, domain, protocol }` or `{ ok: false, error }`.
- **Edge cases to handle:** IPv4 addresses, uppercase protocols, paths with spaces, ports (reject weird internal ports if desired, or allow only `80` and `443`), IDN/unicode domains, trailing slashes.
- **Unit testing (`vitest`):** Easy pure function — write tests covering plain domains, full URLs, `www.` stripping, uppercase inputs, invalid strings, and dangerous schemes.
- **Done when:** Both `example.com` and `https://example.com/page` normalize cleanly, invalid/unsafe inputs show a friendly error message, and all unit tests pass.

---

### Feature 2: SSL/TLS & Security Header Vulnerability Scanner
- **Goal:** Safely inspect a target website's HTTPS certificate and HTTP response headers to spot real security weaknesses.
- **Steps:**
  1. Run the **SSRF Safety Check** first (DNS lookup + reject private/local/metadata IPs).
  2. **SSL/TLS check (Node.js `tls` module):**
     - Connect to port `443` with a 5-second timeout and `servername` (SNI).
     - Read certificate details: `authorized` (trusted CA?), `valid_from`, `valid_to`, `issuer`, `subject`, days remaining until expiry, and TLS protocol version (e.g., TLSv1.3 vs TLSv1.2 vs older).
     - Never crash on self-signed or expired certs — catch the error and record it as a **High/Critical finding**!
     - If HTTPS isn't available, check if plain HTTP (`port 80`) responds and note *"No HTTPS encryption"*.
  3. **HTTP Security Header check (`fetch` with manual redirect handling):**
     - Follow up to 5 redirects manually, running the SSRF check on every new redirect URL!
     - Check whether HTTP automatically redirects to HTTPS (`http://` → `https://`).
     - Inspect these **6 core security headers** (each explained in plain English):
       1. `Content-Security-Policy` (CSP) — stops malicious scripts from running
       2. `Strict-Transport-Security` (HSTS) — forces browsers to always use HTTPS
       3. `X-Frame-Options` (or CSP `frame-ancestors`) — stops clickjacking attacks
       4. `X-Content-Type-Options` (`nosniff`) — stops browser MIME-type confusion
       5. `Referrer-Policy` — protects user privacy when clicking outbound links
       6. `Permissions-Policy` — restricts camera, mic, and location access
     - Also note minor information-leak headers (like overly detailed `Server` or `X-Powered-By` version banners) as `info`/`low` tips.
     - Cancel/abort the response body right after reading headers so we never waste memory downloading large pages.
  4. Turn every issue into a structured finding object (`category`, `severity`, `title`, `description`, `recommendation`, `scoreImpact`).
- **Edge cases to handle:** Sites blocking automated bots (`403` / `405` on `HEAD` — fall back to a header-only `GET`), slow servers (timeout cleanly), expired certs, redirect loops (`http` ↔ `https`).
- **Done when:** Scanning a well-secured site shows green headers and a valid cert, scanning a weak/HTTP-only test site shows clear findings and fix instructions, and private IPs are blocked.

---

### Feature 3: Phishing & Blacklist Checker
- **Goal:** Detect scam signs and known malicious domains — even if the scammer has a valid HTTPS padlock!
- **Three layers of checking:**
  1. **Local Blacklist Database (`blacklist_domains` table):**
     - Check exact match on `domain` and parent domain (e.g., if `bad.com` is blacklisted, flag `login.bad.com` too).
     - Seed with clearly labeled demo/test domains plus any admin-added domains.
  2. **Smart Phishing Heuristics (zero external cost, always works!):**
     - **Raw IP host:** e.g., `http://185.220.x.x/login`
     - **Deceptive `@` symbol** in URL (hides the real destination)
     - **Punycode / IDN (`xn--`)** lookalike domain warning
     - **Excessive subdomains:** e.g., `paypal.com.verify.account.evil.xyz`
     - **Suspicious keywords in hostname/path:** `login`, `verify`, `secure`, `update`, `wallet`, `kyc`, `refund`, `prize`, `urgent`, `suspended`, `bank` (higher weight when combined with brand names or unusual TLDs)
     - **Brand typosquatting check:** compare domain name against a small curated list of popular targeted brands (e.g., PayPal, Google, Microsoft, Amazon, major banks) using simple edit distance / character-swap checks (`paypa1`, `g00gle`, `amaz0n`)
     - **Suspicious URL shorteners or very long URLs**
     - **High-risk cheap TLDs** (low warning only, never standalone proof of a scam!)
  3. **Optional External Threat API Integration (stretch goal):**
     - Keep a clean adapter function (e.g., `checkExternalThreatFeeds(url)`) so you can plug in **Google Safe Browsing API** or **URLhaus** via environment variables later if you get a free API key.
     - If no API key is set, the app gracefully uses layers 1 & 2 and notes *"External feed: not configured"* — never breaks the demo!
- **Important rule:** Single weak heuristics (like having the word `login` on a legitimate bank site) should only add a small `info`/`low` note, never mark a safe site as `Vulnerable / High Risk` by itself!
- **Done when:** Confirmed blacklist matches cap the score at `25`, typosquatting/deceptive URLs trigger clear warnings, and legitimate domains containing normal words like `login` are not unfairly wrecked.

---

### Feature 4: Community Scam Reporting
- **Goal:** Let everyday users warn others about scam websites they encountered, with moderation so the data stays trustworthy.
- **Steps:**
  1. Build `/report` form with URL/domain input (reuses Feature 1 normalizer!), scam category dropdown, description (`20–1000` chars), and optional evidence link (`https://...` only).
  2. `POST /api/reports` validates fields, checks rate limits, saves to `scam_reports` with `status = 'pending'`, and shows a thank-you confirmation (*"Submitted for review"*).
  3. Build `/scams` public feed showing **only approved** scam reports, grouped or searchable by domain and category. Display domains in **defanged** non-clickable form so nobody accidentally visits a scam site.
  4. Build `/admin` moderation tab so an admin can inspect pending reports and click **Approve** or **Reject** (with an optional moderator note and checkbox to also add the domain to `blacklist_domains`).
  5. When scanning any domain, count **approved** scam reports from `scam_reports` and include them in the Trust Score & Scan Report page.
  6. For logged-in users, show a simple "My Submitted Reports" status list (`pending` / `approved` / `rejected`).
- **Done when:** Anyone can submit a report, pending reports stay hidden until approved, approving a report immediately updates `/scams` and lowers that domain's future scan score, and rejecting keeps it out of public view.

---

### Feature 5: Scan History
- **Goal:** Save every scan so users can revisit past reports, track whether a website improved, and filter quickly.
- **Steps:**
  1. Save scan metadata in `scans` and findings in `scan_findings` at the end of `POST /api/scan`.
  2. Build `/history` page with:
     - Search box (by domain name, parameterized `ILIKE` query)
     - Risk status filter pills (`All`, `Safe`, `Warning`, `Vulnerable / High Risk`)
     - Toggle for logged-in users (`My Scans` vs `All Public Scans`)
     - Clean responsive table showing domain, trust score bar, status badge, date/time, and actions (`View Report`, `Re-scan`, and `Delete` for owned scans)
     - Pagination controls (`10` rows per page)
  3. Build `/scan/[id]` dynamic page displaying the full saved snapshot of that scan, including a subtle note showing *when* it was scanned plus a **"Re-scan Now"** button to run a fresh check.
- **Done when:** Every scan persists in Neon Postgres, survives page refreshes, supports search/filtering/pagination, and allows users to view full historical reports and delete their own scans.

---

### Feature 6: Interactive Analytics Dashboard (ApexCharts)
- **Goal:** Give users, teachers, and reviewers an interactive visual overview of scanned websites and threat trends.
- **API:** `GET /api/analytics?range=7d|30d|all` aggregates real data from Neon Postgres (`scans`, `scan_findings`, `scam_reports`).
- **Charts (built with `apexcharts` + `react-apexcharts` inside client components):**
  1. **KPI Summary Cards (top row):** Total Scans, Safe Websites (%), Warning (%), High Risk (%), Approved Scam Reports
  2. **Risk Status Distribution (Donut Chart):** Green (`Safe`), Amber (`Warning`), Red (`Vulnerable / High Risk`) — clicking a slice can optionally link to `/history?status=...`!
  3. **Scans Over Time (Area / Line Chart):** Daily scan volume and average trust score trend over the selected date range
  4. **Most Common Missing Security Headers (Horizontal Bar Chart):** Top 6 missing headers across all scans (pulled from `scan_findings`)
  5. **Community Scam Categories (Bar Chart):** Approved reports grouped by category (Phishing, Fake Shop, Crypto, Tech Support, etc.)
  6. **Scan Detail Radial Gauge (on `/scan/[id]`):** Semicircular/radial 0–100 Trust Score meter colored dynamically by risk status
- **Polish:** Add empty-state UI if there are no scans yet, smooth loading skeletons, responsive grid layout (mobile → desktop), and a time range switcher (`7 Days`, `30 Days`, `All Time`).
- **Done when:** All charts render cleanly in the browser without SSR hydration errors, update live when time filters change, and match real Neon Postgres counts.

---

## 10. Suggested Folder Structure

Keep the codebase clean and easy for every team member to navigate:

```text
app/                              # Pages and API routes
  page.js                         # Home & Quick Scanner
  layout.js                       # Root layout, Navbar & Footer
  globals.css                     # Tailwind CSS v4 styles
  tool/page.js                    # Website Scanner Tool page
  scan/[id]/page.js               # Scan Result Report page
  report/page.js                  # Community Scam Report form
  history/page.js                 # Scan History page
  dashboard/page.js               # Interactive Analytics Dashboard
  scams/page.js                   # Approved Community Scam Feed
  login/page.js                   # Sign In page
  register/page.js                # Create Account page
  admin/page.js                   # Admin Moderation Panel
  api/                            # Next.js API route handlers
    scan/route.js                 # POST run scan
    scans/route.js                # GET list history
    scans/[id]/route.js           # GET one scan / DELETE own scan
    reports/route.js              # GET approved / POST new report
    reports/mine/route.js         # GET logged-in user's reports
    analytics/route.js            # GET aggregated chart data
    auth/register/route.js        # POST create account
    auth/login/route.js           # POST sign in
    auth/logout/route.js          # POST sign out
    auth/me/route.js              # GET current user
    admin/reports/route.js        # GET moderation queue
    admin/reports/[id]/route.js   # PATCH approve/reject
    admin/blacklist/route.js      # GET/POST blacklist domains
    admin/blacklist/[id]/route.js # DELETE blacklist entry

components/                       # Reusable UI
  Navbar.js
  ScanForm.js
  StatusBadge.js
  DefangedUrl.js                  # Displays risky URLs safely as text
  charts/                         # Client-only ApexCharts wrappers
    TrustScoreGauge.js
    RiskDonutChart.js
    ScansTrendChart.js
    MissingHeadersChart.js
    ScamCategoriesChart.js

lib/                              # Security logic & server helpers
  db/
    index.js                      # Neon Postgres client (@neondatabase/serverless)
    seed.js                       # Safe demo seed script
  auth/
    session.js                    # jose JWT sign/verify & cookie helpers
    password.js                   # bcryptjs hash/verify helpers
  scanner/
    normalize.js                  # Dual URL/domain normalizer
    ssrfGuard.js                  # DNS lookup & private IP blocker
    sslCheck.js                   # SSL/TLS certificate checker
    headersCheck.js               # HTTP security headers checker
    phishingCheck.js              # Local blacklist + heuristics (+ optional API)
    scoreCalculator.js            # 0-100 score + hard cap logic
    runScan.js                    # Coordinates all checks safely
  rateLimit.js                    # DB-backed rate limiter helper
  validation.js                   # Input validation helpers

database/                         # Table definitions
  schema.sql                      # Neon Postgres schema & indexes

tests/                            # Test files (Vitest)

docs/                             # Plan and report
  PLAN.md                         # This project plan

sample_data/                      # Safe test data for demos & testing
```

---

## 11. Environment Variables (Names Only — Never Commit Values)

Put these in `.env.local` for local development and in **Vercel Project Settings → Environment Variables** for deployment:

| Variable Name | Required? | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes | Neon Postgres connection string |
| `JWT_SECRET` | Yes | Strong random secret used by `jose` to sign login cookies |
| `IP_HASH_SECRET` | Yes | Random salt used to hash visitor IPs before storing in `rate_limits` |
| `GOOGLE_SAFE_BROWSING_API_KEY` | Optional | Enables optional live Google Safe Browsing lookup |
| `SEED_ADMIN_EMAIL` | Optional (local seed only) | Email for creating the first admin account via seed script |
| `SEED_ADMIN_PASSWORD` | Optional (local seed only) | Initial password for the first admin account (change after first login) |

---

## 12. Recommended Build Order (Step-by-Step Milestones)

As your mentor, I recommend building in **6 small milestones** so you always have a working app at each step:

1. **Milestone 1 — Foundation & Database:** Set up Neon Postgres connection, run `schema.sql`, build shared layout/navbar/theme, and build `lib/scanner/normalize.js` + `lib/scanner/ssrfGuard.js` with `vitest` unit tests.
2. **Milestone 2 — Core Scanner Engine:** Build `sslCheck.js`, `headersCheck.js`, `phishingCheck.js`, `scoreCalculator.js`, `runScan.js`, and `POST /api/scan` + Home page (`/`) + Scan Result page (`/scan/[id]`) with the radial trust score gauge.
3. **Milestone 3 — Scan History:** Connect `GET /api/scans`, `GET /api/scans/[id]`, and build `/history` with search, filters, and pagination.
4. **Milestone 4 — Community Scam Reporting & Admin Moderation:** Build auth (`bcryptjs` + `jose`), `/login`, `/register`, `/report`, `/scams`, and `/admin` moderation panel + local blacklist management. Connect approved reports to the live trust score.
5. **Milestone 5 — Interactive Analytics Dashboard:** Build `GET /api/analytics` and `/dashboard` with all ApexCharts visualizations, KPI cards, and date-range filters.
6. **Milestone 6 — Security Testing, Polish & Vercel Deployment:** Test SSRF blocking, rate limiting, invalid inputs, mobile responsiveness, run `npm run lint` and `npm run build`, push to GitHub, configure Vercel environment variables, and deploy!

---

## 13. Pre-Demo Checklist (For Your Diploma Viva)

- [ ] Can scan both a **plain domain** (`example.com`) and a **full URL** (`https://example.com`)
- [ ] Blocks `localhost`, `127.0.0.1`, `169.254.169.254`, and `javascript:` inputs safely
- [ ] Shows a clear **0–100 Trust Score** and **Safe / Warning / Vulnerable / High Risk** badge
- [ ] Correctly explains **SSL/TLS status** and **missing security headers** in simple English
- [ ] Flags a seeded demo phishing/blacklist domain as **Vulnerable / High Risk** (score capped at 25)
- [ ] Displays flagged URLs safely (defanged, not accidentally clickable)
- [ ] Submits a scam report as `pending`, approves it in `/admin`, and proves it updates `/scams` and future scans
- [ ] Shows saved scan history with search & risk-status filter
- [ ] Renders all ApexCharts charts cleanly on `/dashboard` and `/scan/[id]` with real database numbers
- [ ] Live Vercel deployment works without console or server errors

---

## 14. Notes on This Project's Starter Setup

- **Next.js `16.5.3`:** Notice `next.config.mjs` enables `cacheComponents: true` and `partialPrefetching: true`. When we write code later, we will follow the installed Next.js 16 documentation in `node_modules/next/dist/docs/` for caching, dynamic route handlers, and Server vs Client Component patterns.
- **Pre-installed Packages:** `@neondatabase/serverless`, `apexcharts`, `react-apexcharts`, `bcryptjs`, `jose`, `tailwindcss` v4, and `vitest` are already installed in `package.json` — no extra core libraries are needed to get started!
