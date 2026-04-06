import SummarySingleCard from "@/components/common/SummarySingleCard";
import { IAttendanceSummary } from "@/interface/table.interface";
import React from "react";
import type { AttendanceSummaryDetailKind } from "./AttendanceSummaryDetailModal";

interface AttendanceSummaryProps {
  data: IAttendanceSummary | null;
  onOpenDetail?: (kind: AttendanceSummaryDetailKind) => void;
}

/**
 * Uses a single CSS grid so cards wrap by available width.
 * Six-in-one-row only from 4xl (1801px): below that, 3×2 or 2×3 avoids clipping beside the sidebar.
 */
const AttendanceSummary = ({ data, onOpenDetail }: AttendanceSummaryProps) => {
  const totalEmp = data?.total_employee ?? 0;
  const checkedIn = data?.total_checked_in ?? data?.total_present ?? 0;
  const presentRatio =
    totalEmp > 0 ? `${checkedIn}/${totalEmp}` : String(checkedIn);

  return (
    <div
      className="col-span-12 grid min-w-0 w-full grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 4xl:grid-cols-6 mb-8 pb-1 lg:mb-10"
    >
      <SummarySingleCard
        iconClass="fa-sharp fa-regular fa-gear"
        title="Total Employee"
        value={totalEmp}
      />
      <SummarySingleCard
        iconClass="fa-light fa-badge-check"
        title="Present"
        value={presentRatio}
      />
      <SummarySingleCard
        iconClass="fa-light fa-clock"
        title="Late"
        value={data?.total_late ?? 0}
        onClick={onOpenDetail ? () => onOpenDetail("late") : undefined}
      />
      <SummarySingleCard
        iconClass="fa-regular fa-house-laptop"
        title="Work from home"
        value={data?.total_work_from_home ?? 0}
        onClick={onOpenDetail ? () => onOpenDetail("wfh") : undefined}
      />
      <SummarySingleCard
        iconClass="fa-sharp fa-regular fa-user"
        title="Half day"
        value={data?.total_half_day ?? 0}
        onClick={onOpenDetail ? () => onOpenDetail("half_day") : undefined}
      />
      <SummarySingleCard
        iconClass="fa-sharp fa-regular fa-house-person-leave"
        title="On leave"
        value={data?.total_leaves ?? 0}
        onClick={onOpenDetail ? () => onOpenDetail("leave") : undefined}
      />
    </div>
  );
};

export default AttendanceSummary;
