"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { IHoliday } from "@/interface/table.interface";
import { holidayDates, holidayTypes } from "@/data/dropdown-data";
import InputField from "@/components/elements/SharedInputs/InputField";
import SelectBox from "@/components/elements/SharedInputs/SelectBox";
import { useForm } from "react-hook-form";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
import { toast } from "sonner";
import { holidayStatePropsType } from "@/interface/common.interface";

import { apiService } from "@/services/apiService";

const HolidayUpdateModal = ({ open, setOpen, editData, refetch }: holidayStatePropsType) => {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
    editData?.start_date ? new Date(editData.start_date) : (editData?.date ? new Date(editData.date) : new Date()),
    editData?.end_date ? new Date(editData.end_date) : null
  ]);
  const [startDate, endDate] = dateRange;
  const { register, handleSubmit, control, formState: { errors } } = useForm<IHoliday>();
  const handleToggle = () => setOpen(!open);

  //handle updated holiday
  const onSubmit = async (data: IHoliday) => {
    try {
      if (editData?.id) {
        const formattedStartDate = startDate ? startDate.toLocaleDateString('en-CA') : "";
        const formattedEndDate = endDate ? endDate.toLocaleDateString('en-CA') : formattedStartDate;


        const payload = {
          title: data.holidayName,
          date: startDate && endDate && startDate.getTime() !== endDate.getTime()
            ? `${formattedStartDate} to ${formattedEndDate}`
            : formattedStartDate,
          id: editData.id,
          type: data.type,
          start_date: formattedStartDate,
          end_date: formattedEndDate,
          telegram_message: data.telegram_message,
        }
        const response = await apiService.put(`/tenant/holidays/${editData.id}`, payload);

        if (response.success) {
          toast.success(response?.message || "Holiday updated successfully!");
          if (refetch) refetch();
          setTimeout(() => setOpen(false), 500);
        } else {
          toast.error(response?.message || "Failed to update holiday!");
        }
      } else {
        toast.error("Error: Holiday ID is missing!");
      }
    } catch (error: any) {
      // Show error toast message
      toast.error(
        error?.message || "An error occurred while updating the holiday. Please try again!");
    }
  };

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm"
        sx={{
          "& .MuiDialog-paper": {
            width: "500px",
          },
        }}
      >
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Holiday Edit</h5>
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
            <div className="card__wrapper">
              <div className="grid grid-cols-12 items-center justify-center gap-y-6 gap-x-6 maxXs:gap-x-0">
                <div className="col-span-12">
                  <FormLabel label="Holiday Date Range" id="dateRange" optional />
                  <div className="datepicker-style">
                    <DatePicker
                      selectsRange={true}
                      startDate={startDate}
                      endDate={endDate}
                      onChange={(update) => setDateRange(update)}
                      showYearDropdown
                      showMonthDropdown
                      useShortMonthInDropdown
                      showPopperArrow={false}
                      peekNextMonth
                      dropdownMode="select"
                      isClearable
                      dateFormat="dd/MM/yyyy"
                      placeholderText="Select holiday date or range"
                      className="w-full"
                    />
                  </div>
                </div>
                <div className="col-span-12">
                  <SelectBox
                    id="type"
                    label="Holiday Type"
                    isRequired={false}
                    defaultValue={editData?.type}
                    options={holidayTypes}
                    control={control}
                    error={errors.type}
                  />
                </div>

                <div className="col-span-12">
                  <InputField
                    label="Holiday Name"
                    id="holidayName"
                    isTextArea={true}
                    required={false}
                    defaultValue={editData?.holidayName}
                    register={register("holidayName")}
                    error={errors.holidayName}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Telegram group message"
                    id="telegram_message"
                    isTextArea={true}
                    required={false}
                    defaultValue={editData?.telegram_message}
                    register={register("telegram_message", {
                      maxLength: {
                        value: 4096,
                        message: "Message must be at most 4096 characters",
                      },
                    })}
                    error={errors.telegram_message}
                  />
                  <p className="mt-1 text-xs text-body dark:text-body-dark">
                    Optional. If provided, this exact text is sent to the Telegram group; saving
                    updates the existing group message when one was posted.
                  </p>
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

export default HolidayUpdateModal;
