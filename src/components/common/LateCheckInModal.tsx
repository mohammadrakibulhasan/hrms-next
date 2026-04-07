"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  IconButton,
} from "@mui/material";
import { formatDepartmentStartLabel } from "@/lib/attendanceLateCheck";

interface LateCheckInModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  loading: boolean;
  departmentInTime?: string | null;
}

const LateCheckInModal = ({
  open,
  onClose,
  onConfirm,
  loading,
  departmentInTime,
}: LateCheckInModalProps) => {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!open) setReason("");
  }, [open]);

  const handleSubmit = () => {
    const t = reason.trim();
    if (!t) return;
    onConfirm(t);
  };

  /** No integrated MUI label — avoids label-on-border; generous inner padding */
  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      paddingTop: "4px",
      paddingBottom: "4px",
    },
    "& .MuiOutlinedInput-input": {
      padding: "14px 16px !important",
      boxSizing: "border-box",
    },
    "html.dark & .MuiOutlinedInput-root": {
      color: "#e5e7eb",
      backgroundColor: "rgba(15, 23, 42, 0.45)",
    },
    "html.dark & .MuiOutlinedInput-notchedOutline": {
      borderColor: "rgba(148, 163, 184, 0.55)",
    },
    "html.dark & .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "rgba(167, 139, 250, 0.65)",
    },
    "html.dark & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "#a78bfa",
    },
    "html.dark & .MuiOutlinedInput-input::placeholder": {
      color: "#94a3b8",
      opacity: 1,
    },
  } as const;

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          className:
            "!bg-white dark:!bg-slate-900 !shadow-xl dark:!border dark:!border-slate-600/80",
        },
      }}
    >
      <DialogTitle className="flex justify-between items-center gap-3 !px-6 !pb-4 !pt-5 text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-700">
        <span className="text-lg font-semibold tracking-tight">Late check-in</span>
        <IconButton
          onClick={onClose}
          disabled={loading}
          size="small"
          aria-label="Close"
          className="text-gray-600 dark:text-slate-300 dark:hover:bg-slate-800 shrink-0"
        >
          <i className="fa-solid fa-xmark" />
        </IconButton>
      </DialogTitle>
      <DialogContent className="flex flex-col !px-6 !pb-2 !pt-8 sm:!pt-9">
        <p className="text-sm leading-[1.65] text-gray-600 dark:text-slate-300 m-0 mb-8 max-w-prose">
          You are checking in after your department start time (
          <strong className="text-gray-900 dark:text-white">
            {formatDepartmentStartLabel(departmentInTime ?? null)}
          </strong>
          ). Please give a short reason for HR.
        </p>
        <div className="flex flex-col gap-2.5">
          <label
            id="late-checkin-reason-label"
            htmlFor="late-checkin-reason"
            className="text-sm font-medium text-gray-800 dark:text-slate-200"
          >
            Reason <span className="text-red-500 dark:text-red-400">*</span>
          </label>
          <TextField
            id="late-checkin-reason"
            name="late_checkin_reason"
            multiline
            minRows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={loading}
            required
            fullWidth
            placeholder="e.g. Traffic, medical appointment…"
            variant="outlined"
            hiddenLabel
            sx={fieldSx}
            slotProps={{
              htmlInput: {
                "aria-labelledby": "late-checkin-reason-label",
                "aria-required": true,
              },
            }}
          />
        </div>
      </DialogContent>
      <DialogActions className="!px-6 !pb-5 !pt-5 gap-2 border-t border-gray-100 dark:border-slate-700">
        <Button
          onClick={onClose}
          disabled={loading}
          className="!normal-case text-gray-700 dark:!text-slate-200 dark:hover:!bg-slate-800"
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading || !reason.trim()}
          className="!normal-case !bg-primary !text-white hover:!brightness-110 dark:!bg-violet-600 dark:hover:!bg-violet-500 dark:!text-white disabled:!opacity-50 disabled:dark:!text-slate-200"
        >
          {loading ? "Submitting…" : "Submit check-in"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LateCheckInModal;
