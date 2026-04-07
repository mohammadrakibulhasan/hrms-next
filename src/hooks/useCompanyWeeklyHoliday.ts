"use client";

/**
 * @deprecated Prefer `useNonWorkingDay` from `@/hooks/useNonWorkingDay` (weekends + public holidays).
 */
export { isCompanyWeekendDate as isCompanyWeeklyHolidayDate } from "./useNonWorkingDay";
export { useNonWorkingDay } from "./useNonWorkingDay";

import { useNonWorkingDay } from "./useNonWorkingDay";

/** True on company weekend days only (Fri/Sat), not public holidays. */
export function useCompanyWeeklyHoliday(): boolean {
  return useNonWorkingDay().isWeekend;
}
