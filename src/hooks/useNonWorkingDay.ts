"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  findPublicHolidayTitleForYmdDhaka,
  isCompanyWeekendYmdDhaka,
  todayYmdDhaka,
  ymdFromApiDateField,
  ymdInDhaka,
} from "@/lib/utils/calendarDate";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { getAuthToken } from "@/lib/authSession";
import { loadMyWeekendDays } from "@/hooks/useMyWeekendDays";

/** Logged-in employee's weekend day (employee -> team -> company; Fri/Sat until loaded) in Asia/Dhaka. */
export function isCompanyWeekendDate(date: Date = new Date()): boolean {
  return isCompanyWeekendYmdDhaka(ymdInDhaka(date));
}

/**
 * Returns holiday title if `today` (instant) falls on a public holiday in **Asia/Dhaka**
 * (inclusive start_date / end_date from API).
 */
export function findPublicHolidayForDate(
  holidays: { start_date: string; end_date?: string | null; title?: string; holidayName?: string }[],
  today: Date = new Date(),
): string | null {
  return findPublicHolidayTitleForYmdDhaka(holidays, ymdInDhaka(today));
}

/** In-memory cache so Dashboard + QuickStats share one fetch per session/year */
let mergedHolidaysCache: { year: number; list: any[] } | null = null;
let mergedWeekendWorkDaysCache: { year: number; ymds: Set<string>; byYmd: Map<string, string | null> } | null =
  null;

async function fetchHolidaysByYearSilent(year: number): Promise<any[] | null> {
  if (typeof window === "undefined") return null;
  const token = getAuthToken();
  const base = getApiBaseUrl();
  if (!base) return null;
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

type WeekendWorkDayRow = {
  work_date: string;
  title?: string | null;
};

async function fetchWeekendWorkDaysSilent(year: number): Promise<WeekendWorkDayRow[] | null> {
  if (typeof window === "undefined") return null;
  const token = getAuthToken();
  const base = getApiBaseUrl();
  if (!base) return null;
  const url = `${base}/user/attendance/weekend-work-days?year=${year}`;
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
  /** True on employee's weekend (excluding admin exceptions) or public holiday */
  isNonWorkingDay: boolean;
  /** True when today is the employee's weekend and not an admin weekend work day */
  isWeekend: boolean;
  /** True when today is the employee's weekend listed as a required work day by admin */
  isWeekendWorkException: boolean;
  /** Label for today's weekend work exception, if any */
  weekendWorkDayTitle: string | null;
  /** True when today matches an active holiday from API */
  isPublicHoliday: boolean;
  /** e.g. "Independence Day" */
  publicHolidayTitle: string | null;
  /** Still fetching holidays / weekend work days */
  loadingHolidays: boolean;
};

/**
 * Employee weekends (employee -> team -> company) + public holidays + admin weekend work-day exceptions.
 */
export function useNonWorkingDay(): NonWorkingDayInfo {
  const [isCalendarWeekend, setIsCalendarWeekend] = useState(false);
  const [publicHolidayTitle, setPublicHolidayTitle] = useState<string | null>(null);
  const [weekendWorkDayTitle, setWeekendWorkDayTitle] = useState<string | null>(null);
  const [isWeekendWorkException, setIsWeekendWorkException] = useState(false);
  const [loadingHolidays, setLoadingHolidays] = useState(true);

  const loadData = useCallback(async () => {
    setLoadingHolidays(true);
    const ymdToday = todayYmdDhaka();
    const y = parseInt(ymdToday.slice(0, 4), 10);
    // Employee -> team -> company weekend days (registers them for isCompanyWeekendYmdDhaka).
    await loadMyWeekendDays();
    const calendarWeekend = isCompanyWeekendYmdDhaka(ymdToday);
    setIsCalendarWeekend(calendarWeekend);

    let merged: any[];
    if (mergedHolidaysCache && mergedHolidaysCache.year === y) {
      merged = mergedHolidaysCache.list;
    } else {
      const [listPrev, listCur, listNext] = await Promise.all([
        fetchHolidaysByYearSilent(y - 1),
        fetchHolidaysByYearSilent(y),
        fetchHolidaysByYearSilent(y + 1),
      ]);
      merged = [];
      const seen = new Set<number | string>();
      for (const list of [listPrev, listCur, listNext]) {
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

    let workDayMap: Map<string, string | null>;
    if (mergedWeekendWorkDaysCache && mergedWeekendWorkDaysCache.year === y) {
      workDayMap = mergedWeekendWorkDaysCache.byYmd;
    } else {
      const [prev, cur, next] = await Promise.all([
        fetchWeekendWorkDaysSilent(y - 1),
        fetchWeekendWorkDaysSilent(y),
        fetchWeekendWorkDaysSilent(y + 1),
      ]);
      workDayMap = new Map();
      for (const list of [prev, cur, next]) {
        if (!list) continue;
        for (const row of list) {
          const raw = row.work_date;
          const rawStr =
            typeof raw === "string"
              ? raw
              : raw && typeof raw === "object" && "date" in raw
                ? String((raw as { date?: string }).date)
                : "";
          const ymd = ymdFromApiDateField(rawStr);
          if (ymd) workDayMap.set(ymd, row.title ?? null);
        }
      }
      mergedWeekendWorkDaysCache = {
        year: y,
        ymds: new Set(workDayMap.keys()),
        byYmd: workDayMap,
      };
    }

    const exceptionTitle = workDayMap.get(ymdToday) ?? null;
    setIsWeekendWorkException(calendarWeekend && workDayMap.has(ymdToday));
    setWeekendWorkDayTitle(exceptionTitle);
    setPublicHolidayTitle(findPublicHolidayTitleForYmdDhaka(merged, ymdToday));
    setLoadingHolidays(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return useMemo(() => {
    const isPublicHoliday = publicHolidayTitle !== null;
    const isWeekend = isCalendarWeekend && !isWeekendWorkException;
    const isNonWorkingDay = isWeekend || isPublicHoliday;
    return {
      isNonWorkingDay,
      isWeekend,
      isWeekendWorkException,
      weekendWorkDayTitle,
      isPublicHoliday,
      publicHolidayTitle,
      loadingHolidays,
    };
  }, [
    isCalendarWeekend,
    isWeekendWorkException,
    weekendWorkDayTitle,
    publicHolidayTitle,
    loadingHolidays,
  ]);
}

/** Clear caches after admin updates weekend work days (call from admin page). */
export function clearWeekendWorkDaysCache(): void {
  mergedWeekendWorkDaysCache = null;
}
