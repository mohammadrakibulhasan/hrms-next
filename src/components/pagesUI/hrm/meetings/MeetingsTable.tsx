"use client";

import React from "react";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/lib/accessControl";
import { isMeetingFlagTrue, isMeetingPending } from "@/lib/meetingCapabilities";
import type { MeetingRow } from "./AddMeetingModal";
import MeetingStatusControl from "./MeetingStatusControl";

type MeetingsTableProps = {
  rows: MeetingRow[];
  loading?: boolean;
  variant?: "own" | "team";
  onView?: (row: MeetingRow) => void;
  onDelete?: (id: number) => void;
  showEmployee?: boolean;
  refetch?: () => void;
};

function formatDateRange(start?: string, end?: string): string {
  if (!start) return "—";
  const s = new Date(start).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  if (!end || end === start) return s;
  const e = new Date(end).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  return `${s} – ${e}`;
}

const MeetingsTable: React.FC<MeetingsTableProps> = ({
  rows,
  loading,
  variant = "own",
  onView,
  onDelete,
  showEmployee,
  refetch,
}) => {
  const { checkPermission } = usePermission();
  const canRequest = checkPermission(PERMISSIONS.REQUEST_MEETING);
  const canViewOwn = checkPermission(PERMISSIONS.VIEW_OWN_MEETINGS);
  const canViewTeam =
    checkPermission(PERMISSIONS.VIEW_TEAM_MEETINGS) ||
    checkPermission(PERMISSIONS.MANAGE_MEETINGS);
  const canDeleteMeetings = checkPermission(PERMISSIONS.DELETE_MEETINGS);

  const isTeam = variant === "team";
  const showActionsColumn = isTeam ? canViewTeam : canViewOwn || canRequest || Boolean(onView);

  if (loading) {
    return <p className="py-8 text-center text-body">Loading meetings…</p>;
  }

  return (
    <div className="table__wrapper table-responsive overflow-x-auto">
      <table className="table w-full min-w-[720px]">
        <thead>
          <tr className="table__title">
            {showEmployee && <th>Employee</th>}
            <th>Title</th>
            <th>Client</th>
            <th>Date</th>
            <th>Location</th>
            <th>Status</th>
            {showActionsColumn && <th>Actions</th>}
          </tr>
        </thead>
        <tbody className="table__body">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={(showEmployee ? 1 : 0) + 5 + (showActionsColumn ? 1 : 0)}
                className="py-8 text-center text-slate-500"
              >
                No meetings found.
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const showView =
                Boolean(onView) &&
                (isTeam
                  ? row.can_view !== false && canViewTeam
                  : isMeetingFlagTrue(row.can_view) || canViewOwn || row.can_view === undefined);
              const showDelete = isTeam
                ? isMeetingFlagTrue(row.can_delete) && canDeleteMeetings && Boolean(onDelete)
                : isMeetingFlagTrue(row.can_edit) &&
                  Boolean(onDelete) &&
                  isMeetingPending(row.status);
              return (
                <tr key={row.id}>
                  {showEmployee && <td>{row.user?.name ?? "—"}</td>}
                  <td>{row.title}</td>
                  <td>{row.client_organization || "—"}</td>
                  <td>{formatDateRange(row.start_date, row.end_date)}</td>
                  <td>{row.location}</td>
                  <td className="align-middle">
                    <MeetingStatusControl
                      row={row}
                      variant="issue"
                      onUpdated={isTeam ? refetch : undefined}
                      teamApproverContext={isTeam}
                    />
                  </td>
                  {showActionsColumn && (
                    <td>
                      <div className="flex items-center justify-center gap-[10px]">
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
                        {showDelete && (
                          <button
                            type="button"
                            className="removeBtn table__icon delete"
                            title="Delete meeting"
                            aria-label="Delete meeting"
                            onClick={() => onDelete!(row.id)}
                          >
                            <i className="fa-sharp fa-light fa-trash" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default MeetingsTable;
