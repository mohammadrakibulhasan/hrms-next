"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

interface AddWorkFromHomeModalProps extends statePropsType {
  refetch: () => void;
}

function labelUser(u: Record<string, unknown>): string {
  const fn = u.first_name as string | undefined;
  const ln = u.last_name as string | undefined;
  if (fn) return `${fn} ${ln || ""}`.trim();
  return String(u.name ?? u.email ?? `#${u.id}`);
}

const AddWorkFromHomeModal = ({ open, setOpen, refetch }: AddWorkFromHomeModalProps) => {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [startDate, endDate] = dateRange;
  const [users, setUsers] = useState<Record<string, unknown>[]>([]);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    clearErrors,
  } = useForm<{ user_id: string; reason: string }>();
  const [dateError, setDateError] = useState("");

  const handleToggle = () => {
    setOpen(!open);
    reset();
    clearErrors();
    setDateRange([null, null]);
    setDateError("");
  };

  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const res = await apiService.get("/tenant/users");
        const raw = (res as { data?: unknown })?.data ?? res;
        const list = Array.isArray(raw) ? raw : [];
        setUsers(list as Record<string, unknown>[]);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load employees");
      }
    })();
  }, [open]);

  const onSubmit = async (data: { user_id: string; reason: string }) => {
    clearErrors();
    setDateError("");
    if (!startDate) {
      setDateError("Start date is required");
      return;
    }
    const end = endDate ?? startDate;
    try {
      const payload = {
        user_id: Number(data.user_id),
        start_date: startDate.toLocaleDateString("en-CA"),
        end_date: end.toLocaleDateString("en-CA"),
        reason: data.reason,
      };
      const result = await apiService.post("/tenant/leaves/work-from-home", payload);
      if (result.success) {
        toast.success("Work from home request created");
        reset();
        setDateRange([null, null]);
        refetch();
        setOpen(false);
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string };
      const msg =
        err?.response?.data?.message ||
        (typeof err?.message === "string" ? err.message : "Request failed");
      toast.error(msg);
      const ve = err?.response?.data?.errors;
      if (ve && typeof ve === "object") {
        Object.entries(ve).forEach(([field, messages]) => {
          const m = Array.isArray(messages) ? messages.join(", ") : String(messages);
          if (field === "start_date" || field === "end_date") {
            setDateError(m);
          }
        });
      }
    }
  };

  return (
    <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
      <DialogTitle>
        <div className="flex justify-between">
          <h5 className="modal-title">Add work from home</h5>
          <button onClick={handleToggle} type="button" className="bd-btn-close" aria-label="Close">
            <i className="fa-solid fa-xmark-large"></i>
          </button>
        </div>
      </DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-12 gap-y-5">
            <div className="col-span-12">
              <FormLabel label="Employee" id="wfh-user" />
              <select
                id="wfh-user"
                className="form-control"
                {...register("user_id", { required: "Employee is required" })}
              >
                <option value="">Select employee</option>
                {users.map((u) => (
                  <option key={String(u.id)} value={String(u.id)}>
                    {labelUser(u)}
                  </option>
                ))}
              </select>
              {errors.user_id && (
                <span className="text-red-500 text-sm">{(errors.user_id as { message?: string }).message}</span>
              )}
            </div>

            <div className="col-span-12">
              <FormLabel label="Dates" id="wfh-dates" />
              <div className="datepicker-style">
                <DatePicker
                  id="wfh-dates"
                  selectsRange
                  startDate={startDate}
                  endDate={endDate}
                  onChange={(update) => {
                    setDateRange(update);
                    setDateError("");
                  }}
                  isClearable
                  showYearDropdown
                  showMonthDropdown
                  useShortMonthInDropdown
                  showPopperArrow={false}
                  peekNextMonth
                  dropdownMode="select"
                  dateFormat="dd/MM/yyyy"
                  className="w-full"
                  placeholderText="Start and end date"
                />
              </div>
              {dateError && <span className="text-red-500 text-sm">{dateError}</span>}
            </div>

            <div className="col-span-12">
              <InputField
                label="Reason"
                id="wfh-reason"
                isTextArea
                required
                register={register("reason", { required: "Reason is required" })}
                error={errors.reason}
              />
            </div>
          </div>
          <div className="submit__btn text-center mt-4">
            <button type="submit" className="btn btn-primary">
              Submit
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddWorkFromHomeModal;
