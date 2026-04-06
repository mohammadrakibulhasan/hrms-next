import React from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";

interface AdminLeaveSummaryProps {
  data: any;
}

const AdminLeaveSummary: React.FC<AdminLeaveSummaryProps> = ({ data }) => {
  const leaveData = [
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

  return (
    <div className="col-span-12 mb-6 grid min-w-0 w-full grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:mb-8">
      {leaveData.map((item, index) => (
        <SummarySingleCard key={`${item.title}-${index}`} {...item} />
      ))}
    </div>
  );
};

export default AdminLeaveSummary;
