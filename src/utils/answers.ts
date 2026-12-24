/**
 * Punctuation and hyphens are ignored, but letters, digits and word order remain exact.
 * Examples: "Митоз, или..." === "митоз или"; "межклеточный" !== "меж клеточный".
 */
export function normalizeAnswer(value: string): string {
  return value
    .toLocaleLowerCase('ru-RU')
    .normalize('NFC')
    .replace(/[‐‑‒–—―-]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function checkAnswer(user: string, expected: string): boolean {
  return normalizeAnswer(user) === normalizeAnswer(expected)
}
