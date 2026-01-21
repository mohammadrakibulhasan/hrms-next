"use client";
import React from "react";
import MettingSchedule from "./MettingSchedule";
import CalanderSection from "./CalanderSection";
import OrderOverview from "./OrderOverview";
import CustomerSatisfaction from "./CustomerSatisfaction";
import UserActivity from "./UserActivity";
import DashboardDetailsCards from "./DashboardDetailsCards";
import AnnouncementTable from "./AnnouncementTable";
import { usePermission } from "@/hooks/usePermission";
import DailyStatusHeader from "./DailyStatusHeader";
import EmployeeQuickStats from "./EmployeeQuickStats";
import QuickTeamAccess from "./QuickTeamAccess";
import AdminStats from "./AdminStats";
import AdminCharts from "./AdminCharts";
import HRReminders from "./HRReminders";

import ManagerDashboardStats from "./ManagerDashboardStats";

const HomeMainArea = () => {
  const { checkPermission, hasAnyRole } = usePermission();

  const isRestrictedUser = hasAnyRole(['Employee']);
  const isManager = hasAnyRole(['Line Manager']);

  return (
    <>
      {/* -- App side area start -- */}
      <div className="app__slide-wrapper">
        <div className="grid grid-cols-12 gap-x-5 maxXs:gap-x-0">
          {!isRestrictedUser ? (
            <>
              {/* Admin / HR Dashboard */}
              <AdminStats />
              <ManagerDashboardStats />
              {!isManager && (
                <div className="col-span-6">
                  <AdminCharts />
                </div>
              )}
              <div className={`${isManager ? 'col-span-12' : 'col-span-6'}`}>
                <HRReminders />
              </div>
              <div className="col-span-12">
                {/* Add more charts here like Attendance Trends if available */}
                <CalanderSection />
              </div>
              <div className="col-span-12">
                <AnnouncementTable />
              </div>
            </>
          ) : (
            <>
              {/* Employee Dashboard */}
              <DailyStatusHeader />
              <div className="col-span-12 xl:col-span-8">
                <EmployeeQuickStats />
              </div>
              <div className="col-span-12 xl:col-span-4">
                <QuickTeamAccess />
              </div>
              <div className="col-span-12">
                <CalanderSection />
                <AnnouncementTable />
              </div>
            </>
          )}

        </div>
      </div>
      {/* -- App side area end -- */}
    </>
  );
};

export default HomeMainArea;
