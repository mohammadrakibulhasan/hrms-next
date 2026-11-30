"use client";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import FullCalendar from "@fullcalendar/react";
import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import type { ComponentRef } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import scrollGridPlugin from "@fullcalendar/scrollgrid";
import type { DatesSetArg } from "@fullcalendar/core";
import ViewEventModal from "./ViewEventModal";
import AddEventModal from "./AddEventModal";
import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import {
  toFullCalendarAllDayRange,
  holidayNamedDatesSet,
  eachYmdInHalfOpenRange,
} from "@/lib/calendarHolidayRange";
import {
  dedupeHolidaysById,
  holidaysFromByYearResponse,
  yearsTouchingRange,
} from "@/lib/calendarHolidaysFetch";
import { buildMyAttendanceFullCalendarEvents } from "@/lib/calendarAttendanceEvents";
import AttendanceStatusLegend from "@/components/pagesUI/hrm/attendance/AttendanceStatusLegend";
import { useMyWeekendDays } from "@/hooks/useMyWeekendDays";
import { weekendDaysToDowSet } from "@/lib/utils/weeklySchedule";

/** Background shading for the logged-in employee's weekend days (employee -> team -> company). */
const buildWeekendBackgroundEvents = (weekendDowList: number[]) =>
  weekendDowList.length === 0
    ? []
    : [
        {
          daysOfWeek: weekendDowList,
          display: "background" as const,
          color: "#dc3545",
          allDay: true,
        },
      ];

type DayStatusDisplay = {
  label: string;
  backgroundColor: string;
  borderColor: string;
  sourceEvent: Record<string, unknown>;
};

function eventDateKey(start: string | undefined): string | null {
  if (!start) return null;
  return String(start).split("T")[0];
}

function buildDayStatusMap(
  holidayFcEvents: any[],
  attendanceFcEvents: any[],
  announcementFcEvents: any[],
): Map<string, DayStatusDisplay> {
  const map = new Map<string, DayStatusDisplay>();

  for (const ev of announcementFcEvents) {
    const key = eventDateKey(ev.start);
    if (!key) continue;
    map.set(key, {
      label: ev.title,
      backgroundColor: ev.backgroundColor,
      borderColor: ev.borderColor,
      sourceEvent: ev,
    });
  }

  for (const ev of attendanceFcEvents) {
    const key = eventDateKey(ev.start);
    if (!key) continue;
    map.set(key, {
      label: ev.title,
      backgroundColor: ev.backgroundColor,
      borderColor: ev.borderColor,
      sourceEvent: ev,
    });
  }

  for (const ev of holidayFcEvents) {
    const startKey = eventDateKey(ev.start);
    const endKey = eventDateKey(ev.end);
    if (!startKey || !endKey) continue;
    for (const key of eachYmdInHalfOpenRange(startKey, endKey)) {
      map.set(key, {
        label: ev.title,
        backgroundColor: ev.backgroundColor,
        borderColor: ev.borderColor,
        sourceEvent: ev,
      });
    }
  }

  return map;
}

