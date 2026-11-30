"use client";
import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { dropdownItems } from "@/data/dropdown-data";
import CustomDropdown from "@/components/dropdown/CustomDropdown";
import { apiService } from "@/services/apiService";
import ViewEventModal from "../calendar/ViewEventModal";
import { toFullCalendarAllDayRange } from "@/lib/calendarHolidayRange";
import {
  dedupeHolidaysById,
  holidaysFromByYearResponse,
} from "@/lib/calendarHolidaysFetch";
import { loadMyWeekendDays } from "@/hooks/useMyWeekendDays";
import { weekendDaysToDowSet } from "@/lib/utils/weeklySchedule";

const CalanderSection = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  useEffect(() => {
    const fetchHolidays = async () => {
      // Employee -> team -> company weekend days
      const { weekendDays } = await loadMyWeekendDays();
      const weekendDowList = Array.from(weekendDaysToDowSet(weekendDays)).sort((a, b) => a - b);
      try {
        const y = new Date().getFullYear();
        const [resA, resB] = await Promise.all([
          apiService.get(`/tenant/holidays/by-year/${y}`),
          apiService.get(`/tenant/holidays/by-year/${y + 1}`),
        ]);
        const holidayRows = dedupeHolidaysById([
          ...holidaysFromByYearResponse(resA),
          ...holidaysFromByYearResponse(resB),
        ]);

        const fetchedEvents: any[] = holidayRows.flatMap((holiday: any) => {
          const range = toFullCalendarAllDayRange(holiday);
          if (!range) return [];
          const { start: startDate, end: endDate } = range;

          return [
            {
              id: holiday.id,
              title: holiday.title || holiday.holidayName,
              start: startDate,
              end: endDate,
              allDay: true,
              backgroundColor: "#dc3545", // Red for holidays
              borderColor: "#dc3545",
              extendedProps: {
                description: holiday.description,
                type: holiday.type,
                holiday: holiday,
              },
            },
          ];
        });

        // Employee's weekend days (background color)
        const weekendEvents = weekendDowList.length === 0 ? [] : [
          {
            daysOfWeek: weekendDowList,
            display: "background",
            color: "#dc3545", // Light red background for weekends
            allDay: true
          }
        ];

        setEvents([...fetchedEvents, ...weekendEvents]);
      } catch (error) {
        console.error("Failed to fetch holidays for calendar:", error);
        // Even on error, show weekends
        setEvents(weekendDowList.length === 0 ? [] : [{
          daysOfWeek: weekendDowList,
          display: "background",
          color: "#dc3545",
          allDay: true
        }]);
      }
    };

    fetchHolidays();
  }, []);

  const handleEventClick = (clickInfo: any) => {
    // Prevent clicking on background events (weekends)
    if (clickInfo.event.display === 'background') return;

    setSelectedEvent(clickInfo.event);
    setViewModalOpen(true);
  };

  return (
    <>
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
      <div className="col-span-12">
        <div className="card__wrapper">
          <div className="card__title-wrap flex items-center justify-between mb-5">
            <h5 className="card__heading-title">Calendar</h5>
            {/* <CustomDropdown items={dropdownItems} /> */}
          </div>
          <div className="calendar-wrapper">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: "prev,next",
                center: "title",
                right: "dayGridMonth,timeGridWeek,timeGridDay",
              }}
              allDayText="All-Day"
              events={events}
              weekends={true}
              businessHours={{
                daysOfWeek: [0, 1, 2, 3, 4], // Sunday - Thursday
              }}
              height={"auto"}
              contentHeight={"auto"}
              aspectRatio={2}
              /* Avoid "+N more" when month cells are short (mobile): hides real events behind a link */
              dayMaxEvents={false}
              handleWindowResize={true}
              eventClick={handleEventClick}
            />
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
    </>
  );
};

export default CalanderSection;
