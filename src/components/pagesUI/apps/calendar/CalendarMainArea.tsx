"use client";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import FullCalendar from "@fullcalendar/react";
import React, { useState, useMemo, useCallback, useRef } from "react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import type { DatesSetArg } from "@fullcalendar/core";
import ViewEventModal from "./ViewEventModal";
import { apiService } from "@/services/apiService";
import {
  toFullCalendarAllDayRange,
  holidayNamedDatesSet,
} from "@/lib/calendarHolidayRange";
import {
  dedupeHolidaysById,
  holidaysFromByYearResponse,
  yearsTouchingRange,
} from "@/lib/calendarHolidaysFetch";
import { buildMyAttendanceFullCalendarEvents } from "@/lib/calendarAttendanceEvents";
import AttendanceStatusLegend from "@/components/pagesUI/hrm/attendance/AttendanceStatusLegend";

const weekendBackgroundEvents = [
  {
    daysOfWeek: [5, 6],
    display: "background" as const,
    color: "#dc3545",
    allDay: true,
  },
];

const CalendarMainArea = () => {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [holidayRows, setHolidayRows] = useState<any[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const attendanceYmRef = useRef<{ y: number; m: number } | null>(null);
  const holidayYearsKeyRef = useRef<string | null>(null);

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

  const events = useMemo(
    () => [...holidayFcEvents, ...weekendBackgroundEvents, ...attendanceFcEvents],
    [holidayFcEvents, attendanceFcEvents],
  );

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
  }, []);

  const handleEventClick = (clickInfo: any) => {
    if (clickInfo.event.display === "background") return;

    setSelectedEvent(clickInfo.event);
    setViewModalOpen(true);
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
      `}</style>
      <div className="app__slide-wrapper flex min-h-0 w-full flex-1 flex-col">
        <div className="mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col px-2 sm:px-3 xl:px-4 4xl:max-w-[1320px]">
          <Breadcrumb breadTitle="Calendar" subTitle="Home" />
          <div className="mb-4">
            {/* <AttendanceStatusLegend title="Attendance & leave key" /> */}
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-12">
            <div className="col-span-12 flex min-h-0 min-w-0 flex-1 flex-col">
              <div className="card__wrapper calendar-wrapper mx-auto flex min-h-0 w-full min-w-0 flex-1 flex-col">
                <FullCalendar
                  plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
                  initialView="dayGridMonth"
                  headerToolbar={{
                    left: "prev next today",
                    center: "title",
                    right: "dayGridMonth,timeGridWeek,timeGridDay,listMonth",
                  }}
                  height={calendarHeight}
                  handleWindowResize={true}
                  allDayText="All-Day"
                  navLinks={true}
                  businessHours={{
                    daysOfWeek: [0, 1, 2, 3, 4],
                  }}
                  editable={false}
                  selectable={false}
                  events={events}
                  eventClick={handleEventClick}
                  datesSet={handleDatesSet}
                  dayMaxEvents={false}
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
    </div>
  );
};

export default CalendarMainArea;
