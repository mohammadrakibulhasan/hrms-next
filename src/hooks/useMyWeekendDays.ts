"use client";
import { useEffect, useState } from "react";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { getAuthToken } from "@/lib/authSession";
import { setActiveWeekendDows } from "@/lib/utils/calendarDate";
import {
  DEFAULT_COMPANY_WEEKEND_DAYS,
  WeekdayKey,
  normalizeWeekendDaysFromApi,
  weekendDaysToDowSet,
} from "@/lib/utils/weeklySchedule";

export type MyWeekendDays = {
  weekendDays: WeekdayKey[];
  /** Where the setting came from: employee | department | company */
  source: "employee" | "department" | "company";
};

let cache: MyWeekendDays | null = null;
let inflight: Promise<MyWeekendDays> | null = null;

/**
 * Fetch (once per session) the logged-in employee's effective weekend days and
 * register them for `isCompanyWeekendYmdDhaka` / `isWeekendDow`.
 */
export async function loadMyWeekendDays(force = false): Promise<MyWeekendDays> {
  if (cache && !force) return cache;
  if (inflight && !force) return inflight;

  inflight = (async () => {
    const fallback: MyWeekendDays = { weekendDays: DEFAULT_COMPANY_WEEKEND_DAYS, source: "company" };
    if (typeof window === "undefined") return fallback;

    const base = getApiBaseUrl();
    const token = getAuthToken();
    if (!base || !token) return fallback;

    try {
      const res = await fetch(`${base}/user/attendance/my-weekend-days`, {
        method: "GET",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) return fallback;
      const json = await res.json();
      const days = normalizeWeekendDaysFromApi(json?.data?.weekend_days);
      const result: MyWeekendDays = {
        weekendDays: days ?? DEFAULT_COMPANY_WEEKEND_DAYS,
        source: json?.data?.source ?? "company",
      };
      cache = result;
      setActiveWeekendDows(weekendDaysToDowSet(result.weekendDays));
      return result;
    } catch {
      return fallback;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

/** Clear after the user's / team's weekend changes or on logout. */
export function clearMyWeekendDaysCache(): void {
  cache = null;
}

export function useMyWeekendDays(): MyWeekendDays & { loading: boolean } {
  const [state, setState] = useState<MyWeekendDays | null>(cache);

  useEffect(() => {
    let alive = true;
    void loadMyWeekendDays().then((r) => {
      if (alive) setState(r);
    });
    return () => {
      alive = false;
    };
  }, []);

  return {
    weekendDays: state?.weekendDays ?? DEFAULT_COMPANY_WEEKEND_DAYS,
    source: state?.source ?? "company",
    loading: state === null,
  };
}
