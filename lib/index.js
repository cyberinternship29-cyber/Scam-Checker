import { validateInput, MAX_INPUT_LENGTH } from "./validateInput.js";
import { scoreScam, getVerdict } from "./scoreScam.js";

/**
 * Validate raw input and compute its deterministic scam risk score.
 *
 * @param {unknown} rawInput Raw message text, email body, or URL string.
 * @returns {{ riskScore: number, verdict: "low" | "medium" | "high", reasons: string[], normalizedInputLength: number } | { error: string }}
 */
export function checkScamRisk(rawInput) {
  const validation = validateInput(rawInput);

  if ("error" in validation) {
    return { error: validation.error };
  }

  return scoreScam(validation.value);
}

export { validateInput, scoreScam, getVerdict, MAX_INPUT_LENGTH };
