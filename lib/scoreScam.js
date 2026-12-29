const CATEGORY_CAPS = {
  urgency: 30,
  credentials: 40,
  urls: 45,
  mismatch: 25,
};

const URL_SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "tiny.cc",
  "t.ly",
  "rebrand.ly",
  "bl.ink",
  "s.id",
]);

const KNOWN_BRANDS = [
  "paypal",
  "google",
  "microsoft",
  "amazon",
  "apple",
  "netflix",
  "facebook",
  "instagram",
  "whatsapp",
  "linkedin",
  "chase",
  "wellsfargo",
  "bankofamerica",
  "citibank",
  "hdfc",
  "icici",
  "sbi",
  "paytm",
  "phonepe",
  "stripe",
  "coinbase",
  "binance",
];

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "proton.me",
  "protonmail.com",
  "mail.com",
  "yandex.com",
  "aol.com",
]);

const MULTI_PART_TLDS = new Set([
  "co.uk",
  "org.uk",
  "gov.uk",
  "ac.uk",
  "co.in",
  "net.in",
  "org.in",
  "gov.in",
  "com.au",
  "net.au",
  "org.au",
  "co.nz",
  "co.jp",
  "com.br",
]);

const URGENCY_RULES = [
  {
    pattern:
      /\baccount\s+(?:has been\s+|will be\s+|is\s+)?(?:suspended|locked|disabled|deactivated|frozen|closed|compromised|restricted)\b/i,
    points: 15,
    reason: "Urgency/threat cue: warns that an account is suspended, locked, or compromised.",
  },
  {
    pattern:
      /\b(?:act\s+(?:immediately|now|fast|urgently)|verify\s+(?:now|immediately|today|your\s+account)|respond\s+(?:immediately|urgently)|click\s+(?:here\s+)?(?:immediately|now)|confirm\s+(?:immediately|now|your\s+identity))\b/i,
    points: 12,
    reason: "Urgency cue: pressures the recipient to act or verify immediately.",
  },
  {
    pattern:
      /\b(?:within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?|days?)|final\s+(?:warning|notice|reminder)|last\s+chance|expires?\s+(?:today|soon|in\s+\d+))\b/i,
    points: 10,
    reason: "Urgency cue: imposes a strict deadline or final warning.",
  },
  {
    pattern:
      /\b(?:unauthorized\s+(?:access|activity|login|transaction|attempt)|legal\s+action|arrest\s+warrant|law\s+enforcement|court\s+notice|penalty\s+fee|suspicious\s+(?:activity|login|sign-?in))\b/i,
    points: 12,
    reason: "Threat cue: references unauthorized activity, penalties, or legal action.",
  },
  {
    pattern: /\b(?:urgent|urgently|immediate\s+action|action\s+required|time[- ]sensitive)\b/i,
    points: 6,
    reason: "Urgency cue: uses high-pressure wording such as 'urgent' or 'action required'.",
  },
];

const CREDENTIAL_RULES = [
  {
    group: "credentialRequest",
    pattern:
      /\b(?:share|send|enter|provide|confirm|verify|update|submit|give|type)\b.{0,25}\b(?:otp|one[- ]time\s+password|verification\s+code|security\s+code|2fa\s+code|mfa\s+code|password|passcode|pin|cvv|cvc|mpin|upi\s+pin)\b/i,
    points: 22,
    reason: "Sensitive credential request: asks the recipient to share or enter an OTP, password, PIN, or security code.",
  },
  {
    group: "credentialRequest",
    pattern: /\b(?:otp|one[- ]time\s+password|cvv|cvc|mpin|upi\s+pin|atm\s+pin)\b/i,
    points: 18,
    reason: "Sensitive credential reference: mentions high-risk authentication data (OTP, PIN, or CVV).",
  },
  {
    group: "sensitiveData",
    pattern:
      /\b(?:password|passcode|login\s+credentials|account\s+credentials|ssn|social\s+security|aadhaar|aadhar|pan\s+card|routing\s+number|bank\s+account\s+number|credit\s+card|debit\s+card|card\s+number|seed\s+phrase|recovery\s+phrase|private\s+key)\b/i,
    points: 12,
    reason: "Sensitive data cue: references passwords, identity numbers, banking details, or wallet recovery phrases.",
  },
  {
    group: "paymentMethod",
    pattern:
      /\b(?:pay|send|transfer|deposit|buy|purchase|wire)\b.{0,25}\b(?:gift\s+cards?|google\s+play|apple\s+card|itunes|amazon\s+card|steam\s+card|crypto|cryptocurrency|bitcoin|btc|ethereum|eth|usdt|tether|upi|wire\s+transfer|western\s+union|moneygram|cash\s+app|zelle)\b/i,
    points: 22,
    reason: "High-risk payment request: asks to send money via gift cards, crypto, UPI, or wire transfer.",
  },
  {
    group: "paymentMethod",
    pattern: /\b(?:gift\s+cards?|wire\s+transfer|western\s+union|moneygram)\b/i,
    points: 18,
    reason: "High-risk payment cue: mentions gift cards, wire transfers, or money transfer services.",
  },
  {
    group: "paymentMention",
    pattern: /\b(?:upi|bitcoin|btc|usdt|tether|crypto|cryptocurrency|ethereum|eth|wallet\s+address)\b/i,
    points: 12,
    reason: "Payment cue: mentions UPI or cryptocurrency payment terms.",
  },
];

