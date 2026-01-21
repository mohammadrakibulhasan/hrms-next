"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import AdminLeaveSummary from "./AdminLeaveSummary";
import AdminLeaveTable from "./AdminLeaveTable";
import AddAdminLeaveModal from "./AddAdminLeaveModal";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
const AdminLeavesMainArea = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [tableData, setTableData] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const result = await apiService.get("/tenant/leaves/leave-data");
      if (result.success) {
        setSummaryData(result.data.count);
        setTableData(result.data.leave_requests);
      }
    } catch (error: any) {
      console.error("Failed to fetch admin leave data:", error);
      toast.error(error?.message || "Failed to fetch admin leave data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <div className="app__slide-wrapper">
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
        <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
          <AdminLeaveSummary data={summaryData} />
          <AdminLeaveTable data={tableData} refetch={fetchData} />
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
