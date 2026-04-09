/** Default preview length for announcement bodies in tables and cards */
export const ANNOUNCEMENT_PREVIEW_WORDS = 50;

/** Admin announcement list table (title + content preview) */
export const ANNOUNCEMENT_ADMIN_LIST_WORDS = 10;

/**
 * Trims a string to at most `maxWords` words; adds "..." only when truncated.
 */
export function truncateWords(
  text: string | undefined | null,
  maxWords: number,
): string {
  if (text == null || typeof text !== "string") {
    return "";
  }
  const trimmed = text.trim();
  if (!trimmed) {
    return "";
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) {
    return trimmed;
  }
  return `${words.slice(0, maxWords).join(" ")}...`;
}
