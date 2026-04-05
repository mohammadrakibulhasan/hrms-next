"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { IEmployeeLeave } from "@/interface/table.interface";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
import { adminLeaveStatePropsType } from "@/interface/common.interface";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { datePickerDateFromBackend } from "@/lib/utils/calendarDate";

interface AdminLeaveEditModalProps extends adminLeaveStatePropsType {
  refetch: () => void;
}

const AdminLeaveEditModal = ({
  open,
  setOpen,
  editData,
  refetch,
}: AdminLeaveEditModalProps) => {
  const [selectStartDate, setSelectStartDate] = useState<Date | null>(
    new Date()
  );
  const [selectEndDate, setSelectEndDate] = useState<Date | null>(new Date());

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<IEmployeeLeave>();

  const handleToggle = () => setOpen(!open);

  // Sync editData with state
  useEffect(() => {
    if (editData) {
      if (editData.start_date) {
        const d = datePickerDateFromBackend(editData.start_date);
        if (d) setSelectStartDate(d);
      }
      if (editData.end_date) {
        const d = datePickerDateFromBackend(editData.end_date);
        if (d) setSelectEndDate(d);
      }
    }
  }, [editData]);

  // Handle submit
  const onSubmit = async (data: IEmployeeLeave) => {
    clearErrors();
    try {
      const payload = {
        // leave_category_id: editData?.leave_category_id,
        start_date: selectStartDate
          ? selectStartDate.toLocaleDateString("en-CA")
          : "",
        end_date: selectEndDate
          ? selectEndDate.toLocaleDateString("en-CA")
          : "",
        reason: data.reason,
      };

      const result = await apiService.put(
        `/tenant/leaves/${editData.id}`,
        payload
      );

      if (result.success) {
        toast.success("Admin Leave updated successfully!");
        if (refetch) refetch();
        setOpen(false);
      }
    } catch (error: any) {
      console.error(error);
      let errorMessage = error?.message ? error?.message : "Update Failed";

      if (error?.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(
          ([field, messages]: [string, any]) => {
            setError(field as any, {
              type: "server",
              message: Array.isArray(messages)
                ? messages.join(", ")
                : String(messages),
            });
          }
        );
        errorMessage = "Validation errors occurred.";
      }

      toast.error(errorMessage);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Admin Leave Edit</h5>
            <button
              onClick={handleToggle}
              type="button"
              className="bd-btn-close"
            >
              <i className="fa-solid fa-xmark-large"></i>
            </button>
          </div>
        </DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-12">
              <div className="col-span-12">
                <div className="card__wrapper mb-20">
                  <div className="grid grid-cols-12 gap-x-5 maxXs:gap-x-0 gap-y-5">
                    <div className="col-span-12 md:col-span-6">
                      <FormLabel
                        label="Start Date"
                        id="selectStartDate"
                        optional
                      />
                      <div className="datepicker-style">
                        <DatePicker
                          id="selectStartDate"
                          selected={selectStartDate}
                          onChange={(date) => setSelectStartDate(date)}
                          showYearDropdown
                          showMonthDropdown
                          useShortMonthInDropdown
                          showPopperArrow={false}
                          peekNextMonth
                          dropdownMode="select"
                          isClearable
                          dateFormat="dd/MM/yyyy"
                          placeholderText="Start date"
                          className="w-full"
                        />
                      </div>
                    </div>
                    <div className="col-span-12 md:col-span-6">
                      <FormLabel label="End Date" id="selectEndDate" optional />
                      <div className="datepicker-style">
                        <DatePicker
                          id="selectEndDate"
                          selected={selectEndDate}
                          onChange={(date) => setSelectEndDate(date)}
                          showYearDropdown
                          showMonthDropdown
                          useShortMonthInDropdown
                          showPopperArrow={false}
                          peekNextMonth
                          dropdownMode="select"
                          isClearable
                          dateFormat="dd/MM/yyyy"
                          placeholderText="End date"
                          className="w-full"
                        />
                      </div>
                    </div>

                    <div className="col-span-12">
                      <InputField
                        label="Reason"
                        id="reason"
                        isTextArea={true}
                        defaultValue={editData?.reason}
                        required={false}
                        register={register("reason")}
                        error={errors.reason}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="submit__btn text-center">
              <button type="submit" className="btn btn-primary">
                Submit
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminLeaveEditModal;
