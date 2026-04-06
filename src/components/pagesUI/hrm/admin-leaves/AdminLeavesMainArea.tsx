"use client";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import AdminLeaveSummary from "./AdminLeaveSummary";
import AdminLeaveTable from "./AdminLeaveTable";
import AddAdminLeaveModal from "./AddAdminLeaveModal";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/utils/imageUrl";
import { isYmdInLeaveRangeDhaka, todayYmdDhaka } from "@/lib/utils/calendarDate";
import Image from "next/image";

function isApprovedLeaveActiveToday(row: any): boolean {
  const status = String(row?.status ?? "").toLowerCase();
  if (status !== "approved") return false;
  return isYmdInLeaveRangeDhaka(
    row.start_date,
    row.end_date,
    todayYmdDhaka()
  );
}

const AdminLeavesMainArea = () => {
  const searchParams = useSearchParams();
  const onLeaveToday = searchParams.get("onLeaveToday") === "1";

  const [modalOpen, setModalOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const filteredTableData = useMemo(() => {
    if (!onLeaveToday) return tableData;
    return (tableData || []).filter(isApprovedLeaveActiveToday);
  }, [tableData, onLeaveToday]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await apiService.get("/tenant/leaves/leave-data");
      if (result.success) {
        setSummaryData(result.data.count);
        setTableData(result.data.leave_requests);
      }
    } catch (error: any) {
      console.error("Failed to fetch admin leave data:", error);
      toast.error(error?.message || "Failed to fetch admin leave data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <div className="app__slide-wrapper min-w-0">
        <div className="breadcrumb__wrapper mb-[25px]">
          <nav>
            <ol className="breadcrumb flex items-center mb-0">
              <li className="breadcrumb-item">
                <Link href="/">Home</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Leave Admin
              </li>
            </ol>
          </nav>
          {/* <div className="breadcrumb__btn">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setModalOpen(true)}
            >
              Add Leave
            </button>
          </div> */}
        </div>
        <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
          {onLeaveToday && !loading && filteredTableData.length > 0 && (
            <div className="col-span-12 mb-4">
              <div className="card__wrapper border border-primary/30 bg-primary/5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h5 className="card__heading-title mb-2">
                      On leave today ({filteredTableData.length})
                    </h5>
                    <p className="text-body dark:text-body-dark text-sm mb-3">
                      Approved leave requests that include today&apos;s date. Open Team Leaves from the dashboard to see this list.
                    </p>
                    <ul className="space-y-2 max-h-[220px] overflow-y-auto">
                      {filteredTableData.map((row: any) => {
                        const name = row.employee?.first_name
                          ? `${row.employee.first_name} ${row.employee.last_name || ""}`.trim()
                          : row?.user?.name || "—";
                        const avatar =
                          row.employee?.avatar_url || row.avatar_url;
                        const type =
                          row.leave_category?.name || row.leaveType || "—";
                        return (
                          <li
                            key={row.id}
                            className="flex items-center gap-3 text-sm"
                          >
                            <Image
                              src={
                                getImageUrl(avatar) ||
                                "/assets/images/avatar/avatar.png"
                              }
                              alt=""
                              width={36}
                              height={36}
                              className="rounded-full object-cover shrink-0"
                            />
                            <div>
                              <span className="font-medium text-heading block">
                                {name}
                              </span>
                              <span className="text-muted text-xs">{type}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <Link
                    href="/admin-leaves"
                    className="btn btn-outline-primary btn-sm shrink-0"
                  >
                    View all leave records
                  </Link>
                </div>
              </div>
            </div>
          )}
          {onLeaveToday &&
            !loading &&
            filteredTableData.length === 0 &&
            tableData.length > 0 && (
            <div className="col-span-12 mb-4">
              <div className="card__wrapper border border-borderLightest dark:border-borderLightest-dark">
                <p className="mb-2 text-body dark:text-body-dark">
                  No approved leave requests include today&apos;s date.
                </p>
                <Link href="/admin-leaves" className="btn btn-outline-primary btn-sm">
                  View all leave records
                </Link>
              </div>
            </div>
          )}
          <AdminLeaveSummary data={summaryData} />
          <AdminLeaveTable data={filteredTableData} refetch={fetchData} />
        </div>
        {modalOpen && (
          <AddAdminLeaveModal
            open={modalOpen}
            setOpen={setModalOpen}
            refetch={fetchData}
          />
        )}
      </div>
    </>
  );
};

export default AdminLeavesMainArea;
