"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { useForm } from "react-hook-form";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
import { statePropsType } from "@/interface/common.interface";
import { apiService } from "@/services/apiService";
import {
  canChangeMeetingStatus,
  canEditMeetingRow,
} from "@/lib/meetingCapabilities";
import {
  formatMeetingStatusLabel,
  getMeetingStatusBadgeClass,
} from "@/lib/meetingStatus";
import { useAuth } from "@/contexts/AuthContext";
import { usePermission } from "@/hooks/usePermission";
import { toast } from "sonner";
import MeetingStatusControl from "./MeetingStatusControl";

export type MeetingRow = {
  id: number;
  title: string;
  client_organization?: string | null;
  location: string;
  start_date: string;
  end_date: string;
  start_time?: string | null;
  end_time?: string | null;
  reason?: string | null;
  status: string;
  rejection_reason?: string | null;
  user?: { id?: number; name?: string };
  can_view?: boolean;
  can_edit?: boolean;
  can_delete?: boolean;
  can_approve?: boolean;
  can_reject?: boolean;
};

type AddMeetingModalProps = statePropsType & {
  editData?: MeetingRow | null;
  apiMode?: "user" | "tenant";
  showEmployee?: boolean;
};

const datePickerPopperClass = "z-[1400]";

const datePickerFieldClass =
  "w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:border-slate-400 dark:bg-white dark:text-gray-900";

function parseTimeStringToDate(timeStr?: string | null): Date | null {
  if (!timeStr) return null;
  const parts = String(timeStr).split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1] ?? 0);
  if (!Number.isFinite(h) || h < 0 || h > 23) return null;
  const d = new Date();
  d.setHours(h, Number.isFinite(m) ? m : 0, 0, 0);
  return d;
}

