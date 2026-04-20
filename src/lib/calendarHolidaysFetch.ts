/**
 * Helpers to load **all** tenant holidays for calendar views (not paginated `GET /tenant/holidays`).
 */

/** Civil dates from `start` through the last instant before `endExclusive` (FullCalendar `end` is exclusive). */
export function yearsTouchingRange(start: Date, endExclusive: Date): number[] {
  const years = new Set<number>();
  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const endMs = endExclusive.getTime() - 1;
  if (!Number.isFinite(endMs)) {
    return [new Date().getFullYear()];
  }
  const lastInstant = new Date(endMs);
  const lastDay = new Date(
    lastInstant.getFullYear(),
    lastInstant.getMonth(),
    lastInstant.getDate(),
  );
  if (Number.isNaN(cur.getTime()) || Number.isNaN(lastDay.getTime())) {
    return [new Date().getFullYear()];
  }
  while (cur.getTime() <= lastDay.getTime()) {
    years.add(cur.getFullYear());
    cur.setDate(cur.getDate() + 1);
  }
  return Array.from(years).sort((a, b) => a - b);
}

export function dedupeHolidaysById(rows: unknown[]): any[] {
  const byId = new Map<number, any>();
  for (const h of rows) {
    if (h && typeof h === "object" && "id" in h && typeof (h as any).id === "number") {
      byId.set((h as any).id, h);
    }
  }
  return Array.from(byId.values());
}

/** Normalize `apiService.get` JSON for `/tenant/holidays/by-year/{year}`. */
export function holidaysFromByYearResponse(res: any): any[] {
  if (!res) return [];
  const data = res.data;
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
}
