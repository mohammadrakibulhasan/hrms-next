"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import MeetingsTable from "./MeetingsTable";
import TeamMeetingsPendingPanel from "./TeamMeetingsPendingPanel";
import AddMeetingModal, { type MeetingRow } from "./AddMeetingModal";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import MeetingsYearFilter from "./MeetingsYearFilter";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";
import { useAuth } from "@/contexts/AuthContext";
import { ROLE_NAMES } from "@/lib/accessControl";
import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";

const MeetingsAdminMainArea = () => {
  const { user } = useAuth();
  const [rows, setRows] = useState<MeetingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [year, setYear] = useState(() => Number(todayYmdDhaka().slice(0, 4)));
  const [reportingScope, setReportingScope] = useState<"all" | "my_team">("all");
  const [detailRow, setDetailRow] = useState<MeetingRow | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const allowOrgWideScope = useMemo(() => {
    const roles = new Set(
      (user?.roles?.map((r) => r.name) ?? []).concat(user?.role ? [user.role] : []),
    );
    return (
      roles.has(ROLE_NAMES.SUPER_ADMIN) ||
      roles.has(ROLE_NAMES.TENANT_ADMIN) ||
      roles.has(ROLE_NAMES.HR)
    );
  }, [user]);

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ year: String(year) });
      if (allowOrgWideScope && reportingScope === "my_team") {
        params.set("reporting_scope", "my_team");
      }
      const res = await apiService.get(`/tenant/meetings?${params.toString()}`);
      if (res.success) {
        const data = res.data;
        setRows(Array.isArray(data?.meetings) ? data.meetings : []);
        if (data?.count) setCounts(data.count);
      }
    } catch {
      toast.error("Failed to load team meetings");
    } finally {
      setLoading(false);
    }
  }, [year, reportingScope, allowOrgWideScope]);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  const handleView = (row: MeetingRow) => {
    setDetailRow(row);
    setDetailOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this meeting request?")) return;
    try {
      const res = await apiService.delete(`/tenant/meetings/${id}`);
      if (res.success) {
        toast.success("Meeting request deleted");
        fetchMeetings();
      } else {
        toast.error(res.message || "Failed to delete");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to delete");
    }
  };

  return (
    <div className="app__slide-wrapper">
      <PageBreadcrumb wrapperClassName="mb-6" olClassName="breadcrumb flex items-center mb-0" />

      <MeetingsYearFilter year={year} onYearChange={setYear} />

      {allowOrgWideScope && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label htmlFor="meetings-reporting-scope" className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Show
          </label>
          <select
            id="meetings-reporting-scope"
            className="form-control max-w-xs py-2 text-sm"
            value={reportingScope}
            onChange={(e) => setReportingScope(e.target.value === "my_team" ? "my_team" : "all")}
          >
            <option value="all">All employees</option>
            <option value="my_team">Only my direct reports</option>
          </select>
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="card__wrapper p-4">
          <p className="text-sm text-body">Total</p>
          <p className="text-2xl font-semibold">{counts.total}</p>
        </div>
        <div className="card__wrapper p-4">
          <p className="text-sm text-body">Pending</p>
          <p className="text-2xl font-semibold">{counts.pending}</p>
        </div>
        <div className="card__wrapper p-4">
          <p className="text-sm text-body">Approved</p>
          <p className="text-2xl font-semibold">{counts.approved}</p>
        </div>
        <div className="card__wrapper p-4">
          <p className="text-sm text-body">Rejected</p>
          <p className="text-2xl font-semibold">{counts.rejected}</p>
        </div>
      </div>

      <TeamMeetingsPendingPanel rows={rows} refetch={fetchMeetings} onView={handleView} />

      <div className="card__wrapper mt-6 p-4">
        <h5 className="card__heading-title mb-4">All team requests ({year})</h5>
        <MeetingsTable
          rows={rows}
          loading={loading}
          variant="team"
          showEmployee
          onView={handleView}
          onDelete={handleDelete}
          refetch={fetchMeetings}
        />
      </div>

      <AddMeetingModal
        open={detailOpen}
        setOpen={setDetailOpen}
        refetch={fetchMeetings}
        editData={detailRow}
        apiMode="tenant"
        showEmployee
      />
    </div>
  );
};

export default MeetingsAdminMainArea;
