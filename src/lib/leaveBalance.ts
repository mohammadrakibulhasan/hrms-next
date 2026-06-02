import type { IEmployeeLeave, ILeaveCategory } from "@/interface/table.interface";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

export const LEAVE_BALANCE_MONTH_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "All months" },
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

export function buildLeaveBalanceYearOptions(selectedYear: number): number[] {
  const nowY = Number(todayYmdDhaka().slice(0, 4));
  const out: number[] = [];
  for (let y = nowY + 1; y >= nowY - 10; y -= 1) out.push(y);
  if (!out.includes(selectedYear)) {
    out.push(selectedYear);
    out.sort((a, b) => b - a);
  }
  return out;
}

export function leaveBalancePeriodLabel(year: number, month: string): string {
  if (!month) {
    return `Year ${year} — full-year usage vs annual entitlement`;
  }
  const label =
    LEAVE_BALANCE_MONTH_OPTIONS.find((o) => o.value === month)?.label ?? `Month ${month}`;
  return `${label} ${year} — usage in selected month vs annual entitlement`;
}

export function leaveBalanceUsedColumnHint(month: string): string {
  return month ? "(Used in month / Annual total)" : "(Used / Total)";
}

export const CASUAL_LEAVE_NAME = "Casual Leave";
export const HALF_DAY_LEAVE_NAME = "Half Day Leave";

function norm(s: string | undefined): string {
  return (s ?? "").trim().toLowerCase();
}

export function isCasualCategoryName(name: string | undefined): boolean {
  return norm(name) === norm(CASUAL_LEAVE_NAME);
}

export function isHalfDayCategoryName(name: string | undefined): boolean {
  return norm(name) === norm(HALF_DAY_LEAVE_NAME);
}

/** Casual pool consumption in day-units (half day = 0.5 × calendar days in total_days). */
export function casualPoolUnitsForLeave(leave: IEmployeeLeave): number {
  if (leave.casual_pool_equivalent_days != null) {
    return Number(leave.casual_pool_equivalent_days);
  }
  const cat = norm(leave.leave_category?.name);
  if (cat === norm(HALF_DAY_LEAVE_NAME)) {
    return Number(leave.total_days) * 0.5;
  }
  if (cat === norm(CASUAL_LEAVE_NAME)) {
    return Number(leave.total_days);
  }
  return 0;
}

function approvedLeaves(leaves: IEmployeeLeave[]): IEmployeeLeave[] {
  return leaves.filter((l) => l.status === "approved");
}

/**
 * Used when deriving usage from raw leave rows (e.g. dashboard fallback).
 * Casual column = full casual days + half-day leaves at 0.5 casual day per calendar day in total_days.
 */
export function usedDaysForLeaveCategory(
  userApprovedLeaves: IEmployeeLeave[],
  category: Pick<ILeaveCategory, "id" | "name">,
): number {
  const approved = approvedLeaves(userApprovedLeaves);
  const name = category.name;

  if (isCasualCategoryName(name)) {
    return approved.reduce((sum, leave) => {
      const cat = norm(leave.leave_category?.name);
      if (cat === norm(CASUAL_LEAVE_NAME) || cat === norm(HALF_DAY_LEAVE_NAME)) {
        return sum + casualPoolUnitsForLeave(leave);
      }
      return sum;
    }, 0);
  }

  if (isHalfDayCategoryName(name)) {
    return approved
      .filter((l) => norm(l.leave_category?.name) === norm(HALF_DAY_LEAVE_NAME))
      .reduce((sum, leave) => sum + Number(leave.total_days), 0);
  }

  return approved
    .filter((l) => l.leave_category_id === category.id)
    .reduce((sum, leave) => sum + Number(leave.total_days), 0);
}

export function formatBalanceNumber(n: number): string {
  const v = Math.round(n * 100) / 100;
  return v % 1 === 0 ? String(v) : v.toFixed(2);
}

/**
 * Table cell: half-day rows use casual-pool units (0.5 per calendar day in total_days), not raw total_days (usually 1).
 */
export function formatLeaveDaysWithCasual(leave: IEmployeeLeave): string {
  const td = Number(leave.total_days);
  if (Number.isNaN(td)) return "—";

  if (isHalfDayCategoryName(leave.leave_category?.name)) {
    const eq = casualPoolUnitsForLeave(leave);
    const eqStr = formatBalanceNumber(eq);
    if (td === 1 && eq === 0.5) {
      return `${eqStr} day (½-day)`;
    }
    if (Math.abs(td * 0.5 - eq) < 0.001 && td !== eq) {
      return `${eqStr} casual day${eq === 1 ? "" : "s"} (${td} calendar)`;
    }
    return `${eqStr} casual day${eq === 1 ? "" : "s"}`;
  }

  if (leave.deducts_from_casual_leave && leave.casual_pool_equivalent_days != null) {
    const eq = Number(leave.casual_pool_equivalent_days);
    if (eq !== td) {
      return `${td} (${eq} casual)`;
    }
  }

  return String(td);
}

/** Approved half-day leaves in the current payload (e.g. year-filtered leave-data). */
export function approvedHalfDaySummary(approvedLeaves: IEmployeeLeave[]): {
  requestCount: number;
  casualEquivalentDays: number;
} {
  const halfDayLeaves = approvedLeaves.filter((l) =>
    isHalfDayCategoryName(l.leave_category?.name),
  );
  const casualEquivalentDays = halfDayLeaves.reduce(
    (sum, l) => sum + casualPoolUnitsForLeave(l),
    0,
  );
  return {
    requestCount: halfDayLeaves.length,
    casualEquivalentDays,
  };
}
