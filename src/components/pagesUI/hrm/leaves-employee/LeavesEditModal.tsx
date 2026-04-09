"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { IEmployeeLeave, ILeaveCategory } from "@/interface/table.interface";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import DatePicker from "react-datepicker";
import { leaveEmployeeStatePropsType } from "@/interface/common.interface";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";

const LeavesEditModal = ({
  open,
  setOpen,
  editData,
  refetch,
}: leaveEmployeeStatePropsType) => {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
    null,
    null,
  ]);
  const [startDate, endDate] = dateRange;
  const [leaveCategories, setLeaveCategories] = useState<ILeaveCategory[]>([]);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setError,
    clearErrors,
    setValue,
    reset
  } = useForm<IEmployeeLeave>();
  const selectedCategoryId = watch("leave_category_id");
  const selectedCategory = leaveCategories.find(
    (c) => String(c.id) === String(selectedCategoryId),
  );
  const isBalanceExempt = Boolean(selectedCategory?.balance_exempt);
  const handleToggle = () => setOpen(!open);

  useEffect(() => {
    if (open) {
      fetchLeaveCategories();
    }
  }, [open]);

  const fetchLeaveCategories = async () => {
    try {
      const result = await apiService.get("/user/leave-categories/available");
      if (result.success) {
        setLeaveCategories(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch leave categories:", error);
    }
  };

  // Handle update leave
  const onSubmit = async (data: IEmployeeLeave) => {
    clearErrors();
    try {
      const payload = {
        leave_category_id: data.leave_category_id,
        start_date: startDate
          ? startDate.toLocaleDateString("en-CA")
          : "",
        end_date: endDate
          ? endDate.toLocaleDateString("en-CA")
          : (startDate ? startDate.toLocaleDateString("en-CA") : ""),
        reason: data.reason,
      };

      const result = await apiService.put(`/user/leave-requests/${editData.id}`, payload);

      if (result.success) {
        toast.success("Leave updated successfully!");
        if (refetch) refetch();
        setOpen(false);
      }
    } catch (error: any) {
      // Show error toast message
      console.log(error);
      let errorMessage = error?.message ? error?.message : 'Failed Update';

      if (error?.response?.data) {
         // Handle specific balance error message from response body
         if (error.response.data.message) {
              setError('dates' as any, {
                 type: 'server',
                 message: error.response.data.message
              });
              toast.error(error.response.data.message);
              return; // Stop further error processing
         }

        if (error.response.data.errors) {
            // Handle validation errors
            Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
              const message = Array.isArray(messages) ? messages.join(', ') : String(messages);
              if (field === 'start_date' || field === 'end_date') {
                 setError('dates' as any, { // Using 'dates' to show error under the range picker
                    type: 'server',
                    message: message
                 });
              } else {
                 setError(field as any, {
                    type: 'server',
                    message: message
                 });
              }
            });
            errorMessage = "validation errors.";
        } else {
             errorMessage = error.response.data.message || errorMessage;
        }
      }

      toast.error(errorMessage);
    }
  };

  // Create a proper useEffect to populate data
  React.useEffect(() => {
    if (editData && leaveCategories.length > 0) {
      const start = editData.start_date ? new Date(editData.start_date) : null;
      const end = editData.end_date ? new Date(editData.end_date) : null;
      setDateRange([start, end]);
      
      reset({
        ...editData,
        leave_category_id: editData.leave_category_id, // Keep as is, register should handle it if types match
        reason: editData.reason
      });
      
      // Force setValue as a fallback if reset doesn't pick it up immediately for the select
      setValue("leave_category_id", editData.leave_category_id);
    }
  }, [editData, reset, leaveCategories, setValue]);

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Edit leave or work from home</h5>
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
                  <div className="grid grid-cols-12 gap-x-5 gap-y-5 maxXs:gap-x-0">
                    <div className="col-span-12 md:col-span-6">
                      <div className="input__group mb-25">
                        <FormLabel label="Leave Category" id="leaveCategory" />
                        <div className="input-group-prepend">
                          <select
                            className="form-control"
                            {...register("leave_category_id", {
                              required: "Leave Category is required",
                            })}
                          >
                            <option value="">Select Category</option>
                            {leaveCategories.map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        {isBalanceExempt && (
                          <p className="text-muted dark:text-slate-400 text-xs mt-1 mb-0">
                            Work from home does not use your annual leave balance.
                          </p>
                        )}
                        {errors.leave_category_id && (
                          <span className="text-red-500 text-sm">
                            {(errors.leave_category_id as any).message}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="col-span-12 md:col-span-6">
                      <FormLabel label="Select Dates" id="selectDateRange" />
                      <div className="datepicker-style">
                        <DatePicker
                          id="selectDateRange"
                          selectsRange={true}
                          startDate={startDate}
                          endDate={endDate}
                          onChange={(update) => {
                            setDateRange(update);
                            clearErrors('dates' as any); // Clear combined date errors
                          }}
                          isClearable={true}
                          showYearDropdown
                          showMonthDropdown
                          useShortMonthInDropdown
                          showPopperArrow={false}
                          peekNextMonth
                          dropdownMode="select"
                          dateFormat="dd/MM/yyyy"
                          className="w-full"
                          placeholderText="Select start and end date"
                        />
                        {(errors as any).dates && (
                          <span className="text-red-500 text-sm">
                            {(errors as any).dates.message}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="col-span-12">
                      <InputField
                        label="Reason"
                        id="reason"
                        isTextArea={true}
                        required={false}
                        register={register("reason")}
                        error={errors.reason}
                        defaultValue={editData?.reason}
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

export default LeavesEditModal;
