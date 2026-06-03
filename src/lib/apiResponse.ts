/**
 * Normalize list payloads from ApiResponse (`{ success, data: [...] }`)
 * and legacy nested shapes (`{ data: { data: [...] } }`).
 */
export function extractApiList<T = Record<string, unknown>>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (!res || typeof res !== "object") return [];
  const root = res as Record<string, unknown>;
  const level1 = root.data;
  if (Array.isArray(level1)) return level1 as T[];
  if (level1 && typeof level1 === "object") {
    const nested = (level1 as Record<string, unknown>).data;
    if (Array.isArray(nested)) return nested as T[];
  }
  return [];
}

/** Single resource from `{ data: item }` or ApiResponse wrapper. */
export function extractApiItem<T = Record<string, unknown>>(res: unknown): T | null {
  if (!res || typeof res !== "object") return null;
  const root = res as Record<string, unknown>;
  if (root.data && typeof root.data === "object" && !Array.isArray(root.data)) {
    return root.data as T;
  }
  return root as T;
}
