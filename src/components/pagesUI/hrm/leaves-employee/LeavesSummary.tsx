import React from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";

type SummaryItem = {
  iconClass: string;
  title: string;
  value: string | number;
  valueSubline?: string;
};

const LeavesSummary = ({ data }: { data: any }) => {
  const pool = data?.casual_pool;

  const summaryData: SummaryItem[] = [
    {
      iconClass: "fa-light fa-ban",
      title: "Total Leave",
      value: data?.total_leave ?? 0,
    },
    {
      iconClass: "fa-light fa-badge-check",
      title: "Approved",
      value: data?.approved_leave ?? 0,
    },
    {
      iconClass: "fa-sharp fa-regular fa-user",
      title: "Rejected",
      value: data?.rejected_leave ?? 0,
    },
    {
      iconClass: "fa-sharp fa-regular fa-house-person-leave",
      title: "Pending",
      value: data?.pending_leave ?? 0,
    },
  ];

  // if (pool) {
  //   const total = pool.approved_total_casual_pool_days ?? 0;
  //   const full = pool.approved_full_casual_days ?? 0;
  //   const halfEq = pool.approved_half_day_casual_equivalent ?? 0;
  //   summaryData.push({
  //     iconClass: "fa-light fa-calendar-days",
  //     title: "Casual pool",
  //     value: `${total} d`,
  //     valueSubline: `${full} full day(s) · ${halfEq} from half-days`,
  //   });
  // }

  return (
    <div className="col-span-12 mb-6 grid min-w-0 w-full grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 xxxl:grid-cols-5 lg:mb-8">
      {summaryData.map((item, index) => (
        <SummarySingleCard key={`${item.title}-${index}`} {...item} />
      ))}
    </div>
  );
};

export default LeavesSummary;
