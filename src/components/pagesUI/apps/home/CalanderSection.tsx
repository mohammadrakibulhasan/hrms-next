"use client";
import React from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { dropdownItems } from "@/data/dropdown-data";
import CustomDropdown from "@/components/dropdown/CustomDropdown";

const CalanderSection = () => {
  return (
    <>
      <div className="col-span-12 xxl:col-span-6">
        <div className="card__wrapper">
          <div className="card__title-wrap flex items-center justify-between mb-5">
            <h5 className="card__heading-title">Calender</h5>
            <CustomDropdown items={dropdownItems} />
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
              weekends={true}
              height={"auto"}
              contentHeight={"auto"}
              aspectRatio={2}
              dayMaxEvents={true}
              handleWindowResize={true}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default CalanderSection;
