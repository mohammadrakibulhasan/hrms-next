"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import AddMeetingModal, { type MeetingRow } from "./AddMeetingModal";
import MeetingsTable from "./MeetingsTable";
import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import { toast } from "sonner";
import MeetingsYearFilter from "./MeetingsYearFilter";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";
import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";

const MeetingsEmployeeMainArea = () => {
  const { checkPermission } = usePermission();
  const canRequest = checkPermission("request meeting");
  const [createOpen, setCreateOpen] = useState(false);
  const [detailRow, setDetailRow] = useState<MeetingRow | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [rows, setRows] = useState<MeetingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(() => Number(todayYmdDhaka().slice(0, 4)));

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.get(`/user/meetings?year=${year}`);
      if (res.success) {
        setRows(Array.isArray(res.data) ? res.data : []);
      }
    } catch {
      toast.error("Failed to load meetings");
    } finally {
      setLoading(false);
    }
  }, [year]);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  const summary = useMemo(() => {
    const norm = (s: string) => String(s).toLowerCase();
    return {
      pending: rows.filter((r) => norm(r.status) === "pending").length,
      approved: rows.filter((r) => norm(r.status) === "approved").length,
      rejected: rows.filter((r) => norm(r.status) === "rejected").length,
    };
  }, [rows]);

  const handleView = (row: MeetingRow) => {
    setDetailRow(row);
    setDetailOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this pending meeting request?")) return;
    try {
      const res = await apiService.delete(`/user/meetings/${id}`);
      if (res.success) {
        toast.success("Meeting request deleted");
        fetchMeetings();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete");
    }
  };

  return (
    <div className="app__slide-wrapper">
      <PageBreadcrumb
        wrapperClassName="mb-6 flex flex-wrap items-center justify-between gap-3"
        olClassName="breadcrumb flex items-center mb-0"
        actions={
          canRequest ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setDetailRow(null);
                setCreateOpen(true);
              }}
            >
              Request meeting
            </button>
          ) : null
        }
      />

      <MeetingsYearFilter year={year} onYearChange={setYear} />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card__wrapper p-4">
          <p className="text-sm text-body">Pending</p>
          <p className="text-2xl font-semibold">{summary.pending}</p>
        </div>
        <div className="card__wrapper p-4">
          <p className="text-sm text-body">Approved</p>
          <p className="text-2xl font-semibold">{summary.approved}</p>
        </div>
        <div className="card__wrapper p-4">
          <p className="text-sm text-body">Rejected</p>
          <p className="text-2xl font-semibold">{summary.rejected}</p>
        </div>
      </div>

      <div className="card__wrapper mt-6 p-4">
        <h5 className="card__heading-title mb-4">All requests ({year})</h5>
        <MeetingsTable
          rows={rows}
          loading={loading}
          variant="own"
          onView={handleView}
          onDelete={handleDelete}
        />
      </div>

      <AddMeetingModal
        open={createOpen}
        setOpen={setCreateOpen}
        refetch={fetchMeetings}
        editData={null}
      />

      <AddMeetingModal
        open={detailOpen}
        setOpen={setDetailOpen}
        refetch={fetchMeetings}
        editData={detailRow}
        apiMode="user"
      />
    </div>
  );
};

export default MeetingsEmployeeMainArea;
