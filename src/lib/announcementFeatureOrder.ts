/** Dashboard announcement strip: exactly three slots (order 1, 2, 3). */

export const FEATURE_SLOTS_FULL_MESSAGE =
  "All 3 dashboard feature slots are in use. Turn off “Feature on dashboard” on another announcement first.";

export const FEATURE_ORDER_MIN = 1;
export const FEATURE_ORDER_MAX = 3;

export type FeatureRow = {
  id?: number | string;
  is_featured?: boolean;
  feature_order?: number | null;
};

export function isValidFeatureOrder(n: unknown): n is number {
  const x = typeof n === "number" ? n : Number(n);
  return Number.isFinite(x) && x >= FEATURE_ORDER_MIN && x <= FEATURE_ORDER_MAX;
}

/** Orders 1–3 already taken by *other* featured announcements (exclude one row when editing). */
export function getUsedFeatureOrders(rows: FeatureRow[], excludeId?: number | string): Set<number> {
  const used = new Set<number>();
  for (const r of rows) {
    if (!r.is_featured) continue;
    if (excludeId !== undefined && String(r.id ?? "") === String(excludeId ?? "")) continue;
    const o = Number(r.feature_order);
    if (isValidFeatureOrder(o)) used.add(o);
  }
  return used;
}

/** First free slot in 1..3, or null if all taken (excluding `excludeId` from occupancy). */
export function getNextAvailableFeatureOrder(
  rows: FeatureRow[],
  excludeId?: number | string
): number | null {
  const used = getUsedFeatureOrders(rows, excludeId);
  for (let s = FEATURE_ORDER_MIN; s <= FEATURE_ORDER_MAX; s++) {
    if (!used.has(s)) return s;
  }
  return null;
}

/** Slots selectable in UI: available ones, plus `currentOrder` if this row already holds a slot. */
export function getSelectableFeatureOrders(
  rows: FeatureRow[],
  excludeId?: number | string,
  currentOrder?: number | null
): number[] {
  const used = getUsedFeatureOrders(rows, excludeId);
  const cur =
    currentOrder !== null && currentOrder !== undefined && isValidFeatureOrder(currentOrder)
      ? Number(currentOrder)
      : null;
  const out: number[] = [];
  for (let s = FEATURE_ORDER_MIN; s <= FEATURE_ORDER_MAX; s++) {
    if (!used.has(s) || (cur !== null && s === cur)) out.push(s);
  }
  return out;
}
