"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import AdminLeaveTable from "@/components/pagesUI/hrm/admin-leaves/AdminLeaveTable";
import AddWorkFromHomeModal from "./AddWorkFromHomeModal";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { usePermission } from "@/hooks/usePermission";

const WorkFromHomeMainArea = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { checkPermission } = usePermission();
  const canManageLeave = checkPermission("manage leave");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await apiService.get("/tenant/leaves/leave-data?only_work_from_home=1");
      if (result.success) {
        setTableData(result.data.leave_requests ?? []);
      }
    } catch (error: unknown) {
      console.error("Failed to fetch work from home data:", error);
      toast.error((error as Error)?.message || "Failed to load work from home requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="app__slide-wrapper min-w-0">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb flex items-center mb-0">
            <li className="breadcrumb-item">
              <Link href="/">Home</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Work from home
            </li>
          </ol>
        </nav>
        {canManageLeave && (
          <div className="breadcrumb__btn">
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              Add work from home
            </button>
          </div>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-12 gap-x-6 maxXs:gap-x-0">
        <div className="col-span-12">
          <h5 className="card__heading-title mb-4">
            Work from home requests
            {loading && <span className="text-muted text-sm ms-2">Loading…</span>}
          </h5>
          <AdminLeaveTable
            data={tableData}
            refetch={fetchData}
            exportFileBasename="work_from_home"
            pdfTitle="Work From Home Report"
            excelSheetName="Work From Home"
          />
        </div>
      </div>

      {modalOpen && (
        <AddWorkFromHomeModal open={modalOpen} setOpen={setModalOpen} refetch={fetchData} />
      )}
    </div>
  );
};

export default WorkFromHomeMainArea;
