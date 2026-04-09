"use client";
import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { IEmployeeLeave, ILeaveCategory } from "@/interface/table.interface";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

const AddLeavesModal = ({ open, setOpen, refetch }: statePropsType) => {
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
    reset,
    setError,
    clearErrors,
  } = useForm();
  const selectedCategoryId = watch("leave_category_id");
  const selectedCategory = leaveCategories.find(
    (c) => String(c.id) === String(selectedCategoryId),
  );
  const isBalanceExempt = Boolean(selectedCategory?.balance_exempt);
  const handleToggle = () => {
    setOpen(!open);
    reset();
    clearErrors();
    setDateRange([null, null]);
  };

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

  // Handle added leave
  const onSubmit = async (data: any) => {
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

      const result = await apiService.post("/user/leave-requests", payload);
      if (result.success) {
        const submittedCat = leaveCategories.find(
          (c) => String(c.id) === String(data.leave_category_id),
        );
        toast.success(
          submittedCat?.balance_exempt
            ? "Work from home request submitted successfully"
            : "Leave request submitted successfully",
        );
      }
      reset();
      setDateRange([null, null]);
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      // Show error toast message
      console.log(error);
      let errorMessage = 'Failed Creation';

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
                 setError('dates' as any, {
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
            errorMessage = error.response.data.message || "Validation failed";
        } else {
            errorMessage = error.response.data.message || errorMessage;
        }
      }

      toast.error(errorMessage);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm">
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Request leave or work from home</h5>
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
                            Work from home does not use your annual leave balance. It still follows the usual approval flow.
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
                            clearErrors('dates' as any);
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
                        {errors.dates && (
                          <span className="text-red-500 text-sm">
                            {(errors.dates as any).message}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="col-span-12">
                      <InputField
                        label="Reason"
                        id="reason"
                        isTextArea={true}
                        required={true}
                        register={register("reason", {
                          required: "Reason is required",
                        })}
                        error={errors.reason as any}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="submit__btn text-center">
              <button
                type="submit"
                className="btn btn-primary"
                onClick={() => clearErrors()}
              >
                Submit
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AddLeavesModal;
