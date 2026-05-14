/**
 * Format money / decimal amounts for SDE UI (thousands separators, 2 fraction digits).
 * Parses strings that may already include commas.
 */
export function formatAmountDisplay(
  value: unknown,
  options?: { emptyPlaceholder?: string }
): string {
  const empty = options?.emptyPlaceholder ?? "—";
  if (value === null || value === undefined) return empty;
  if (typeof value === "number" && !Number.isFinite(value)) return empty;
  const raw = String(value).trim();
  if (raw === "" || raw === "-" || raw === "—") return empty;
  const n = Number.parseFloat(raw.replace(/,/g, ""));
  if (!Number.isFinite(n)) return raw;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}
