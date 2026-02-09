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
      value: data?.total_leave || "0",
      description: "",
      percentageChange: "",
      isIncrease: true,
    },
    {
      iconClass: "fa-light fa-badge-check",
      title: "Approved",
      value: data?.approved_leave || "0",
      description: "",
      percentageChange: "",
      isIncrease: false,
    },
    {
      iconClass: "fa-sharp fa-regular fa-user",
      title: "Rejected",
      value: data?.rejected_leave || "0",
      description: "",
      percentageChange: "",
      isIncrease: false,
    },
    {
      iconClass: "fa-sharp fa-regular fa-house-person-leave",
      title: "Pending",
      value: data?.pending_leave || "0",
      description: "",
      percentageChange: "",
      isIncrease: true,
    },
  ];

  return (
    <>
      {leaveData.map((item, index) => (
        <div className="col-span-12 sm:col-span-6 xxl:col-span-3" key={index}>
          <SummarySingleCard {...item} />
        </div>
      ))}
    </>
  );
};

export default AdminLeaveSummary;
