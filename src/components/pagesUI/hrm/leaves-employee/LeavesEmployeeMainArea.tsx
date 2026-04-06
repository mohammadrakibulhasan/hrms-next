"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import LeavesSummary from "./LeavesSummary";
import LeavesTable from "./LeavesTable";
import AddLeavesModal from "./AddLeavesModal";
import { apiService } from "@/services/apiService";

const LeavesEmployeeMainArea = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [tableData, setTableData] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const result = await apiService.get("/user/leave-data");
      if (result.success) {
        setSummaryData(result.data.count);
        setTableData(result.data.leave_requests);
      }
    } catch (error) {
      console.error("Failed to fetch leave data:", error);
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
                Employee Leave
              </li>
            </ol>
          </nav>
          <div className="breadcrumb__btn">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setModalOpen(true)}
            >
              Add Leave
            </button>
          </div>
        </div>
        <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
          <LeavesSummary data={summaryData} />
          <LeavesTable data={tableData} refetch={fetchData} />
        </div>
        {modalOpen && (
          <AddLeavesModal
            open={modalOpen}
            setOpen={setModalOpen}
            refetch={fetchData}
          />
        )}
      </div>
    </>
  );
};

export default LeavesEmployeeMainArea;
