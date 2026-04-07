"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";

/** Friday (5) and Saturday (6) — company weekly weekend (local calendar). */
export function isCompanyWeekendDate(date: Date = new Date()): boolean {
  const day = date.getDay();
  return day === 5 || day === 6;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function parseHolidayDate(input: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(input).trim());
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const d = new Date(input);
  return startOfDay(d);
}

/** Returns holiday title if `today` falls within [start_date, end_date] (inclusive). */
export function findPublicHolidayForDate(
  holidays: { start_date: string; end_date?: string | null; title?: string; holidayName?: string }[],
  today: Date = new Date(),
): string | null {
  const t = startOfDay(today).getTime();
  for (const h of holidays) {
    const s = parseHolidayDate(h.start_date);
    const endRaw = h.end_date
      ? parseHolidayDate(h.end_date)
      : s;
    const sStart = startOfDay(s).getTime();
    const sEnd = startOfDay(endRaw).getTime();
    if (t >= sStart && t <= sEnd) {
      return (h.title || h.holidayName || "Holiday").trim() || "Holiday";
    }
  }
  return null;
}

/** In-memory cache so Dashboard + QuickStats share one fetch per session/year */
let mergedHolidaysCache: { year: number; list: any[] } | null = null;

async function fetchHolidaysByYearSilent(year: number): Promise<any[] | null> {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("token");
  const base = process.env.NEXT_PUBLIC_BACKEND_URL || "https://riseo-hrms.hellonotionhive.com/api";
  const url = `${base}/tenant/holidays/by-year/${year}`;
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    const data = json?.data;
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export type NonWorkingDayInfo = {
  /** True on company weekend (Fri/Sat) or public holiday window */
  isNonWorkingDay: boolean;
  isWeekend: boolean;
  /** True when today matches an active holiday from API */
  isPublicHoliday: boolean;
  /** e.g. "Independence Day" */
  publicHolidayTitle: string | null;
  /** Still fetching holidays (weekend is known immediately) */
  loadingHolidays: boolean;
};

/**
 * Weekends (Fri/Sat) + public holidays from `/tenant/holidays/by-year/{year}`.
 * Holiday fetch is silent on 403/404 (employees without `view holidays` still get weekend-only behaviour).
 */
export function useNonWorkingDay(): NonWorkingDayInfo {
  const [isWeekend, setIsWeekend] = useState(false);
  const [publicHolidayTitle, setPublicHolidayTitle] = useState<string | null>(null);
  const [loadingHolidays, setLoadingHolidays] = useState(true);

  useLayoutEffect(() => {
    setIsWeekend(isCompanyWeekendDate(new Date()));
  }, []);

  const loadHolidays = useCallback(async () => {
    setLoadingHolidays(true);
    const today = new Date();
    const y = today.getFullYear();

    let merged: any[];
    if (mergedHolidaysCache && mergedHolidaysCache.year === y) {
      merged = mergedHolidaysCache.list;
    } else {
      const [listA, listB] = await Promise.all([
        fetchHolidaysByYearSilent(y),
        fetchHolidaysByYearSilent(y - 1),
      ]);
      merged = [];
      const seen = new Set<number | string>();
      for (const list of [listA, listB]) {
        if (!list) continue;
        for (const h of list) {
          const id = h.id ?? `${h.start_date}-${h.title}`;
          if (seen.has(id)) continue;
          seen.add(id);
          merged.push(h);
        }
      }
      mergedHolidaysCache = { year: y, list: merged };
    }

    const title = findPublicHolidayForDate(merged, today);
    setPublicHolidayTitle(title);
    setLoadingHolidays(false);
  }, []);

  useEffect(() => {
    void loadHolidays();
  }, [loadHolidays]);

  return useMemo(() => {
    const isPublicHoliday = publicHolidayTitle !== null;
    const isNonWorkingDay = isWeekend || isPublicHoliday;
    return {
      isNonWorkingDay,
      isWeekend,
      isPublicHoliday,
      publicHolidayTitle,
      loadingHolidays,
    };
  }, [isWeekend, publicHolidayTitle, loadingHolidays]);
}
