export const MAX_INPUT_LENGTH = 5000;

/**
 * Validate and normalize raw text, email body, or URL input.
 *
 * @param {unknown} rawInput
 * @returns {{ value: string, normalizedInputLength: number } | { error: string }}
 */
export function validateInput(rawInput) {
  if (typeof rawInput !== "string") {
    return { error: "Input must be a string." };
  }

  const value = rawInput.trim();

  if (value.length === 0) {
    return { error: "Input cannot be empty." };
  }

  if (value.length > MAX_INPUT_LENGTH) {
    return {
      error: `Input exceeds the maximum length of ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters.`,
    };
  }

  return {
    value,
    normalizedInputLength: value.length,
  };
}
