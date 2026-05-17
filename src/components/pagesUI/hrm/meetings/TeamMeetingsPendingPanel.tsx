"use client";

import React, { useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/lib/accessControl";
import type { MeetingRow } from "./AddMeetingModal";
import MeetingStatusControl from "./MeetingStatusControl";

type TeamMeetingsPendingPanelProps = {
  rows: MeetingRow[];
  refetch: () => void;
  onView?: (row: MeetingRow) => void;
};

function formatDateRange(start?: string, end?: string): string {
  if (!start) return "—";
  const s = new Date(start).toLocaleDateString("en-GB");
  if (!end || end === start) return s;
  return `${s} – ${new Date(end).toLocaleDateString("en-GB")}`;
}

const TeamMeetingsPendingPanel: React.FC<TeamMeetingsPendingPanelProps> = ({
  rows,
  refetch,
  onView,
}) => {
  const { user } = useAuth();
  const { checkPermission } = usePermission();
  const canViewTeam =
    checkPermission(PERMISSIONS.VIEW_TEAM_MEETINGS) ||
    checkPermission(PERMISSIONS.MANAGE_MEETINGS);

  const currentUserId = user?.id != null ? Number(user.id) : null;

  const pending = useMemo(() => {
    return (rows || [])
      .filter((r) => String(r.status).toLowerCase() === "pending")
      .filter((r) => {
        if (currentUserId == null) return true;
        const requesterId = Number(r.user?.id ?? (r as { user_id?: number }).user_id);
        return requesterId !== currentUserId;
      });
  }, [rows, currentUserId]);

  return (
    <div className="card__wrapper rounded-xl border border-borderLightest p-4 dark:border-borderLightest-dark">
      <h5 className="card__heading-title mb-4">
        Pending approvals
        <span className="ml-2 inline-flex min-h-[22px] min-w-[22px] items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-semibold text-white">
          {pending.length}
        </span>
      </h5>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-borderLightest dark:border-borderLightest-dark">
              <th className="pb-2 pr-3">Employee</th>
              <th className="pb-2 pr-3">Title</th>
              <th className="pb-2 pr-3">Date</th>
              <th className="pb-2 pr-3">Location</th>
              <th className="pb-2 pr-3">Status</th>
              <th className="pb-2 pr-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pending.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-500">
                  No pending meeting requests.
                </td>
              </tr>
            ) : (
              pending.map((row) => {
                const id = Number(row.id);
                const showView = Boolean(onView) && row.can_view !== false && canViewTeam;
                return (
                  <tr
                    key={id}
                    className="border-b border-borderLightest/50 dark:border-borderLightest-dark/50"
                  >
                    <td className="py-2 pr-3">{row.user?.name ?? "—"}</td>
                    <td className="py-2 pr-3">{row.title}</td>
                    <td className="py-2 pr-3">{formatDateRange(row.start_date, row.end_date)}</td>
                    <td className="py-2 pr-3">{row.location}</td>
                    <td className="py-2.5 pr-3 align-middle">
                      <MeetingStatusControl
                        row={row}
                        onUpdated={refetch}
                        teamApproverContext
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {showView && (
                          <button
                            type="button"
                            className="table__icon edit"
                            title="View meeting"
                            aria-label="View meeting"
                            onClick={() => onView!(row)}
                          >
                            <i className="fa-regular fa-eye" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamMeetingsPendingPanel;
