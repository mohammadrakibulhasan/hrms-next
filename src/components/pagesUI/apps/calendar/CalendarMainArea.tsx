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
          fetchedEvents = response.data.map((holiday: any) => {
            const startDate = new Date(holiday.start_date);
            let endDate = holiday.end_date ? new Date(holiday.end_date) : null;
            
            // Add one day to end date to make FullCalendar include the end date
            if (endDate) {
              endDate.setDate(endDate.getDate() + 1);
            }

            console.log("holiday", holiday);
            console.log("startDate", startDate);
            console.log("endDate", endDate);
            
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
      {/* -- App side area start -- */}
      <div className="app__slide-wrapper">
        <Breadcrumb breadTitle="Calendar" subTitle="Home" />
        <div className="grid grid-cols-12">
          {/* <div className="col-span-12 flex mb-5 justify-end text-end">
            <button type="button" onClick={() => setModalOpen(true)} className="btn btn-primary">Add
              New Event</button>
          </div> */}
          <div className="col-span-12">
            <div className="card__wrapper">
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                  left: 'prev next today',
                  center: 'title',
                  right: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
                }}
                allDayText="All-Day"
                navLinks={true}
                businessHours={{
                  daysOfWeek: [0, 1, 2, 3, 4], // Sunday - Thursday
                }}
                editable={true}
                selectable={true}
                events={events}
                eventClick={handleEventClick}
                dayMaxEvents={true}
              />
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
    </>
  );
};

export default CalendarMainArea;
