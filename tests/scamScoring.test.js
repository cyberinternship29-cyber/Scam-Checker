import { describe, expect, it } from "vitest";
import {
  MAX_INPUT_LENGTH,
  checkScamRisk,
  getVerdict,
  validateInput,
} from "../lib/index.js";

describe("validateInput", () => {
  it("rejects non-string inputs", () => {
    expect(validateInput(null)).toHaveProperty("error");
    expect(validateInput(undefined)).toHaveProperty("error");
    expect(validateInput(12345)).toHaveProperty("error");
    expect(validateInput({})).toHaveProperty("error");
    expect(validateInput(["hello"])).toHaveProperty("error");
  });

  it("rejects empty and whitespace-only strings", () => {
    expect(validateInput("")).toEqual({ error: "Input cannot be empty." });
    expect(validateInput("   \n\t  ")).toEqual({ error: "Input cannot be empty." });
  });

  it("accepts input at exactly 5,000 characters and trims surrounding whitespace", () => {
    const exact = "a".repeat(MAX_INPUT_LENGTH);
    const result = validateInput(`   ${exact}\n`);

    expect(result).toEqual({
      value: exact,
      normalizedInputLength: MAX_INPUT_LENGTH,
    });
  });

  it("rejects trimmed input longer than 5,000 characters", () => {
    const tooLong = "a".repeat(MAX_INPUT_LENGTH + 1);
    const result = validateInput(tooLong);

    expect(result).toHaveProperty("error");
    expect(result.error).toContain("5,000");
  });
});

describe("getVerdict", () => {
  it("maps exact score boundaries to low, medium, and high", () => {
    expect(getVerdict(0)).toBe("low");
    expect(getVerdict(30)).toBe("low");
    expect(getVerdict(31)).toBe("medium");
    expect(getVerdict(65)).toBe("medium");
    expect(getVerdict(66)).toBe("high");
    expect(getVerdict(100)).toBe("high");
  });
});

describe("checkScamRisk", () => {
  it("returns structured error on invalid input", () => {
    const result = checkScamRisk("   ");
    expect(result).toEqual({ error: "Input cannot be empty." });
  });

  it("scores benign messages and official brand URLs as low risk", () => {
    const message = "  Hi team, let us meet at 3pm tomorrow to review the demo slides.  ";
    const result = checkScamRisk(message);

    expect(result).toEqual({
      riskScore: 0,
      verdict: "low",
      reasons: [],
      normalizedInputLength: message.trim().length,
    });

    const officialUrl = checkScamRisk(
      "Check your Google security settings at https://accounts.google.com/signin"
    );
    expect(officialUrl.riskScore).toBe(0);
    expect(officialUrl.verdict).toBe("low");
    expect(officialUrl.reasons).toEqual([]);
  });

  it("flags urgency and threat phrasing as medium risk when combined with a demand", () => {
    const result = checkScamRisk(
      "Dear customer, your account is suspended. Act immediately within 24 hours to verify now."
    );

    expect(result.verdict).toBe("medium");
    expect(result.riskScore).toBeGreaterThanOrEqual(31);
    expect(result.riskScore).toBeLessThanOrEqual(65);
    expect(result.reasons.some((r) => /urgency|threat/i.test(r))).toBe(true);
    expect(result.reasons.some((r) => /generic greeting/i.test(r))).toBe(true);
  });

  it("flags sensitive credential and payment requests", () => {
    const result = checkScamRisk(
      "Please share your OTP and buy gift cards right away."
    );

    expect(result.verdict).toBe("medium");
    expect(result.riskScore).toBeGreaterThanOrEqual(31);
    expect(result.reasons.some((r) => /credential/i.test(r))).toBe(true);
    expect(result.reasons.some((r) => /payment/i.test(r))).toBe(true);
  });

  it("detects URL shorteners, raw IP URLs, lookalike domains, '@' deception, and punycode", () => {
    const shortener = checkScamRisk("Visit bit.ly/claim-now");
    expect(shortener.reasons.some((r) => /shortener/i.test(r))).toBe(true);

    const ipUrl = checkScamRisk("http://185.220.101.4/login");
    expect(ipUrl.reasons.some((r) => /ip address/i.test(r))).toBe(true);

    const lookalike = checkScamRisk("https://paypa1-secure.example.net/verify");
    expect(lookalike.reasons.some((r) => /paypal/i.test(r))).toBe(true);

    const atTrick = checkScamRisk("https://paypal.com@evil.example/login");
    expect(atTrick.reasons.some((r) => /'@'/.test(r))).toBe(true);

    const punycode = checkScamRisk("https://xn--pypal-4ve.com/signin");
    expect(punycode.reasons.some((r) => /punycode/i.test(r))).toBe(true);
  });

  it("detects sender/content mismatch with free email domain and brand claim", () => {
    const result = checkScamRisk(
      "PayPal Support <security.team@gmail.com>: verify your billing details at https://example-billing.net"
    );

    expect(result.reasons.some((r) => /free personal email/i.test(r))).toBe(true);
    expect(result.reasons.some((r) => /unrelated external domain/i.test(r))).toBe(true);
  });

  it("caps high-risk multi-signal scam messages at 100 and returns verdict high", () => {
    const scam =
      "URGENT FINAL WARNING: Dear customer, your PayPal account is suspended! " +
      "Unauthorized access detected within 24 hours. Share your OTP, password, and send gift cards or wire transfer via crypto. " +
      "Verify now at http://paypa1-verify.bit.ly/login and http://192.0.2.5/pay or mail helpdesk@gmail.com.";

    const first = checkScamRisk(scam);
    const second = checkScamRisk(scam);

    expect(first.riskScore).toBe(100);
    expect(first.verdict).toBe("high");
    expect(first.reasons.length).toBeGreaterThanOrEqual(5);
    expect(first.normalizedInputLength).toBe(scam.trim().length);
    expect(first).toEqual(second);
  });

  it("does not trigger sender mismatch for benign generic greetings without demands", () => {
    const result = checkScamRisk("Dear customer, thank you for subscribing to our monthly newsletter.");
    expect(result.riskScore).toBe(0);
    expect(result.verdict).toBe("low");
    expect(result.reasons).toEqual([]);
  });

  it("is deterministic and does not inflate score from repeated identical phrases", () => {
    const single = checkScamRisk("Act immediately.");
    const repeated = checkScamRisk(
      "Act immediately. Act immediately. Act immediately. Act immediately."
    );

    expect(repeated.riskScore).toBe(single.riskScore);
    expect(repeated.reasons).toEqual(single.reasons);
  });
});