const CalendarMainArea = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });
  const { weekendDays } = useMyWeekendDays();
  const weekendDows = useMemo(() => weekendDaysToDowSet(weekendDays), [weekendDays]);
  const weekendDowList = useMemo(() => Array.from(weekendDows).sort((a, b) => a - b), [weekendDows]);
  const calendarRef = useRef<ComponentRef<typeof FullCalendar>>(null);
  const { hasAnyRole } = usePermission();
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [holidayRows, setHolidayRows] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [addEventModalOpen, setAddEventModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [mobileSelectedDate, setMobileSelectedDate] = useState<string>(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, "0");
    const d = String(today.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  });
  const attendanceYmRef = useRef<{ y: number; m: number } | null>(null);
  const holidayYearsKeyRef = useRef<string | null>(null);

  // Check if user has permission to add events (HR or Tenant Admin)
  const canAddEvents = hasAnyRole(['hr', 'tenant_admin']);

  const holidayFcEvents = useMemo(() => {
    return holidayRows.flatMap((holiday: any) => {
      const range = toFullCalendarAllDayRange(holiday);
      if (!range) return [];
      const { start: startDate, end: endDate } = range;

      return [
        {
          id: `holiday-${holiday.id}`,
          title: holiday.title || holiday.holidayName,
          start: startDate,
          end: endDate,
          allDay: true,
          backgroundColor: "#dc3545",
          borderColor: "#dc3545",
          extendedProps: {
            description: holiday.description,
            type: holiday.type,
            holiday,
          },
        },
      ];
    });
  }, [holidayRows]);

  const holidayDateSet = useMemo(
    () => holidayNamedDatesSet(holidayRows),
    [holidayRows],
  );

  const attendanceFcEvents = useMemo(
    () =>
      buildMyAttendanceFullCalendarEvents(attendanceRecords, {
        omitWeekend: true,
        omitHolidayFromAttendance: true,
        omitHolidayWhenDateIn: holidayDateSet,
      }),
    [attendanceRecords, holidayDateSet],
  );

  const announcementFcEvents = useMemo(() => {
    return announcements.map((announcement: any) => ({
      id: `announcement-${announcement.id}`,
      title: announcement.title,
      start: announcement.starts_at,
      end: announcement.expires_at,
      allDay: false,
      backgroundColor: "#10b981",
      borderColor: "#10b981",
      extendedProps: {
        description: announcement.content,
        type: 'announcement',
        priority: announcement.priority,
        target_audience: announcement.target_audience,
        announcement,
      },
    }));
  }, [announcements]);

  const dayStatusByDate = useMemo(
    () => buildDayStatusMap(holidayFcEvents, attendanceFcEvents, announcementFcEvents),
    [holidayFcEvents, attendanceFcEvents, announcementFcEvents],
  );

  const events = useMemo(() => {
    if (isMobile) {
      return [];
    }

    const consolidated = Array.from(dayStatusByDate.entries()).map(([date, status]) => ({
      id: `day-status-${date}`,
      title: status.label,
      start: date,
      allDay: true,
      backgroundColor: status.backgroundColor,
      borderColor: status.borderColor,
      extendedProps: {
        ...(status.sourceEvent.extendedProps as Record<string, unknown> | undefined),
        statusLabel: status.label,
        sourceEvent: status.sourceEvent,
      },
    }));

    return [...buildWeekendBackgroundEvents(weekendDowList), ...consolidated];
  }, [dayStatusByDate, isMobile, weekendDowList]);

  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (api && api.view.type !== "dayGridMonth") {
      api.changeView("dayGridMonth");
    }
  }, [isMobile]);

  const handleDatesSet = useCallback(async (info: DatesSetArg) => {
    const years = yearsTouchingRange(info.start, info.end);
    const yKey = years.join(",");
    if (holidayYearsKeyRef.current !== yKey) {
      holidayYearsKeyRef.current = yKey;
      try {
        const lists = await Promise.all(
          years.map((y) => apiService.get(`/tenant/holidays/by-year/${y}`)),
        );
        const rows = dedupeHolidaysById(
          lists.flatMap((res) => holidaysFromByYearResponse(res)),
        );
        setHolidayRows(rows);
      } catch (error) {
        console.error("Failed to fetch holidays by year for calendar:", error);
        setHolidayRows([]);
      }
    }

    const d = info.view.calendar.getDate();
    const cy = d.getFullYear();
    const cm = d.getMonth() + 1;
    const prev = attendanceYmRef.current;
    if (prev?.y === cy && prev?.m === cm) return;
    attendanceYmRef.current = { y: cy, m: cm };

    try {
      const params = new URLSearchParams();
      params.append("month", String(cm));
      params.append("year", String(cy));
      const response = await apiService.put(
        `/user/my-attendence?${params.toString()}`,
        {},
      );
      if (response?.success && response.data) {
        setAttendanceRecords(response.data);
      } else if (Array.isArray(response)) {
        setAttendanceRecords(response);
      } else {
        setAttendanceRecords([]);
      }
    } catch (error) {
      console.error("Failed to fetch my attendance for calendar:", error);
      setAttendanceRecords([]);
    }

    // Fetch announcements for the current month
    try {
      const startDate = new Date(cy, cm - 1, 1);
      const endDate = new Date(cy, cm, 0); // Last day of the month
      
      const queryParams = new URLSearchParams({
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
      });
      
      const response = await apiService.get(`/tenant/announcements?${queryParams.toString()}`);
      
      if (response?.success && response.data) {
        setAnnouncements(response.data);
      } else {
        setAnnouncements([]);
      }
    } catch (error) {
      console.error("Failed to fetch announcements for calendar:", error);
      setAnnouncements([]);
    }
  }, []);

  const handleEventClick = (clickInfo: any) => {
    if (clickInfo.event.display === "background") return;

    setSelectedEvent(clickInfo.event);
    setViewModalOpen(true);
  };

  const handleMobileDayClick = useCallback((date: Date) => {
    const dateStr = formatDateKey(date);
    setMobileSelectedDate(dateStr);

    const dayStatus = dayStatusByDate.get(dateStr);
    if (dayStatus) {
      setSelectedEvent(dayStatus.sourceEvent);
      setViewModalOpen(true);
    }
  }, [dayStatusByDate]);

  const formatDateKey = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const dayHeaderClassNames = useCallback(
    (arg: { date: Date }) => {
      if (!isMobile) return [];
      const dow = arg.date.getDay();
      return weekendDows.has(dow) ? ["fc-mobile-weekend-header"] : [];
    },
    [isMobile, weekendDows],
  );
  const handleDateCellClick = (date: Date) => {
    setSelectedDate(date);
    setAddEventModalOpen(true);
  };

  const handleAddEventModalClose = () => {
    setAddEventModalOpen(false);
    setSelectedDate(null);
  };

  const handleDayCellContent = (dayCellContent: any) => {
    const { date, dayNumberText, isToday, isOther } = dayCellContent;
    const dateKey = formatDateKey(date);
    const isWeekend = weekendDows.has(date.getDay());
    const isSelected = mobileSelectedDate === dateKey;
    const dayStatus = dayStatusByDate.get(dateKey);

    if (isMobile) {
      const dayClasses = [
        "fc-mobile-day-num",
        isWeekend ? "is-weekend" : "",
        isSelected ? "is-selected" : "",
        isToday && !isSelected ? "is-today" : "",
        isOther ? "is-other" : "",
      ]
        .filter(Boolean)
        .join(" ");

      return (
        <div
          className="fc-mobile-day-cell"
          onClick={(e) => {
            e.stopPropagation();
            handleMobileDayClick(date);
          }}
        >
          <div className="fc-mobile-day">
            <span className={dayClasses}>{dayNumberText.replace(/\D/g, "")}</span>
          </div>
          {dayStatus ? (
            <div
              className="fc-mobile-status-pill"
              style={{
                backgroundColor: dayStatus.backgroundColor,
                borderColor: dayStatus.borderColor,
              }}
            >
              {dayStatus.label}
            </div>
          ) : null}
        </div>
      );
    }

    return (
      <>
        <span>{dayNumberText}</span>
        {canAddEvents && (
          <button
            className="fc-day-add-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              e.nativeEvent.stopImmediatePropagation();
              handleDateCellClick(date);
              return false;
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onMouseUp={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onDoubleClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            title="Add event"
            type="button"
            style={{ pointerEvents: "auto" }}
          >
            <i className="fa-solid fa-plus"></i>
          </button>
        )}
      </>
    );
  };

  const calendarHeight = "calc(100dvh - 14rem)";

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <style jsx global>{`
        .calendar-wrapper .fc-daygrid-event.fc-daygrid-block-event,
        .calendar-wrapper .fc-daygrid-event.fc-h-event {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .calendar-wrapper .fc-daygrid-block-event .fc-event-main,
        .calendar-wrapper .fc-h-event .fc-event-main,
        .calendar-wrapper .fc-daygrid-block-event .fc-event-main-frame,
        .calendar-wrapper .fc-h-event .fc-event-main-frame {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          min-height: 100%;
        }
        .calendar-wrapper .fc-daygrid-dot-event {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
        }
        .calendar-wrapper .fc-daygrid-dot-event .fc-event-title {
          text-align: center;
        }
        .calendar-wrapper .fc-event-title {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-align: center;
          width: 100%;
          cursor: pointer;
        }
        .calendar-wrapper .fc-event {
          cursor: pointer;
        }
        .calendar-wrapper .fc-daygrid-day-number {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 4px 8px;
          position: relative;
        }
        .calendar-wrapper .fc-daygrid-day-number span {
          flex: 1;
        }
        .calendar-wrapper .fc-day-add-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border: none;
          background: #3b82f6;
          color: white;
          border-radius: 50%;
          cursor: pointer;
          font-size: 10px;
          transition: all 0.2s ease;
          opacity: 0.8;
          margin-left: 8px;
          flex-shrink: 0;
          pointer-events: auto;
          position: relative;
          z-index: 10;
        }
        .calendar-wrapper .fc-day-add-btn:hover {
          background: #2563eb;
          opacity: 1;
          transform: scale(1.1);
        }
        .calendar-wrapper .fc-daygrid-day-frame:hover .fc-day-add-btn {
          display: flex;
        }
        .calendar-wrapper .fc-daygrid-more-link {
          display: none !important;
        }
        .calendar-wrapper:not(.calendar-wrapper--mobile) .fc-daygrid-day-top {
          flex-direction: column;
          align-items: stretch;
        }
        .calendar-wrapper:not(.calendar-wrapper--mobile) .fc-daygrid-day-number {
          justify-content: flex-end;
          padding-bottom: 2px;
        }
        .calendar-wrapper:not(.calendar-wrapper--mobile) .fc-daygrid-day-events {
          margin-top: 0;
        }
        .calendar-wrapper:not(.calendar-wrapper--mobile) .fc-daygrid-event {
          margin-top: 2px;
          font-size: 11px;
        }

        .calendar-wrapper--mobile .fc-daygrid-day-events {
          display: none !important;
        }
        .calendar-wrapper--mobile .fc-daygrid-day-number {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 0;
          width: 100%;
        }
        .calendar-wrapper--mobile .fc-mobile-day-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          cursor: pointer;
        }
        .calendar-wrapper--mobile .fc-mobile-day {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
          padding: 6px 0 2px;
        }
        .calendar-wrapper--mobile .fc-mobile-day-num {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 9999px;
          font-size: 14px;
          font-weight: 500;
          line-height: 1;
          color: #111827;
        }
        .calendar-wrapper--mobile .fc-mobile-day-num.is-weekend {
          color: #dc2626;
        }
        .calendar-wrapper--mobile .fc-mobile-day-num.is-other {
          color: #9ca3af;
        }
        .calendar-wrapper--mobile .fc-mobile-day-num.is-other.is-weekend {
          color: #f87171;
        }
        .calendar-wrapper--mobile .fc-mobile-day-num.is-selected {
          background: #2563eb;
          color: #fff !important;
        }
        .calendar-wrapper--mobile .fc-mobile-day-num.is-today {
          box-shadow: inset 0 0 0 2px #2563eb;
        }
        .calendar-wrapper--mobile .fc-mobile-status-pill {
          margin: 0 2px 4px;
          width: calc(100% - 4px);
          padding: 2px 3px;
          border-radius: 4px;
          border: 1px solid transparent;
          font-size: 9px;
          font-weight: 600;
          line-height: 1.2;
          color: #fff;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .calendar-wrapper--mobile .fc-mobile-weekend-header .fc-col-header-cell-cushion {
          color: #dc2626 !important;
        }
        .calendar-wrapper--mobile .fc-daygrid-day-frame {
          min-height: 58px;
        }
        .calendar-wrapper--mobile .fc-scrollgrid,
        .calendar-wrapper--mobile .fc-scrollgrid td,
        .calendar-wrapper--mobile .fc-scrollgrid th {
          border-color: #eef2f7;
        }
        .calendar-wrapper--mobile .fc-header-toolbar {
          margin-bottom: 0.75rem !important;
        }
        .calendar-wrapper--mobile .fc-toolbar-title {
          font-size: 1rem !important;
          font-weight: 600;
        }
        .calendar-wrapper--mobile .fc-today-button,
        .calendar-wrapper--mobile .fc-dayGridMonth-button {
          display: none !important;
        }
        .calendar-wrapper--mobile .fc-day-today {
          background: transparent !important;
        }
      `}</style>
      <div className="app__slide-wrapper flex min-h-0 w-full flex-1 flex-col">
        <div className="mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col px-2 sm:px-3 xl:px-4 4xl:max-w-[1320px]">
          <Breadcrumb />
          <div className="mb-4">
            {/* <AttendanceStatusLegend title="Attendance & leave key" /> */}
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-12">
            <div className="col-span-12 flex min-h-0 min-w-0 flex-1 flex-col">
              <div
                className={`card__wrapper calendar-wrapper mx-auto flex min-h-0 w-full min-w-0 flex-1 flex-col${
                  isMobile ? " calendar-wrapper--mobile" : ""
                }`}
              >
                <FullCalendar
                  ref={calendarRef}
                  plugins={[scrollGridPlugin, dayGridPlugin, timeGridPlugin, listPlugin]}
                  initialView="dayGridMonth"
                  headerToolbar={{
                    left: "prev,next today",
                    center: "title",
                    right: "dayGridMonth",
                  }}
                  buttonText={{
                    today: "Today",
                    month: "Month",
                    week: "Week",
                    day: "Day",
                    listWeek: "Week list",
                    listMonth: "Month list",
                  }}
                  /** Keeps each day column readable; narrow viewports scroll horizontally instead of crushing columns. */
                  dayMinWidth={isMobile ? undefined : 88}
                  height={isMobile ? "auto" : calendarHeight}
                  contentHeight={isMobile ? "auto" : undefined}
                  aspectRatio={isMobile ? 1 : undefined}
                  fixedWeekCount={isMobile ? false : true}
                  handleWindowResize={true}
                  allDayText="All-Day"
                  navLinks={false}
                  hiddenDays={[]}
                  businessHours={
                    isMobile
                      ? false
                      : {
                          daysOfWeek: [0, 1, 2, 3, 4, 5, 6].filter((d) => !weekendDows.has(d)),
                        }
                  }
                  displayEventTime={!isMobile}
                  editable={false}
                  selectable={false}
                  dayHeaderClassNames={dayHeaderClassNames}
                  events={events}
                  eventClick={handleEventClick}
                  datesSet={handleDatesSet}
                  dayCellContent={handleDayCellContent}
                  dayMaxEvents={false}
                  dayMaxEventRows={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {viewModalOpen && selectedEvent && (
        <ViewEventModal
          open={viewModalOpen}
          setOpen={setViewModalOpen}
          event={selectedEvent}
        />
      )}
      {addEventModalOpen && (
        <AddEventModal
          open={addEventModalOpen}
          setOpen={handleAddEventModalClose}
          selectedDate={selectedDate}
          onEventCreated={() => {
            // Refresh holidays data when a new holiday is created
            if (holidayYearsKeyRef.current) {
              const years = holidayYearsKeyRef.current.split(',').map(Number);
              Promise.all(
                years.map((y) => apiService.get(`/tenant/holidays/by-year/${y}`))
              ).then((lists) => {
                const rows = dedupeHolidaysById(
                  lists.flatMap((res) => holidaysFromByYearResponse(res))
                );
                setHolidayRows(rows);
              }).catch((error) => {
                console.error("Failed to refresh holidays:", error);
              });
            }
            // Also refresh announcements
            const d = new Date();
            const cy = d.getFullYear();
            const cm = d.getMonth() + 1;
            const startDate = new Date(cy, cm - 1, 1);
            const endDate = new Date(cy, cm, 0);
            
            const queryParams = new URLSearchParams({
              start_date: startDate.toISOString().split('T')[0],
              end_date: endDate.toISOString().split('T')[0],
            });
            
            apiService.get(`/tenant/announcements?${queryParams.toString()}`)
              .then((response) => {
                if (response?.success && response.data) {
                  setAnnouncements(response.data);
                }
              }).catch((error) => {
                console.error("Failed to refresh announcements:", error);
              });
          }}
        />
      )}
    </div>
  );
};

export default CalendarMainArea;
