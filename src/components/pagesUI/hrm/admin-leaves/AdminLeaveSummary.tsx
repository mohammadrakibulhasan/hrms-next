import React from "react";
import SummarySingleCard from "@/components/common/SummarySingleCard";

interface AdminLeaveSummaryProps {
  data: any;
  /** Lowercase: pending | approved | rejected | "" */
  activeStatus?: string;
  /** When true, list is filtered by “on leave today”, not by status — no status card is active. */
  onLeaveTodayMode?: boolean;
}

const AdminLeaveSummary: React.FC<AdminLeaveSummaryProps> = ({
  data,
  activeStatus = "",
  onLeaveTodayMode = false,
}) => {
  const s = activeStatus.toLowerCase();
  const totalIsActive = !s && !onLeaveTodayMode;

  const leaveData = [
    {
      iconClass: "fa-light fa-ban",
      title: "Total Leave",
      value: data?.total_leave ?? 0,
      href: "/admin-leaves",
      isActive: totalIsActive,
    },
    {
      iconClass: "fa-light fa-badge-check",
      title: "Approved",
      value: data?.approved_leave ?? 0,
      href: "/admin-leaves?status=approved",
      isActive: s === "approved",
    },
    {
      iconClass: "fa-sharp fa-regular fa-user",
      title: "Rejected",
      value: data?.rejected_leave ?? 0,
      href: "/admin-leaves?status=rejected",
      isActive: s === "rejected",
    },
    {
      iconClass: "fa-sharp fa-regular fa-house-person-leave",
      title: "Pending",
      value: data?.pending_leave ?? 0,
      href: "/admin-leaves?status=pending",
      isActive: s === "pending",
    },
  ];

  return (
    <div className="col-span-12 mb-6 grid min-w-0 w-full grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:mb-8">
      {leaveData.map((item, index) => {
        const { href, isActive, ...card } = item;
        return (
          <SummarySingleCard
            key={`${item.title}-${index}`}
            {...card}
            href={href}
            isActive={isActive}
          />
        );
      })}
    </div>
  );
};

export default AdminLeaveSummary;
