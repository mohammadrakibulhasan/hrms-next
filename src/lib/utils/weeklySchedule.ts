export const WEEKDAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type WeekdayKey = (typeof WEEKDAYS)[number];

export interface DaySchedule {
  in_time?: string;
  out_time?: string;
}

export type WeeklySchedule = Partial<Record<WeekdayKey, DaySchedule>>;

export interface ScheduleDateOverride {
  id?: number;
  work_date: string;
  in_time?: string;
  out_time?: string;
}

export const WEEKDAY_LABELS: Record<WeekdayKey, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export const toTimeInputValue = (value?: string | null): string => {
  if (!value) return "";
  return value.length >= 5 ? value.slice(0, 5) : value;
};

export const createEmptyWeeklySchedule = (): WeeklySchedule =>
  WEEKDAYS.reduce((acc, day) => {
    acc[day] = { in_time: "", out_time: "" };
    return acc;
  }, {} as WeeklySchedule);

export const normalizeWeeklyScheduleFromApi = (
  weekly?: WeeklySchedule | null,
): WeeklySchedule => {
  const base = createEmptyWeeklySchedule();
  if (!weekly) return base;

  WEEKDAYS.forEach((day) => {
    const dayData = weekly[day];
    if (!dayData) return;
    base[day] = {
      in_time: toTimeInputValue(dayData.in_time),
      out_time: toTimeInputValue(dayData.out_time),
    };
  });

  return base;
};

export const normalizeDateOverridesFromApi = (
  overrides?: ScheduleDateOverride[] | null,
): ScheduleDateOverride[] => {
  if (!overrides?.length) return [];

  return overrides.map((row) => ({
    id: row.id,
    work_date: row.work_date || "",
    in_time: toTimeInputValue(row.in_time),
    out_time: toTimeInputValue(row.out_time),
  }));
};

export const appendWeeklyScheduleToFormData = (
  formData: FormData,
  weekly?: WeeklySchedule | null,
): void => {
  if (!weekly) return;

  WEEKDAYS.forEach((day) => {
    const daySchedule = weekly[day];
    if (!daySchedule) return;
    if (daySchedule.in_time) {
      formData.append(`weekly_schedule[${day}][in_time]`, daySchedule.in_time);
    }
    if (daySchedule.out_time) {
      formData.append(`weekly_schedule[${day}][out_time]`, daySchedule.out_time);
    }
  });
};

export const appendDateOverridesToFormData = (
  formData: FormData,
  overrides?: ScheduleDateOverride[] | null,
): void => {
  if (!overrides?.length) {
    formData.append("schedule_date_overrides", "[]");
    return;
  }

  overrides.forEach((row, index) => {
    if (!row.work_date) return;
    formData.append(`schedule_date_overrides[${index}][work_date]`, row.work_date);
    formData.append(`schedule_date_overrides[${index}][in_time]`, row.in_time || "");
    formData.append(`schedule_date_overrides[${index}][out_time]`, row.out_time || "");
  });
};

/* ------------------------------------------------------------------ *
 * Weekend days (employee -> department/team -> company default)
 * null = inherit, [] = no weekend days
 * ------------------------------------------------------------------ */

export type WeekendDays = WeekdayKey[] | null;

export const DEFAULT_COMPANY_WEEKEND_DAYS: WeekdayKey[] = ["friday", "saturday"];

/** JS `Date#getDay()` index (Sunday = 0 ... Saturday = 6) for each weekday key. */
export const WEEKDAY_TO_DOW: Record<WeekdayKey, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export const normalizeWeekendDaysFromApi = (value?: unknown): WeekendDays => {
  if (value === null || value === undefined) return null;
  if (!Array.isArray(value)) return null;
  const lower = value.map((d) => String(d).toLowerCase());
  return WEEKDAYS.filter((d) => lower.includes(d));
};

export const weekendDaysToDowSet = (days?: WeekendDays): Set<number> =>
  new Set((days ?? DEFAULT_COMPANY_WEEKEND_DAYS).map((d) => WEEKDAY_TO_DOW[d]));

export const formatWeekendDays = (days?: WeekendDays): string => {
  if (!days || days.length === 0) return "none";
  return days.map((d) => WEEKDAY_LABELS[d].slice(0, 3)).join(", ");
};

/** FormData: always send JSON so `null` (inherit) and `[]` (no weekend) survive multipart. */
export const appendWeekendDaysToFormData = (formData: FormData, days?: WeekendDays): void => {
  if (days === undefined) return;
  formData.append("weekend_days", JSON.stringify(days));
};