const GENERIC_GREETING_PATTERN =
  /\b(?:dear\s+(?:customer|user|member|client|account\s+holder|sir\/madam|sir\s+or\s+madam)|dear\s+valued\s+(?:customer|member|user|client)|hello\s+friend|valued\s+member)\b/i;

const FINANCIAL_DEMAND_PATTERN =
  /\b(?:pay|payment|invoice|refund|fine|fee|penalty|transfer|deposit|overdue|billing|charge|transaction|bank|account|otp|password|verify|suspended|locked|prize|lottery|winner|claim)\b/i;

/**
 * Map a 0-100 risk score to a risk verdict label.
 *
 * @param {number} riskScore
 * @returns {"low" | "medium" | "high"}
 */
export function getVerdict(riskScore) {
  if (riskScore <= 30) {
    return "low";
  }
  if (riskScore <= 65) {
    return "medium";
  }
  return "high";
}

function addScore(state, category, points, reason) {
  if (points <= 0 || state.seenReasons.has(reason)) {
    return;
  }
  const current = state.categoryScores[category];
  const cap = CATEGORY_CAPS[category];
  if (current < cap) {
    state.categoryScores[category] = Math.min(cap, current + points);
    state.seenReasons.add(reason);
    state.reasons.push(reason);
  }
}

function isValidIPv4(hostname) {
  const parts = hostname.split(".");
  if (parts.length !== 4) {
    return false;
  }
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) {
      return false;
    }
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

function stripTrailingPunctuation(rawUrl) {
  return rawUrl.replace(/[.,;!?)\]]+$/, "");
}

