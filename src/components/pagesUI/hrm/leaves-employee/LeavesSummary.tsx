import React from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";

const LeavesSummary = ({ data }: { data: any }) => {
  const pool = data?.casual_pool;

  const summaryData = [
    {
      iconClass: "fa-light fa-ban",
      title: "Total Leave",
      value: data?.total_leave || 0,
      description: "",
      percentageChange: "",
      isIncrease: true,
    },
    {
      iconClass: "fa-light fa-badge-check",
      title: "Approved",
      value: data?.approved_leave || 0,
      description: "",
      percentageChange: "",
      isIncrease: false,
    },
    {
      iconClass: "fa-sharp fa-regular fa-user",
      title: "Rejected",
      value: data?.rejected_leave || 0,
      description: "",
      percentageChange: "",
      isIncrease: false,
    },
    {
      iconClass: "fa-sharp fa-regular fa-house-person-leave",
      title: "Pending",
      value: data?.pending_leave || 0,
      description: "",
      percentageChange: "",
      isIncrease: true,
    },
    ...(pool
      ? [
          {
            iconClass: "fa-light fa-calendar-days",
            title: "Casual pool used (YTD approved)",
            value: `${pool.approved_total_casual_pool_days ?? 0} d (${pool.approved_full_casual_days ?? 0} full + ${pool.approved_half_day_casual_equivalent ?? 0} from half-days)`,
            description: "",
            percentageChange: "",
            isIncrease: false,
          },
        ]
      : []),
  ];

  return (
    <>
      {summaryData.map((item, index) => (
        <div className="col-span-12 sm:col-span-6 xxl:col-span-3 min-w-0" key={index}>
          <SummarySingleCard {...item} />
        </div>
      ))}
    </>
  );
};

export default LeavesSummary;
