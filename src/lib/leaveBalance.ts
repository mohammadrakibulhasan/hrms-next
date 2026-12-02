import type { IEmployeeLeave, ILeaveCategory } from "@/interface/table.interface";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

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

/** Statuses that count as taken (balance, limits, reports). Only rejected is ignored. */
export const COUNTED_LEAVE_STATUSES = ["approved", "pending"] as const;

export function isCountedLeaveStatus(status: string | undefined | null): boolean {
  return (COUNTED_LEAVE_STATUSES as readonly string[]).includes((status ?? "").trim().toLowerCase());
}

function approvedLeaves(leaves: IEmployeeLeave[]): IEmployeeLeave[] {
  return leaves.filter((l) => isCountedLeaveStatus(l.status));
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
