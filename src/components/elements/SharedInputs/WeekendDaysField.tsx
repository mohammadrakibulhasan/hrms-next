"use client";
import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  DEFAULT_COMPANY_WEEKEND_DAYS,
  WEEKDAY_LABELS,
  WEEKDAYS,
  WeekdayKey,
  formatWeekendDays,
} from "@/lib/utils/weeklySchedule";

type Props = {
  /** react-hook-form field name (value: WeekdayKey[] | null; null = inherit) */
  name?: string;
  /** e.g. "Use department (team) weekend" / "Use company default weekend" */
  inheritLabel: string;
  /** Weekend days that apply while inheriting (shown as a hint). */
  inheritedDays?: WeekdayKey[] | null;
  helpText?: string;
};

/**
 * Weekend day assignment, same idea as the weekly schedule:
 * employee setting -> department (team) setting -> company default.
 */
const WeekendDaysField = ({
  name = "weekend_days",
  inheritLabel,
  inheritedDays,
  helpText,
}: Props) => {
  const { control } = useFormContext();

  return (
    <div className="col-span-12">
      <div className="form__input-title mb-2">
        <label>Weekend Days</label>
      </div>
      <p className="text-xs text-body mb-3">
        {helpText ??
          "Days off for attendance, leave counting and reports. Weekend work days set by admin still apply."}
      </p>
      <Controller
        name={name}
        control={control}
        render={({ field }) => {
          const value = (field.value ?? null) as WeekdayKey[] | null;
          const inherit = value === null;
          const fallback = inheritedDays ?? DEFAULT_COMPANY_WEEKEND_DAYS;

          const toggleInherit = (checked: boolean) => {
            field.onChange(checked ? null : [...fallback]);
          };

          const toggleDay = (day: WeekdayKey) => {
            const current = value ?? [];
            const next = current.includes(day)
              ? current.filter((d) => d !== day)
              : [...current, day];
            field.onChange(WEEKDAYS.filter((d) => next.includes(d)));
          };

          return (
            <div className="border border-gray-200 rounded-md p-3">
              <label className="flex items-center gap-2 text-sm mb-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inherit}
                  onChange={(e) => toggleInherit(e.target.checked)}
                />
                <span>
                  {inheritLabel}
                  <span className="text-body"> ({formatWeekendDays(fallback)})</span>
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => {
                  const selected = inherit ? fallback.includes(day) : (value ?? []).includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={inherit}
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1 rounded-full border text-sm transition ${
                        selected
                          ? "bg-primary text-white border-primary"
                          : "bg-transparent border-gray-300"
                      } ${inherit ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                      aria-pressed={selected}
                    >
                      {WEEKDAY_LABELS[day]}
                    </button>
                  );
                })}
              </div>
              {!inherit && (value ?? []).length === 0 && (
                <p className="text-xs text-warning mt-2">No weekend days selected: works all 7 days.</p>
              )}
            </div>
          );
        }}
      />
    </div>
  );
};

export default WeekendDaysField;