function extractUrlCandidates(text) {
  const found = new Set();

  const fullUrlPattern = /https?:\/\/[^\s"'<>()]+/gi;
  for (const match of text.matchAll(fullUrlPattern)) {
    found.add(stripTrailingPunctuation(match[0]));
  }

  const wwwPattern = /(?<!:\/\/)\bwww\.[^\s"'<>()]+/gi;
  for (const match of text.matchAll(wwwPattern)) {
    found.add(stripTrailingPunctuation(match[0]));
  }

  const ipv4Pattern = /(?<!:\/\/)\b(?:\d{1,3}\.){3}\d{1,3}(?::\d{1,5})?(?:\/[^\s"'<>()]*)?/g;
  for (const match of text.matchAll(ipv4Pattern)) {
    const candidate = stripTrailingPunctuation(match[0]);
    const hostOnly = candidate.split("/")[0].split(":")[0];
    if (isValidIPv4(hostOnly)) {
      found.add(candidate);
    }
  }

  const shortenerNames = [...URL_SHORTENERS]
    .map((host) => host.replace(/\./g, "\\."))
    .join("|");
  const bareShortenerPattern = new RegExp(
    `(?<![@/a-z0-9.-])\\b(?:${shortenerNames})(?:\\/[^\\s"'<>()]*)?`,
    "gi"
  );
  for (const match of text.matchAll(bareShortenerPattern)) {
    found.add(stripTrailingPunctuation(match[0]));
  }

  const parsedUrls = [];
  const seenNormalized = new Set();

  for (const candidate of found) {
    const withScheme = /^https?:\/\//i.test(candidate) ? candidate : `http://${candidate}`;
    try {
      const parsed = new URL(withScheme);
      if (parsed.hostname && !seenNormalized.has(parsed.href)) {
        seenNormalized.add(parsed.href);
        parsedUrls.push(parsed);
      }
    } catch {
      // Ignore malformed URL-like tokens.
    }
  }

  return parsedUrls;
}

function extractEmails(text) {
  const emails = [];
  const emailPattern = /(?<![:/a-zA-Z0-9._%+-])[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;

  for (const match of text.matchAll(emailPattern)) {
    emails.push(match[1].toLowerCase().replace(/\.$/, ""));
  }

  return emails;
}

function getBaseDomainLabel(hostname) {
  const cleanHost = hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  const parts = cleanHost.split(".");
  if (parts.length < 2) {
    return cleanHost;
  }

  const lastTwo = parts.slice(-2).join(".");
  if (parts.length >= 3 && MULTI_PART_TLDS.has(lastTwo)) {
    return parts[parts.length - 3];
  }
  return parts[parts.length - 2];
}

function normalizeHomoglyphs(label) {
  return label
    .toLowerCase()
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/cl/g, "d")
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/@/g, "a")
    .replace(/\$/g, "s");
}

function levenshteinDistance(a, b) {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array(b.length + 1);

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

function detectLookalikeBrand(hostname) {
  const cleanHost = hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  const parts = cleanHost.split(".");
  if (parts.length < 2) {
    return null;
  }

  const baseLabel = getBaseDomainLabel(cleanHost);
  if (KNOWN_BRANDS.includes(baseLabel)) {
    return null;
  }

  const candidateLabels = parts.slice(0, -1).filter((label) => label !== "www" && label.length >= 3);

  for (const label of candidateLabels) {
    const tokens = label.split(/[-_]+/).filter((token) => token.length >= 3);
    const allTokens = [label, ...tokens];

    for (const brand of KNOWN_BRANDS) {
      for (const token of allTokens) {
        const normalized = normalizeHomoglyphs(token);
        const normalizedAlt = normalized.replace(/l/g, "i");

        if (
          token !== brand &&
          (normalized === brand ||
            normalizedAlt === brand.replace(/l/g, "i"))
        ) {
          return { brand, type: "typosquat" };
        }

        if (brand.length >= 5 && token !== brand && Math.abs(normalized.length - brand.length) <= 1) {
          const distance = levenshteinDistance(normalized, brand);
          if (distance === 1) {
            return { brand, type: "typosquat" };
          }
        }
      }

      if (label !== brand && label.includes(brand)) {
        return { brand, type: "embedded" };
      }
    }
  }

  return null;
}

function isUrlShortener(hostname) {
  const cleanHost = hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  if (URL_SHORTENERS.has(cleanHost)) {
    return true;
  }
  for (const shortener of URL_SHORTENERS) {
    if (cleanHost.endsWith(`.${shortener}`)) {
      return true;
    }
  }
  return false;
}

function findMentionedBrands(text) {
  const mentioned = [];
  for (const brand of KNOWN_BRANDS) {
    const pattern = new RegExp(`\\b${brand}\\b`, "i");
    if (pattern.test(text)) {
      mentioned.push(brand);
    }
  }
  return mentioned;
}

function evaluateUrgency(text, state) {
  let matched = false;
  for (const rule of URGENCY_RULES) {
    if (rule.pattern.test(text)) {
      matched = true;
      addScore(state, "urgency", rule.points, rule.reason);
    }
  }
  return matched;
}

function evaluateCredentials(text, state) {
  const matchedGroups = new Set();
  let matched = false;

  for (const rule of CREDENTIAL_RULES) {
    if (matchedGroups.has(rule.group)) {
      continue;
    }
    if (rule.pattern.test(text)) {
      matchedGroups.add(rule.group);
      matched = true;
      addScore(state, "credentials", rule.points, rule.reason);
    }
  }

  return matched;
}

function evaluateUrls(urls, state) {
  const lookalikeBrands = new Set();

  for (const parsed of urls) {
    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");

    if (isValidIPv4(hostname)) {
      addScore(
        state,
        "urls",
        25,
        "Suspicious URL pattern: uses a raw IP address instead of a domain name."
      );
      continue;
    }

    if (parsed.username || parsed.password) {
      addScore(
        state,
        "urls",
        20,
        "Suspicious URL pattern: contains an '@' symbol that can obscure the real destination."
      );
    }

    if (hostname.includes("xn--")) {
      addScore(
        state,
        "urls",
        18,
        "Suspicious URL pattern: uses punycode ('xn--'), which can disguise lookalike characters."
      );
    }

    if (isUrlShortener(hostname)) {
      addScore(
        state,
        "urls",
        18,
        "Suspicious URL pattern: uses a URL shortener that hides the final destination."
      );
    }

    const lookalike = detectLookalikeBrand(hostname);
    if (lookalike) {
      lookalikeBrands.add(lookalike.brand);
      if (lookalike.type === "typosquat") {
        addScore(
          state,
          "urls",
          25,
          `Suspicious URL pattern: domain resembles '${lookalike.brand}' (possible lookalike or misspelled domain).`
        );
      } else {
        addScore(
          state,
          "urls",
          15,
          `Suspicious URL pattern: embeds the brand name '${lookalike.brand}' inside an unrelated domain.`
        );
      }
    }

    if (hostname.split(".").length >= 5) {
      addScore(
        state,
        "urls",
        10,
        "Suspicious URL pattern: uses an unusually deep chain of subdomains."
      );
    }
  }

  return lookalikeBrands;
}

function evaluateMismatch(text, urls, emails, context, state) {
  const hasGenericGreeting = GENERIC_GREETING_PATTERN.test(text);
  const hasDemand =
    context.hasUrgency || context.hasCredentials || FINANCIAL_DEMAND_PATTERN.test(text);

  if (hasGenericGreeting && hasDemand) {
    addScore(
      state,
      "mismatch",
      15,
      "Sender/content mismatch: generic greeting paired with an urgent, account, or financial demand."
    );
  }

  const mentionedBrands = findMentionedBrands(text);
  if (mentionedBrands.length === 0) {
    return;
  }

  const usesFreeEmail = emails.some((domain) => FREE_EMAIL_DOMAINS.has(domain));
  if (usesFreeEmail) {
    addScore(
      state,
      "mismatch",
      18,
      "Sender/content mismatch: mentions a known brand alongside a free personal email domain."
    );
  }

  const externalMismatch = urls.some((parsed) => {
    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
    if (isValidIPv4(hostname) || isUrlShortener(hostname)) {
      return false;
    }
    const baseLabel = getBaseDomainLabel(hostname);
    return mentionedBrands.every(
      (brand) => baseLabel !== brand && !context.lookalikeBrands.has(brand)
    );
  });

  if (externalMismatch) {
    addScore(
      state,
      "mismatch",
      15,
      "Sender/content mismatch: mentions a known brand but links to an unrelated external domain."
    );
  }
}

/**
 * Evaluate deterministic, rule-based scam risk heuristics on a validated string.
 *
 * @param {string} normalizedInput Trimmed, non-empty input string (max 5,000 chars).
 * @returns {{ riskScore: number, verdict: "low" | "medium" | "high", reasons: string[], normalizedInputLength: number }}
 */
export function scoreScam(normalizedInput) {
  const state = {
    categoryScores: {
      urgency: 0,
      credentials: 0,
      urls: 0,
      mismatch: 0,
    },
    reasons: [],
    seenReasons: new Set(),
  };

  const urls = extractUrlCandidates(normalizedInput);
  const emails = extractEmails(normalizedInput);

  const hasUrgency = evaluateUrgency(normalizedInput, state);
  const hasCredentials = evaluateCredentials(normalizedInput, state);
  const lookalikeBrands = evaluateUrls(urls, state);
  evaluateMismatch(
    normalizedInput,
    urls,
    emails,
    { hasUrgency, hasCredentials, lookalikeBrands },
    state
  );

  const rawTotal =
    state.categoryScores.urgency +
    state.categoryScores.credentials +
    state.categoryScores.urls +
    state.categoryScores.mismatch;

  const riskScore = Math.min(100, rawTotal);

  return {
    riskScore,
    verdict: getVerdict(riskScore),
    reasons: state.reasons,
    normalizedInputLength: normalizedInput.length,
  };
}
