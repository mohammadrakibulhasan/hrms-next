"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import type { DatesSetArg, EventClickArg } from "@fullcalendar/core";
import AttendanceStatusLegend from "../../hrm/attendance/AttendanceStatusLegend";
import { buildMyAttendanceFullCalendarEvents } from "@/lib/calendarAttendanceEvents";
import {
  extractAttendanceDayDetails,
  type CalendarLeaveDetails,
  type CalendarMeetingDetails,
} from "@/lib/calendarAttendanceEventDetails";
import { AttendanceDayDetailSections } from "@/components/pagesUI/apps/calendar/AttendanceDayDetailSections";
import { parseCalendarDay } from "@/lib/calendarHolidayRange";

export type MyAttendanceCalendarProps = {
  attendanceData: any[];
  loading?: boolean;
  year: number;
  month: number;
  onMonthChange: (year: number, month: number) => void;
};

type SelectedDay = {
  dateStr: string;
  title: string;
  checkIn?: string | null;
  checkOut?: string | null;
  location?: string | null;
  leave?: CalendarLeaveDetails | null;
  wfh?: CalendarLeaveDetails | null;
  meeting?: CalendarMeetingDetails | null;
};

const MONTH_OPTIONS = [
  { value: 1, label: "Jan" },
  { value: 2, label: "Feb" },
  { value: 3, label: "Mar" },
  { value: 4, label: "Apr" },
  { value: 5, label: "May" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Jul" },
  { value: 8, label: "Aug" },
  { value: 9, label: "Sep" },
  { value: 10, label: "Oct" },
  { value: 11, label: "Nov" },
  { value: 12, label: "Dec" },
];

function formatMonthYear(y: number, m: number) {
  return new Date(y, m - 1, 1).toLocaleString(undefined, { month: "long", year: "numeric" });
}

function buildYearList(centerYear: number) {
  const yNow = new Date().getFullYear();
  const lo = Math.min(centerYear, yNow) - 10;
  const hi = Math.max(centerYear, yNow) + 3;
  const out: number[] = [];
  for (let y = lo; y <= hi; y += 1) out.push(y);
  return out;
}

function formatSelectedDayLongDate(dateStr: string): string {
  const d = parseCalendarDay(dateStr.split("T")[0]);
  if (!d || Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatAttendanceLocationLabel(loc: string): string {
  const t = loc.toLowerCase();
  if (t === "office") return "Office";
  if (t === "remote") return "Remote";
  return loc;
}

const MyAttendanceCalendar = ({
  attendanceData,
  loading,
  year,
  month,
  onMonthChange,
}: MyAttendanceCalendarProps) => {
  const [selected, setSelected] = useState<SelectedDay | null>(null);
  const [monthYearPickerOpen, setMonthYearPickerOpen] = useState(false);
  const [pickerDraftYear, setPickerDraftYear] = useState(year);
  const lastNavRef = useRef<{ y: number; m: number } | null>(null);
  const calendarRef = useRef<ComponentRef<typeof FullCalendar>>(null);
  const calendarShellRef = useRef<HTMLDivElement>(null);

  const pickerYears = useMemo(() => buildYearList(pickerDraftYear), [pickerDraftYear]);

  useEffect(() => {
    if (monthYearPickerOpen) setPickerDraftYear(year);
  }, [monthYearPickerOpen, year]);

  useEffect(() => {
    if (!monthYearPickerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMonthYearPickerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [monthYearPickerOpen]);

  const events = useMemo(
    () => buildMyAttendanceFullCalendarEvents(attendanceData),
    [attendanceData],
  );

  const handleDatesSet = useCallback(
    (info: DatesSetArg) => {
      const d = info.view.calendar.getDate();
      const cy = d.getFullYear();
      const cm = d.getMonth() + 1;
      const prev = lastNavRef.current;
      if (prev?.y === cy && prev?.m === cm) return;
      lastNavRef.current = { y: cy, m: cm };
      onMonthChange(cy, cm);
    },
    [onMonthChange],
  );

  const handleEventClick = useCallback((info: EventClickArg) => {
    const props = info.event.extendedProps as {
      statusLabel?: string;
      checkIn?: string | null;
      checkOut?: string | null;
      location?: string | null;
      record?: Record<string, unknown>;
    };
    const details = extractAttendanceDayDetails(props.record);
    setSelected({
      dateStr: info.event.startStr,
      title: props.statusLabel ?? String(info.event.title),
      checkIn: props.checkIn ?? null,
      checkOut: props.checkOut ?? null,
      location: props.location ?? null,
      leave: details.leave,
      wfh: details.wfh,
      meeting: details.meeting,
    });
  }, []);

  const toggleMonthYearPicker = useCallback(() => {
    setMonthYearPickerOpen((was) => !was);
  }, []);

  const customButtons = useMemo(
    () => ({
      attendanceNavTitle: {
        text: "\u00a0",
        click: toggleMonthYearPicker,
      },
    }),
    [toggleMonthYearPicker],
  );

  const initialDate = useMemo(() => new Date(year, month - 1, 1), [year, month]);

  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (!api) return;
    const cur = api.getDate();
    const cy = cur.getFullYear();
    const cm = cur.getMonth() + 1;
    if (cy === year && cm === month) return;
    api.gotoDate(new Date(year, month - 1, 1));
  }, [year, month]);

  /** FullCalendar only reads custom button `text` at init; keep toolbar label in sync. */
  useEffect(() => {
    const root = calendarShellRef.current;
    if (!root) return;
    const btn = root.querySelector("button.fc-attendanceNavTitle-button");
    if (!(btn instanceof HTMLButtonElement)) return;
    btn.textContent = formatMonthYear(year, month);
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", monthYearPickerOpen ? "true" : "false");
  }, [year, month, monthYearPickerOpen]);

  const pickMonth = (m: number) => {
    onMonthChange(pickerDraftYear, m);
    setMonthYearPickerOpen(false);
  };

  return (
    <>
      <style jsx global>{`
        .my-attendance-calendar .fc-daygrid-event.fc-daygrid-block-event,
        .my-attendance-calendar .fc-daygrid-event.fc-h-event {
          display: flex;
          align-items: center;
        }
        .my-attendance-calendar .fc-daygrid-block-event .fc-event-main,
        .my-attendance-calendar .fc-h-event .fc-event-main {
          padding: 2px 4px;
        }
        .my-attendance-calendar .fc-event-title {
          font-size: 12px;
          font-weight: 500;
          line-height: 1.25;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .my-attendance-calendar .fc-daygrid-day-frame {
          min-height: 88px;
        }
        .my-attendance-calendar .fc-attendanceNavTitle-button {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          font-size: 1.125rem;
          font-weight: 600;
          line-height: 1.3;
          padding: 0.35rem 0.6rem !important;
          border-radius: 0.375rem !important;
          color: inherit;
          cursor: pointer;
          opacity: 1;
          text-transform: none;
        }
        .my-attendance-calendar .fc-attendanceNavTitle-button:hover {
          background: rgba(148, 163, 184, 0.15) !important;
        }
        .dark .my-attendance-calendar .fc-attendanceNavTitle-button:hover {
          background: rgba(255, 255, 255, 0.08) !important;
        }
        .my-attendance-calendar .fc-attendanceNavTitle-button:focus-visible {
          outline: 2px solid var(--fc-button-bg-color, #6c5ffc);
          outline-offset: 2px;
        }
      `}</style>

      <div className="col-span-12">
        <div className="card__wrapper">
          {/* <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h5 className="card__heading-title mb-0">My Attendance Calendar</h5>
            {loading ? (
              <span className="text-sm text-muted">Updating…</span>
            ) : null}
          </div>
          <div className="mb-5">
            <AttendanceStatusLegend title="Key" />
          </div> */}

          <div ref={calendarShellRef} className="calendar-wrapper my-attendance-calendar relative min-w-0">
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin]}
              customButtons={customButtons}
              initialDate={initialDate}
              initialView="dayGridMonth"
              headerToolbar={{
                left: "prev,next today",
                center: "attendanceNavTitle",
                right: "dayGridMonth,timeGridWeek,timeGridDay",
              }}
              buttonText={{
                today: "Today",
                month: "Month",
                week: "Week",
                day: "Day",
              }}
              events={events}
              weekends={true}
              height="auto"
              contentHeight="auto"
              aspectRatio={1.55}
              dayMaxEvents={3}
              moreLinkText={(n) => `+${n} more`}
              displayEventTime={false}
              datesSet={handleDatesSet}
              eventClick={handleEventClick}
              editable={false}
              selectable={false}
            />
          </div>
        </div>
      </div>

      {monthYearPickerOpen ? (
        <>
          <div
            className="fixed inset-0 z-[1550] bg-black/20"
            aria-hidden
            onClick={() => setMonthYearPickerOpen(false)}
          />
          <div
            className="fixed left-1/2 top-[max(5rem,15vh)] z-[1560] w-[min(100vw-2rem,20rem)] -translate-x-1/2 rounded-xl border border-borderLightest bg-card p-4 shadow-xl dark:border-white/10 dark:bg-card-dark"
            role="dialog"
            aria-label="Choose month and year"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3">
              <label htmlFor="my-attendance-picker-year" className="mb-1 block text-xs font-medium text-muted">
                Year
              </label>
              <select
                id="my-attendance-picker-year"
                className="w-full rounded-md border border-borderLightest bg-bgLightest/80 px-3 py-2 text-sm text-title dark:border-white/15 dark:bg-white/5 dark:text-title-dark"
                value={pickerDraftYear}
                onChange={(e) => setPickerDraftYear(parseInt(e.target.value, 10))}
              >
                {pickerYears.map((yOpt) => (
                  <option key={yOpt} value={yOpt}>
                    {yOpt}
                  </option>
                ))}
              </select>
            </div>
            <p className="mb-2 text-xs text-muted">Month</p>
            <div className="grid grid-cols-3 gap-2">
              {MONTH_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`rounded-lg border px-2 py-2.5 text-center text-sm font-medium transition ${
                    opt.value === month && pickerDraftYear === year
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-borderLightest bg-bgLightest/50 text-title hover:bg-bgLightest dark:border-white/10 dark:bg-white/5 dark:text-title-dark dark:hover:bg-white/10"
                  }`}
                  onClick={() => pickMonth(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {selected ? (
        <div
          className="fixed inset-0 z-[1600] flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="my-attendance-day-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-[500px] overflow-hidden rounded-[10px] border border-borderLightest bg-card shadow-lg dark:border-white/10 dark:bg-card-dark"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative border-b border-borderLightest bg-card p-5 pb-3 dark:border-white/10 dark:bg-card-dark">
              <div className="flex items-start justify-between gap-3 pr-8">
                <h2
                  id="my-attendance-day-title"
                  className="break-words text-xl font-bold leading-tight text-title dark:text-title-dark"
                >
                  {selected.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="absolute right-4 top-4 p-1 text-muted transition-colors hover:text-title dark:hover:text-title-dark"
                  aria-label="Close"
                >
                  <i className="fa-solid fa-xmark text-xl" aria-hidden />
                </button>
              </div>
            </div>
            <div className="common-scrollbar max-h-[80vh] overflow-y-auto p-6 pt-4">
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="mt-1 w-6 flex-shrink-0 text-center text-muted">
                    <i className="fa-regular fa-calendar text-lg" aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <h3 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">Date</h3>
                    <p className="font-medium text-title dark:text-title-dark">
                      {formatSelectedDayLongDate(selected.dateStr)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="mt-1 w-6 flex-shrink-0 text-center text-muted">
                    <i className="fa-solid fa-user-check text-lg" aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <h3 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">Status</h3>
                    <p className="font-medium text-title dark:text-title-dark">{selected.title}</p>
                  </div>
                </div>
                {selected.checkIn ? (
                  <div className="flex items-start gap-4">
                    <div className="mt-1 w-6 flex-shrink-0 text-center text-muted">
                      <i className="fa-regular fa-clock text-lg" aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <h3 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">Check-in</h3>
                      <p className="font-medium text-title dark:text-title-dark">{selected.checkIn}</p>
                    </div>
                  </div>
                ) : null}
                {selected.checkOut ? (
                  <div className="flex items-start gap-4">
                    <div className="mt-1 w-6 flex-shrink-0 text-center text-muted">
                      <i className="fa-regular fa-clock text-lg" aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <h3 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">Check-out</h3>
                      <p className="font-medium text-title dark:text-title-dark">{selected.checkOut}</p>
                    </div>
                  </div>
                ) : null}
                {selected.location ? (
                  <div className="flex items-start gap-4">
                    <div className="mt-1 w-6 flex-shrink-0 text-center text-muted">
                      <i className="fa-solid fa-location-dot text-lg" aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <h3 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">Location</h3>
                      <p className="font-medium capitalize text-title dark:text-title-dark">
                        {formatAttendanceLocationLabel(String(selected.location))}
                      </p>
                    </div>
                  </div>
                ) : null}
                <AttendanceDayDetailSections
                  leave={selected.leave}
                  wfh={selected.wfh}
                  meeting={selected.meeting}
                  variant="dashboard"
                />
              </div>
              <div className="mt-8 border-t border-borderLightest pt-4 text-end dark:border-white/10">
                <button type="button" className="btn btn-primary" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default MyAttendanceCalendar;
