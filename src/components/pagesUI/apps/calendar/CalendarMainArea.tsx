"use client"
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import FullCalendar from "@fullcalendar/react";
import React, { useState, useEffect } from "react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import AddEventModal from "./AddEventModal";
import ViewEventModal from "./ViewEventModal";
import { apiService } from "@/services/apiService";
import { toFullCalendarAllDayRange } from "@/lib/calendarHolidayRange";

const CalendarMainArea = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const response = await apiService.get("/tenant/holidays");
        let fetchedEvents: any[] = [];

        if (response && response.data && Array.isArray(response.data)) {
          fetchedEvents = response.data.flatMap((holiday: any) => {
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
        }

        // Add Friday and Saturday as weekend (background color)
        const weekendEvents = [
          {
            daysOfWeek: [5, 6], // Friday, Saturday
            display: "background",
            color: "#dc3545", // Light red background for weekends
            allDay: true
          }
        ];

        setEvents([...fetchedEvents, ...weekendEvents]);
      } catch (error) {
        console.error("Failed to fetch holidays for calendar:", error);
        // Even on error, show weekends
        setEvents([{
          daysOfWeek: [5, 6],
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

  /* Fits month grid to the screen; liquid layout avoids inner .fc-scroller (tall scrollbar). */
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
      {/* -- App side area start -- */}
      <div className="app__slide-wrapper flex min-h-0 w-full flex-1 flex-col">
        <div className="mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col px-2 sm:px-3 xl:px-4 4xl:max-w-[1320px]">
          <Breadcrumb breadTitle="Calendar" subTitle="Home" />
          <div className="grid min-h-0 flex-1 grid-cols-12">
            {/* <div className="col-span-12 flex mb-5 justify-end text-end">
            <button type="button" onClick={() => setModalOpen(true)} className="btn btn-primary">Add
              New Event</button>
          </div> */}
            <div className="col-span-12 flex min-h-0 min-w-0 flex-1 flex-col">
              <div className="card__wrapper calendar-wrapper mx-auto flex min-h-0 w-full min-w-0 flex-1 flex-col">
                <FullCalendar
                  plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
                  initialView="dayGridMonth"
                  headerToolbar={{
                    left: 'prev next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
                  }}
                  height={calendarHeight}
                  handleWindowResize={true}
                  allDayText="All-Day"
                  navLinks={true}
                  businessHours={{
                    daysOfWeek: [0, 1, 2, 3, 4], // Sunday - Thursday
                  }}
                  editable={true}
                  selectable={true}
                  events={events}
                  eventClick={handleEventClick}
                  /* true + short month cells => only 1 row fits; rest become "+N more" (often misread / misplaced on mobile) */
                  dayMaxEvents={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* -- App side area end -- */}
      {modalOpen && <AddEventModal open={modalOpen} setOpen={setModalOpen} />}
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
