"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import LeaveCategorySummary from "./LeaveCategorySummary";
import LeaveCategoryTable from "./LeaveCategoryTable";
import AddLeaveCategoryModal from "./AddLeaveCategoryModal";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import Breadcrumb from "@/common/Breadcrumb/breadcrumb";
import { usePermission } from "@/hooks/usePermission";
import { isAdminLeaveJourney } from "@/lib/leaveAdminJourney";

const AdminLeaveCategoryMainArea = () => {
  const { hasAnyRole } = usePermission();
  const adminLeaveJourneyUX = isAdminLeaveJourney(hasAnyRole);
  const [modalOpen, setModalOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [tableData, setTableData] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      // Fetch categories
      const result = await apiService.get("/tenant/leave-categories");
      if (result.success) {
        setTableData(result.data);
      }
      
      // Fetch statistics
      // const statsResult = await apiService.get("/tenant/leave-categories/statistics");
      // if (statsResult.success) {
      //   setSummaryData(statsResult.data);
      // }
    } catch (error: any) {
      console.error("Failed to fetch leave category data:", error);
      toast.error(error?.message || "Failed to fetch leave category data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <div className="app__slide-wrapper">
        <Breadcrumb breadTitle="Leave Categories" subTitle="Home" />
        
        <div className="flex justify-end mb-4">
             <button
              type="button"
              className="btn btn-primary"
              onClick={() => setModalOpen(true)}
            >
              Add Category
            </button>
        </div>

        <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
          {/* <LeaveCategorySummary data={summaryData} /> */}
          <LeaveCategoryTable data={tableData} refetch={fetchData} adminLeaveJourneyUX={adminLeaveJourneyUX} />
        </div>
        {modalOpen && (
          <AddLeaveCategoryModal
            open={modalOpen}
            setOpen={setModalOpen}
            refetch={fetchData}
          />
        )}
      </div>
    </>
  );
};

export default AdminLeaveCategoryMainArea;
