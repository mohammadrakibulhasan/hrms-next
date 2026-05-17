"use client";

import React, { useEffect, useState } from "react";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { useAuth } from "@/contexts/AuthContext";
import { usePermission } from "@/hooks/usePermission";
import {
  canChangeMeetingStatus,
  isMeetingPending,
  meetingStatusBadgeClass,
} from "@/lib/meetingCapabilities";
import {
  formatMeetingStatusLabel,
  getMeetingStatusBadgeClass,
} from "@/lib/meetingStatus";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import type { MeetingRow } from "./AddMeetingModal";

function statusSelectTone(status: string): { bg: string; border: string } {
  switch (formatMeetingStatusLabel(status)) {
    case "Approved":
      return { bg: "#059669", border: "rgba(6, 78, 59, 0.2)" };
    case "Rejected":
      return { bg: "#e11d48", border: "rgba(136, 19, 55, 0.2)" };
    default:
      return { bg: "#d97706", border: "rgba(120, 53, 15, 0.2)" };
  }
}

const compactSelectSx = (status: string) => {
  const tone = statusSelectTone(status);
  return {
    height: 26,
    minHeight: 26,
    maxHeight: 26,
    width: "auto",
    minWidth: 88,
    maxWidth: 104,
    borderRadius: "9999px",
    bgcolor: tone.bg,
    border: `1px solid ${tone.border}`,
    boxShadow: "none",
    "&.MuiOutlinedInput-root": {
      height: 26,
      minHeight: 26,
      padding: 0,
    },
    "& .MuiSelect-select": {
      py: "0 !important",
      px: "10px !important",
      pr: "22px !important",
      minHeight: "26px !important",
      height: "26px !important",
      lineHeight: "26px",
      display: "flex",
      alignItems: "center",
      color: "white !important",
      fontWeight: 600,
      fontSize: "11px",
      letterSpacing: "0.03em",
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: "none",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      border: "none",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      border: "none",
    },
    "& .MuiSvgIcon-root": {
      color: "rgba(255,255,255,0.92)",
      fontSize: 16,
      right: 6,
      top: "calc(50% - 8px)",
    },
  };
};

type MeetingStatusControlProps = {
  row: MeetingRow;
  onUpdated?: () => void;
  /** Use issue-style soft pill instead of bd-badge when read-only */
  variant?: "badge" | "issue";
  /** Team approver view: show dropdown using API flags or permission fallback */
  teamApproverContext?: boolean;
};

const MeetingStatusControl: React.FC<MeetingStatusControlProps> = ({
  row,
  onUpdated,
  variant = "badge",
  teamApproverContext = false,
}) => {
  const { user } = useAuth();
  const { checkPermission, checkRole } = usePermission();
  const [status, setStatus] = useState(String(row.status ?? "pending").toLowerCase());
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setStatus(String(row.status ?? "pending").toLowerCase());
    setRejectOpen(false);
    setRejectReason("");
  }, [row.id, row.status]);

  const currentUserId = user?.id != null ? Number(user.id) : null;
  const canChange = canChangeMeetingStatus(row, {
    checkPermission,
    checkRole,
    currentUserId,
    teamApproverContext,
  });
  const badgeClass =
    variant === "issue"
      ? getMeetingStatusBadgeClass(row.status)
      : `bd-badge ${meetingStatusBadgeClass(row.status)} !text-white min-w-[96px]`;

  const handleApprove = async () => {
    setBusy(true);
    try {
      const res = await apiService.post(`/tenant/meetings/${row.id}/approve`, {});
      if (res.success) {
        toast.success("Meeting approved");
        setStatus("approved");
        onUpdated?.();
      } else {
        toast.error(res.message || "Failed to approve");
        setStatus(String(row.status ?? "pending").toLowerCase());
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to approve");
      setStatus(String(row.status ?? "pending").toLowerCase());
    } finally {
      setBusy(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectReason.trim()) {
      toast.error("Rejection reason is required");
      return;
    }
    setBusy(true);
    try {
      const res = await apiService.post(`/tenant/meetings/${row.id}/reject`, {
        rejection_reason: rejectReason.trim(),
      });
      if (res.success) {
        toast.success("Meeting rejected");
        setStatus("rejected");
        setRejectOpen(false);
        setRejectReason("");
        onUpdated?.();
      } else {
        toast.error(res.message || "Failed to reject");
        setStatus(String(row.status ?? "pending").toLowerCase());
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to reject");
      setStatus(String(row.status ?? "pending").toLowerCase());
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    const prev = status;
    setStatus(newStatus);

    if (newStatus === "approved") {
      await handleApprove();
      return;
    }
    if (newStatus === "rejected") {
      setRejectOpen(true);
      return;
    }
    if (newStatus === "pending") {
      setStatus(prev);
    }
  };

  const readOnlyPillClass =
    variant === "issue"
      ? `inline-flex h-[26px] min-w-[72px] items-center justify-center whitespace-nowrap rounded-full px-2.5 text-[11px] font-semibold leading-none ${badgeClass}`
      : `bd-badge ${meetingStatusBadgeClass(row.status)} !text-white inline-flex h-[26px] min-w-[72px]`;

  if (!canChange) {
    return (
      <span className={readOnlyPillClass}>{formatMeetingStatusLabel(row.status)}</span>
    );
  }

  return (
    <div className="inline-flex w-fit max-w-full flex-col gap-2 align-middle">
      <Select
        value={status}
        disabled={busy || rejectOpen}
        onChange={(e) => void handleStatusChange(e.target.value)}
        onClick={(e) => e.stopPropagation()}
        size="small"
        displayEmpty
        className="meeting-status-select border-none shadow-none"
        sx={compactSelectSx(row.status)}
        MenuProps={{
          disablePortal: false,
          PaperProps: {
            sx: {
              zIndex: 1500,
              "& .MuiMenuItem-root": { fontSize: 13, minHeight: 32, py: 0.75 },
            },
          },
        }}
      >
        <MenuItem value="pending">Pending</MenuItem>
        <MenuItem value="approved">Approved</MenuItem>
        <MenuItem value="rejected">Rejected</MenuItem>
      </Select>
      {rejectOpen && isMeetingPending(row.status) && (
        <div className="rounded-lg border border-borderLightest p-3 dark:border-borderLightest-dark">
          <p className="mb-2 text-xs font-medium">Rejection reason</p>
          <textarea
            className="form-control mb-2 w-full text-sm"
            rows={2}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={busy}
              onClick={() => void handleRejectConfirm()}
            >
              Confirm reject
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              disabled={busy}
              onClick={() => {
                setRejectOpen(false);
                setRejectReason("");
                setStatus(String(row.status ?? "pending").toLowerCase());
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingStatusControl;
