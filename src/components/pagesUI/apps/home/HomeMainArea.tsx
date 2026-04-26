"use client";
import React, { useEffect, useState } from "react";
import CalanderSection from "./CalanderSection";
import AnnouncementTable from "./AnnouncementTable";
import { usePermission } from "@/hooks/usePermission";
import DailyStatusHeader from "./DailyStatusHeader";
import EmployeeQuickStats from "./EmployeeQuickStats";
import QuickTeamAccess from "./QuickTeamAccess";
import AdminStats from "./AdminStats";
import AdminCharts from "./AdminCharts";
import HRReminders from "./HRReminders";
import { apiService } from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";
import { isCheckedInFromDayRow } from "@/lib/todayAttendance";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

import ManagerDashboardStats from "./ManagerDashboardStats";
import DashboardLeavesOverview from "./DashboardLeavesOverview";

const HomeMainArea = () => {
  // console.log("Home Main Area");
  const { user } = useAuth();
  const { hasAnyRole } = usePermission();
  const showLeaveOverview = hasAnyRole([
    "Super Admin",
    "Tenant Admin",
    "HR",
    "Line Manager",
    "Team Lead",
  ]);
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  /** After the first fetch settles (success or error) so the header can avoid guessing “late” before data exists. */
  const [attendanceReady, setAttendanceReady] = useState(false);
  const fetchAttendance = async () => {
    try {
      const todayStr = todayYmdDhaka();
      const [yStr, mStr] = todayStr.split("-");
      const year = Number(yStr);
      const month = Number(mStr);
      const response = await apiService.put(
        `/user/my-attendence?year=${year}&month=${month}`,
        {},
      );
      const data = response?.data || [];
      const todayRecord = data.find((record: any) => record.date === todayStr);

      setAttendanceData(todayRecord);
      setIsCheckedIn(isCheckedInFromDayRow(todayRecord));
    } catch (error) {
      console.error("Failed to fetch attendance:", error);
    } finally {
      setAttendanceReady(true);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    setAttendanceReady(false);
    void fetchAttendance();
  }, [user?.id]);

  const isRestrictedUser = hasAnyRole(['Employee']);
  const isManager = hasAnyRole(['Line Manager']);
  const notAdmin = !hasAnyRole(['Tenant Admin', 'Super Admin']);
  const isOrgAdmin = hasAnyRole(['Tenant Admin', 'Super Admin']);

  const [dashboardDateLabel, setDashboardDateLabel] = useState('');
  useEffect(() => {
    setDashboardDateLabel(
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    );
  }, []);

  return (
    <>
      {/* -- App side area start -- */}
      <div className="app__slide-wrapper">
        {/* Cap width on large monitors so layout matches ~1199–1200px “small desktop” proportions */}
        <div className="mx-auto w-full min-w-0 max-w-[1200px] px-3 sm:px-4 md:px-5 xl:px-6 4xl:max-w-[1320px]">
        <div className="grid grid-cols-12 gap-x-4 gap-y-5 sm:gap-x-5 sm:gap-y-6 maxXs:gap-x-0">
          {!isRestrictedUser ? (
            <>
              {/* Admin / HR Dashboard */}
              {isOrgAdmin ? (
                <div className="col-span-12 min-w-0">
                  <header className="rounded-xl border border-borderLightest bg-card/90 px-4 py-4 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-card-dark/90 sm:px-6 sm:py-5">
                    <h1 className="text-lg font-semibold tracking-tight text-title dark:text-title-dark sm:text-xl">
                      Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-muted">
                      {dashboardDateLabel || '\u00a0'}
                    </p>
                  </header>
                </div>
              ) : null}
              {notAdmin && (
                <>
                  <DailyStatusHeader
                    isCheckedIn={isCheckedIn}
                    attendanceData={attendanceData}
                    attendanceReady={attendanceReady}
                  />
                  <div className="col-span-12 min-w-0 xxl:col-span-7">
                    <EmployeeQuickStats
                      isCheckedInProp={isCheckedIn}
                      todayAttendanceProp={attendanceData}
                      refetchAttendance={fetchAttendance}
                    />
                  </div>
                  <div className="col-span-12 min-w-0 xxl:col-span-5">
                    <QuickTeamAccess />
                  </div>
                </>
              )}
              <div className="col-span-12 grid grid-cols-12 gap-x-4 gap-y-4 sm:gap-x-5 sm:gap-y-5">
                <AdminStats />
                <ManagerDashboardStats />
              </div>
              {showLeaveOverview ? (
                <div className="col-span-12 min-w-0">
                  <DashboardLeavesOverview />
                </div>
              ) : null}
              {isManager ? (
                <div className="col-span-12 min-w-0">
                  <HRReminders />
                </div>
              ) : (
                <div className="col-span-12 min-w-0">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch lg:gap-x-5">
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:w-0 lg:basis-1/2">
                      <AdminCharts />
                    </div>
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:w-0 lg:basis-1/2">
                      <HRReminders />
                    </div>
                  </div>
                </div>
              )}
              <div className="col-span-12">
                {/* Add more charts here like Attendance Trends if available */}
                {/* <CalanderSection /> */}
              </div>
              <div className="col-span-12">
                <AnnouncementTable />
              </div>
            </>
          ) : (
            <>
              {/* Employee Dashboard */}
              <DailyStatusHeader
                isCheckedIn={isCheckedIn}
                attendanceData={attendanceData}
                attendanceReady={attendanceReady}
              />
              <div className="col-span-12 min-w-0 xxl:col-span-7">
                <EmployeeQuickStats
                  isCheckedInProp={isCheckedIn}
                  todayAttendanceProp={attendanceData}
                  refetchAttendance={fetchAttendance}
                />
              </div>
              <div className="col-span-12 min-w-0 xxl:col-span-5">
                <QuickTeamAccess />
              </div>
              {showLeaveOverview ? (
                <div className="col-span-12 min-w-0">
                  <DashboardLeavesOverview />
                </div>
              ) : null}
              <div className="col-span-12">
                {/* <CalanderSection /> */}
                <AnnouncementTable />
              </div>
            </>
          )}

        </div>
        </div>
      </div>
      {/* -- App side area end -- */}
    </>
  );
};

export default HomeMainArea;
