"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { getImageUrl } from "@/lib/utils/imageUrl";
import { usePermission } from "@/hooks/usePermission";
import { useAuth } from "@/contexts/AuthContext";
import { isTeamSupervisor } from "@/lib/teamSupervisor";

type DashboardLeaveRow = {
  id: number;
  status: string;
  start_date: string;
  end_date: string;
  total_days: number;
  leave_category: { id: number; name: string } | null;
  user: {
    id: number;
    name: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    avatar_url?: string | null;
    designation?: { name: string } | null;
    department?: { name: string } | null;
  } | null;
};

function displayName(row: DashboardLeaveRow): string {
  const u = row.user;
  if (!u) return "Unknown";
  if (u.first_name || u.last_name) {
    return `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.name;
  }
  return u.name || "Unknown";
}

function LeaveRowsTable({ rows, showStatus }: { rows: DashboardLeaveRow[]; showStatus?: boolean }) {
  if (rows.length === 0) {
    return <p className="mb-0 text-sm text-muted">No records.</p>;
  }

  return (
    <div
      className="min-w-0 overflow-x-auto overscroll-x-contain"
      style={{ WebkitOverflowScrolling: "touch" }}
    >
      <table className="min-w-[560px] w-max max-w-none border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-white/10">
            <th className="py-2 pe-3 font-semibold text-label dark:text-label-dark">Employee</th>
            <th className="py-2 pe-3 font-semibold text-label dark:text-label-dark">Leave type</th>
            <th className="py-2 pe-3 font-semibold text-label dark:text-label-dark">Dates</th>
            {showStatus ? (
              <th className="py-2 font-semibold text-label dark:text-label-dark">Status</th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-gray-100 dark:border-white/5">
              <td className="py-2.5 pe-3 align-top">
                <div className="flex min-w-0 items-center gap-2">
                  <img
                    src={getImageUrl(row.user?.avatar_url) || "/assets/images/avatar/avatar.png"}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                    width={32}
                    height={32}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/assets/images/avatar/avatar.png";
                    }}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-medium text-gray-900 dark:text-gray-100">{displayName(row)}</div>
                    <div className="truncate text-xs text-muted">{row.user?.designation?.name || "—"}</div>
                  </div>
                </div>
              </td>
              <td className="py-2.5 pe-3 align-top text-body dark:text-body-dark">
                {row.leave_category?.name || "—"}
              </td>
              <td className="py-2.5 pe-3 align-top text-body dark:text-body-dark whitespace-nowrap">
                {row.start_date} → {row.end_date}
                <span className="ms-1 text-xs text-muted">({row.total_days}d)</span>
              </td>
              {showStatus ? (
                <td className="py-2.5 align-top capitalize text-body dark:text-body-dark">{row.status}</td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const DashboardLeavesOverview = () => {
  const { user } = useAuth();
  const { hasAnyRole } = usePermission();
  const eligible =
    hasAnyRole(["Super Admin", "Tenant Admin", "HR"]) || isTeamSupervisor(user);

  const [onLeaveToday, setOnLeaveToday] = useState<DashboardLeaveRow[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<DashboardLeaveRow[]>([]);
  const [upcoming, setUpcoming] = useState<DashboardLeaveRow[]>([]);
  const [mode, setMode] = useState<"organization" | "team" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!eligible) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.get("/tenant/dashboard/leaves-overview");
      const payload = (res as any)?.data ?? res;
      setOnLeaveToday(Array.isArray(payload?.on_leave_today) ? payload.on_leave_today : []);
      setPendingLeaves(Array.isArray(payload?.pending_leaves) ? payload.pending_leaves : []);
      setUpcoming(Array.isArray(payload?.upcoming_leaves) ? payload.upcoming_leaves : []);
      setMode(payload?.mode === "team" ? "team" : "organization");
    } catch (e: any) {
      setError(e?.message || "Could not load leave overview");
      setOnLeaveToday([]);
      setPendingLeaves([]);
      setUpcoming([]);
    } finally {
      setLoading(false);
    }
  }, [eligible]);

  useEffect(() => {
    load();
  }, [load]);

  if (!eligible) return null;

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="card__wrapper mb-0 min-w-0">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h5 className="card__heading-title mb-1 break-words">
            {mode === "organization" ? "On leave today" : "Team leave overview"}
          </h5>
          <p className="mb-0 text-sm text-muted">
            {mode === "organization"
              ? `Approved absence today (${todayLabel}). Work from home is excluded. Pending below only includes requests whose leave dates include today.`
              : `Your direct reports — today, pending (dates include today), and upcoming requests (${todayLabel}).`}
          </p>
        </div>
        <Link href="/admin-leaves" className="btn btn-outline-primary btn-sm shrink-0 whitespace-nowrap">
          Manage leaves
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : (
        <div className="space-y-8">
          <section className="min-w-0" aria-labelledby="dash-on-leave-today">
            <h6
              id="dash-on-leave-today"
              className="mb-3 text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300"
            >
              On leave today
            </h6>
            <LeaveRowsTable rows={onLeaveToday} showStatus={false} />
          </section>

          <section
            className="min-w-0 border-t border-gray-200 pt-6 dark:border-white/10"
            aria-labelledby="dash-pending-leaves"
          >
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h6
                id="dash-pending-leaves"
                className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300"
              >
                Pending approval
                {pendingLeaves.length > 0 ? (
                  <span className="ms-2 font-semibold tabular-nums">({pendingLeaves.length})</span>
                ) : null}
              </h6>
              {pendingLeaves.length > 0 ? (
                <Link
                  href="/admin-leaves?status=pending"
                  className="text-xs font-semibold text-sky-600 underline-offset-2 hover:underline dark:text-sky-300 dark:hover:text-sky-200"
                >
                  Open full pending list
                </Link>
              ) : null}
            </div>
            <p className="mb-3 text-xs text-muted">
              Only requests whose leave period includes today&apos;s date.
            </p>
            <LeaveRowsTable rows={pendingLeaves} showStatus />
          </section>

          {mode === "team" && upcoming.length > 0 ? (
            <section className="min-w-0 border-t border-gray-200 pt-6 dark:border-white/10" aria-labelledby="dash-upcoming-leaves">
              <h6 id="dash-upcoming-leaves" className="mb-3 text-xs font-bold uppercase tracking-wider text-label dark:text-label-dark">
                Upcoming leaves (approved & pending)
              </h6>
              <LeaveRowsTable rows={upcoming} showStatus />
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default DashboardLeavesOverview;
