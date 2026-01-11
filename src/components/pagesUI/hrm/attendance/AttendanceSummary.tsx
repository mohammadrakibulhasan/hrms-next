import SummarySingleCard from "@/components/common/SummarySingleCard";
import { IAttendanceSummary } from "@/interface/table.interface";
import React from "react";

interface AttendanceSummaryProps {
  data: IAttendanceSummary | null;
}

const AttendanceSummary = ({ data }: AttendanceSummaryProps) => {
  return (
    <>
      <div className="col-span-12 sm:col-span-6 xxl:col-span-3">
        <SummarySingleCard
          iconClass="fa-sharp fa-regular fa-gear"
          title="Total Employee"
          value={data?.total_employee || 0}
          description="Than Last Month"
          percentageChange={`${data?.total_employee_diff || 0}%`}
          isIncrease={(data?.total_employee_diff || 0) >= 0}
        />
      </div>
      <div className="col-span-12 sm:col-span-6 xxl:col-span-3">
        <SummarySingleCard
          iconClass="fa-light fa-badge-check"
          title="Total Present"
          value={data?.total_present || 0}
          description="Than Last Month"
          percentageChange={`${data?.total_present_diff || 0}%`}
          isIncrease={(data?.total_present_diff || 0) >= 0}
        />
      </div>
      <div className="col-span-12 sm:col-span-6 xxl:col-span-3">
        <SummarySingleCard
          iconClass="fa-sharp fa-regular fa-user"
          title="Total Half Day"
          value={data?.total_half_day || 0}
          description="Than Last Month"
          percentageChange={`${data?.total_half_day_diff || 0}%`}
          isIncrease={(data?.total_half_day_diff || 0) >= 0}
        />
      </div>
      <div className="col-span-12 sm:col-span-6 xxl:col-span-3">
        <SummarySingleCard
          iconClass="fa-sharp fa-regular fa-house-person-leave"
          title="On Leave Employee"
          value={data?.total_leaves || 0}
          description="Than Last Month"
          percentageChange={`${data?.total_leaves_diff || 0}%`}
          isIncrease={(data?.total_leaves_diff || 0) >= 0}
        />
      </div>
    </>
  );
};

export default AttendanceSummary;
