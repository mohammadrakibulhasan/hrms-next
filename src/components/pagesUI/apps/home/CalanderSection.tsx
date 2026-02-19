"use client";
import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { dropdownItems } from "@/data/dropdown-data";
import CustomDropdown from "@/components/dropdown/CustomDropdown";
import { apiService } from "@/services/apiService";
import ViewEventModal from "../calendar/ViewEventModal";

const CalanderSection = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const response = await apiService.get("/tenant/holidays");
        let fetchedEvents: any[] = [];

        if (response && response.data && Array.isArray(response.data)) {
          fetchedEvents = response.data.map((holiday: any) => {
            const startDate = new Date(holiday.start_date);
            let endDate = holiday.end_date ? new Date(holiday.end_date) : null;
            
            // Add one day to end date to make FullCalendar include the end date
            if (endDate) {
              endDate.setDate(endDate.getDate() + 1);
            }
            
            return {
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
                holiday: holiday
              }
            };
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

  return (
    <>
      <style jsx global>{`
        .fc-event-title {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          cursor: pointer;
        }
        .fc-event {
          cursor: pointer;
        }
      `}</style>
      <div className="col-span-12 xxl:col-span-6">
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
              dayMaxEvents={true}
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