function formatDateToApiTime(d: Date | null): string | null {
  if (!d) return null;
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function resolveMeetingSaveError(err: unknown, fallback: string): string {
  const e = err as {
    response?: { data?: { message?: string; errors?: Record<string, string | string[]> } };
    message?: string;
  };
  const data = e?.response?.data;
  if (data?.message && typeof data.message === "string") {
    return data.message;
  }
  if (data?.errors && typeof data.errors === "object") {
    const first = Object.values(data.errors)
      .flatMap((v) => (Array.isArray(v) ? v : [String(v)]))
      .find(Boolean);
    if (first) return first;
  }
  const msg = e?.message;
  if (msg && !/cannot read properties|undefined is not|null is not/i.test(msg)) {
    return msg;
  }
  return fallback;
}

const AddMeetingModal = ({
  open,
  setOpen,
  refetch,
  editData,
  apiMode = "user",
  showEmployee = false,
}: AddMeetingModalProps) => {
  const { user } = useAuth();
  const { checkPermission, checkRole } = usePermission();
  const currentUserId = user?.id != null ? Number(user.id) : null;
  const [meetingDate, setMeetingDate] = useState<Date | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);

  const isDetail = Boolean(editData?.id);
  const canEditFields = !isDetail || canEditMeetingRow(editData, apiMode, checkPermission);
  const readOnly = !canEditFields;
  const canSubmit = canEditFields;
  const showStatusSelect =
    isDetail &&
    apiMode === "tenant" &&
    editData != null &&
    canChangeMeetingStatus(editData, {
      checkPermission,
      checkRole,
      currentUserId,
      teamApproverContext: true,
    });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (!open) return;
    if (editData) {
      setValue("title", editData.title);
      setValue("client_organization", editData.client_organization ?? "");
      setValue("location", editData.location);
      setValue("reason", editData.reason ?? "");
      setMeetingDate(editData.start_date ? new Date(editData.start_date) : null);
      setStartTime(parseTimeStringToDate(editData.start_time));
      setEndTime(parseTimeStringToDate(editData.end_time));
    } else {
      reset();
      setMeetingDate(null);
      setStartTime(null);
      setEndTime(null);
    }
  }, [open, editData, reset, setValue]);

  const handleToggle = () => {
    setOpen(false);
    reset();
    setMeetingDate(null);
    setStartTime(null);
    setEndTime(null);
  };

  const onSubmit = async (data: Record<string, string>) => {
    if (!canSubmit) return;

    if (!meetingDate) {
      toast.error("Please select a meeting date.");
      return;
    }
    if (startTime && endTime && endTime <= startTime) {
      toast.error("End time must be after start time.");
      return;
    }
    try {
      const dateYmd = meetingDate.toLocaleDateString("en-CA");
      const payload = {
        title: data.title,
        location: data.location,
        client_organization: data.client_organization,
        start_date: dateYmd,
        end_date: dateYmd,
        start_time: formatDateToApiTime(startTime),
        end_time: formatDateToApiTime(endTime),
        reason: data.reason || null,
      };

      let result;
      if (isDetail && editData?.id) {
        const editUrl =
          apiMode === "tenant"
            ? `/tenant/meetings/${editData.id}`
            : `/user/meetings/${editData.id}`;
        result = await apiService.put(editUrl, payload);
      } else {
        result = await apiService.post("/user/meetings", payload);
      }

      if (result.success) {
        toast.success(isDetail ? "Meeting request updated" : "Meeting request submitted");
        handleToggle();
        refetch?.();
      } else {
        toast.error(result.message || "Failed to save meeting request");
      }
    } catch (err: unknown) {
      toast.error(
        resolveMeetingSaveError(
          err,
          isDetail ? "Failed to update meeting request" : "Failed to submit meeting request",
        ),
      );
    }
  };

  const dialogTitle = isDetail ? "Meeting request details" : "Request meeting";

  const handleStatusUpdated = () => {
    refetch?.();
    handleToggle();
  };

  return (
    <Dialog open={open} onClose={handleToggle} maxWidth="sm" fullWidth>
      <DialogTitle>{dialogTitle}</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {isDetail && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-borderLightest bg-slate-50/80 px-3 py-2.5 dark:border-borderLightest-dark dark:bg-slate-800/40">
              {showEmployee && editData?.user?.name && (
                <div className="text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Employee: </span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {editData.user.name}
                  </span>
                </div>
              )}
              {showStatusSelect ? (
                <MeetingStatusControl
                  row={editData!}
                  variant="issue"
                  onUpdated={handleStatusUpdated}
                  teamApproverContext
                />
              ) : (
                <span
                  className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium ${getMeetingStatusBadgeClass(editData!.status)}`}
                >
                  {formatMeetingStatusLabel(editData!.status)}
                </span>
              )}
            </div>
          )}

          {isDetail && editData?.rejection_reason?.trim() && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
              <p className="font-medium">Rejection reason</p>
              <p className="mt-1 whitespace-pre-wrap">{editData.rejection_reason}</p>
            </div>
          )}

          <div className="input__group">
            <FormLabel label="Title" id="meeting-title" />
            <input
              id="meeting-title"
              type="text"
              disabled={readOnly}
              className={`form-control w-full ${errors.title ? "is-invalid" : ""}`}
              placeholder="Meeting title"
              {...register("title", readOnly ? {} : { required: "Title is required" })}
            />
            {!readOnly && errors.title && (
              <span className="text-red-500 text-sm">
                {(errors.title as { message?: string }).message}
              </span>
            )}
          </div>

          <div className="input__group">
            <FormLabel label="Client / organization" id="meeting-client" />
            <input
              id="meeting-client"
              type="text"
              disabled={readOnly}
              className={`form-control w-full ${errors.client_organization ? "is-invalid" : ""}`}
              placeholder="Client or organization name"
              {...register(
                "client_organization",
                readOnly ? {} : { required: "Client / organization is required" },
              )}
            />
            {!readOnly && errors.client_organization && (
              <span className="text-red-500 text-sm">
                {(errors.client_organization as { message?: string }).message}
              </span>
            )}
          </div>

          <div className="input__group">
            <FormLabel label="Location" id="meeting-location" />
            <input
              id="meeting-location"
              type="text"
              disabled={readOnly}
              className={`form-control w-full ${errors.location ? "is-invalid" : ""}`}
              placeholder="Meeting location"
              {...register("location", readOnly ? {} : { required: "Location is required" })}
            />
            {!readOnly && errors.location && (
              <span className="text-red-500 text-sm">
                {(errors.location as { message?: string }).message}
              </span>
            )}
          </div>

          <div className="input__group">
            <FormLabel label="Meeting date" id="meeting-date" />
            <div className="datepicker-style">
              <DatePicker
                id="meeting-date"
                selected={meetingDate}
                onChange={(date) => setMeetingDate(date)}
                disabled={readOnly}
                showYearDropdown
                showMonthDropdown
                useShortMonthInDropdown
                showPopperArrow={false}
                peekNextMonth
                dropdownMode="select"
                isClearable={!readOnly}
                dateFormat="dd/MM/yyyy"
                placeholderText="Select date"
                className={datePickerFieldClass}
                popperClassName={datePickerPopperClass}
                calendarClassName="meeting-request-datepicker"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="input__group">
              <FormLabel label="Start time" id="meeting-start-time" optional />
              <div className="datepicker-style">
                <DatePicker
                  id="meeting-start-time"
                  selected={startTime}
                  onChange={(date) => setStartTime(date)}
                  disabled={readOnly}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={15}
                  timeCaption="Start"
                  dateFormat="h:mm aa"
                  placeholderText="Select start time"
                  isClearable={!readOnly}
                  className={datePickerFieldClass}
                  popperClassName={datePickerPopperClass}
                />
              </div>
            </div>
            <div className="input__group">
              <FormLabel label="End time" id="meeting-end-time" optional />
              <div className="datepicker-style">
                <DatePicker
                  id="meeting-end-time"
                  selected={endTime}
                  onChange={(date) => setEndTime(date)}
                  disabled={readOnly}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={15}
                  timeCaption="End"
                  dateFormat="h:mm aa"
                  placeholderText="Select end time"
                  isClearable={!readOnly}
                  className={datePickerFieldClass}
                  popperClassName={datePickerPopperClass}
                />
              </div>
            </div>
          </div>

          <div className="input__group">
            <FormLabel label="Reason / notes" id="meeting-reason" optional />
            <textarea
              id="meeting-reason"
              className="form-control w-full"
              rows={3}
              disabled={readOnly}
              readOnly={readOnly}
              placeholder="Optional"
              {...register("reason")}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-outline" onClick={handleToggle}>
              {readOnly ? "Close" : "Cancel"}
            </button>
            {canSubmit && (
              <button type="submit" className="btn btn-primary">
                {isDetail ? "Update" : "Submit"}
              </button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddMeetingModal;
