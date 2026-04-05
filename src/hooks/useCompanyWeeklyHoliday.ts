"use client";

import { useLayoutEffect, useState } from "react";

/** Friday (5) and Saturday (6) — company weekly holiday (local calendar). */
export function isCompanyWeeklyHolidayDate(date: Date = new Date()): boolean {
  const day = date.getDay();
  return day === 5 || day === 6;
}

/**
 * Client-only: true on Fri/Sat after layout. Used to hide attendance / late messaging on those days.
 */
export function useCompanyWeeklyHoliday(): boolean {
  const [isHoliday, setIsHoliday] = useState(false);
  useLayoutEffect(() => {
    setIsHoliday(isCompanyWeeklyHolidayDate(new Date()));
  }, []);
  return isHoliday;
}
