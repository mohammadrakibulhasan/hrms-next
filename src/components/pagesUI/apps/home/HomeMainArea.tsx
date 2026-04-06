"use client";
import React, { useEffect, useState } from "react";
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
import { apiService } from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";
import { isCheckedInFromDayRow } from "@/lib/todayAttendance";

import ManagerDashboardStats from "./ManagerDashboardStats";
import DashboardLeavesOverview from "./DashboardLeavesOverview";

const HomeMainArea = () => {
  const { user } = useAuth();
  const { checkPermission, hasAnyRole } = usePermission();
  const showLeaveOverview = hasAnyRole([
    "Super Admin",
    "Tenant Admin",
    "HR",
    "Line Manager",
    "Team Lead",
  ]);
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [loadingAttendance, setLoadingAttendance] = useState(true);

  const fetchAttendance = async () => {
    try {
      setLoadingAttendance(true);
      const todayStr = new Date().toLocaleDateString('en-CA');
      const response = await apiService.put('/user/my-attendence', {});
      const data = response?.data || [];
      const todayRecord = data.find((record: any) => record.date === todayStr);

      setAttendanceData(todayRecord);
      setIsCheckedIn(isCheckedInFromDayRow(todayRecord));
    } catch (error) {
      console.error("Failed to fetch attendance:", error);
    } finally {
      setLoadingAttendance(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAttendance();
    }
  }, [user]);

  const isRestrictedUser = hasAnyRole(['Employee']);
  const isManager = hasAnyRole(['Line Manager']);
  const notAdmin = !hasAnyRole(['Tenant Admin', 'Super Admin']);

  return (
    <>
      {/* -- App side area start -- */}
      <div className="app__slide-wrapper">
        <div className="grid grid-cols-12 gap-x-5 gap-y-6 maxXs:gap-x-0">
          {!isRestrictedUser ? (
            <>
              {/* Admin / HR Dashboard */}
              {notAdmin && (
                <>
                  <DailyStatusHeader
                    isCheckedIn={isCheckedIn}
                    attendanceData={attendanceData}
                  />
                  <div className="col-span-12 min-w-0 xl:col-span-7">
                    <EmployeeQuickStats
                      isCheckedInProp={isCheckedIn}
                      todayAttendanceProp={attendanceData}
                      refetchAttendance={fetchAttendance}
                    />
                  </div>
                  <div className="col-span-12 min-w-0 xl:col-span-5">
                    <QuickTeamAccess />
                  </div>
                </>
              )}
              {showLeaveOverview ? (
                <div className="col-span-12 min-w-0">
                  <DashboardLeavesOverview />
                </div>
              ) : null}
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
              <DailyStatusHeader
                isCheckedIn={isCheckedIn}
                attendanceData={attendanceData}
              />
              <div className="col-span-12 min-w-0 xl:col-span-7">
                <EmployeeQuickStats
                  isCheckedInProp={isCheckedIn}
                  todayAttendanceProp={attendanceData}
                  refetchAttendance={fetchAttendance}
                />
              </div>
              <div className="col-span-12 min-w-0 xl:col-span-5">
                <QuickTeamAccess />
              </div>
              {showLeaveOverview ? (
                <div className="col-span-12 min-w-0">
                  <DashboardLeavesOverview />
                </div>
              ) : null}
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
