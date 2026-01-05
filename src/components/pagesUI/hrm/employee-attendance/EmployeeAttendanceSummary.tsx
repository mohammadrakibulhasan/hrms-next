import React from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";

const EmployeeAttendanceSummary = () => {
  const attendanceData = [
    {
      iconClass: "fa-sharp fa-regular fa-clock",
      title: "Total Work Time",
      value: "39 Hrs : 54 Min",
      percentageChange: "+5.15%",
      isIncrease: true,
      description: "Than Last Month"
    },
    {
      iconClass: "fa-light fa-coffee",
      title: "Total Break Time",
      value: "05 Hrs : 55 Min",
      percentageChange: "+1.5%",
      isIncrease: false,
      description: "Than Last Month"
    },
    {
      iconClass: "fa-light fa-timer",
      title: "Overtime",
      value: "02 Hrs : 30 Min",
      percentageChange: "+2.5%",
      isIncrease: true,
      description: "Than Last Month"
    },
    {
      iconClass: "fa-sharp fa-regular fa-user-clock",
      title: "Total Leave",
      value: "03 Days",
      percentageChange: "+2.15%",
      isIncrease: true,
      description: "Than Last Month"
    }
  ];

  return (
    <>
      {attendanceData.map((item, index) => (
        <div className="col-span-12 sm:col-span-6 xxl:col-span-3" key={index}>
          <SummarySingleCard {...item} />
        </div>
      ))}
    </>
  );
};

export default EmployeeAttendanceSummary;
