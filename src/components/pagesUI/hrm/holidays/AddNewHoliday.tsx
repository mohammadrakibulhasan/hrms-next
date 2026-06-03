"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { holidayDates, holidayTypes } from "@/data/dropdown-data";
import { IHoliday } from "@/interface/table.interface";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import SelectBox from "@/components/elements/SharedInputs/SelectBox";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
import { statePropsType } from "@/interface/common.interface";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

const AddNewHoliday = ({ open, setOpen, refetch }: statePropsType) => {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [startDate, endDate] = dateRange;
  const { register, handleSubmit, control, formState: { errors }, reset } = useForm<IHoliday>();
  const handleToggle = () => setOpen(!open);

  //handle submit form
  const onSubmit = async (data: IHoliday) => {
    try {
      if (!startDate) {
        toast.error("Please select a date.");
        return;
      }

      const formattedStartDate = startDate.toLocaleDateString('en-CA');
      const formattedEndDate = endDate ? endDate.toLocaleDateString('en-CA') : formattedStartDate;


      const payload = {
        title: data.holidayName,
        date: startDate.getTime() === (endDate?.getTime() || startDate.getTime()) 
          ? formattedStartDate 
          : `${formattedStartDate} to ${formattedEndDate}`,
        type: data.type,
        start_date: formattedStartDate,
        end_date: formattedEndDate,
        telegram_message: data.telegram_message,
      }

      const response = await apiService.post("/tenant/holidays", payload);
      if (response.success) {
        toast.success(response?.message || "Add New holiday successfully!");
        if (refetch) refetch();
        reset();
        setTimeout(() => setOpen(false), 500);
      } else {
        toast.error(response?.message || "Failed to add holiday!");
      }
    } catch (error: any) {
      // Show error toast message
      toast.error(
        error?.message || "An error occurred while adding the holiday. Please try again!");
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
            <h5 className="modal-title">New Holidays</h5>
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
                  <FormLabel label="Holiday Date Range" id="dateRange" />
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
                    register={register("holidayName", {
                      required: "Holiday Name is required",
                    })}
                    error={errors.holidayName}
                  />
                </div>
                <div className="col-span-12">
                  <InputField
                    label="Telegram group message"
                    id="telegram_message"
                    isTextArea={true}
                    required={false}
                    register={register("telegram_message", {
                      maxLength: {
                        value: 4096,
                        message: "Message must be at most 4096 characters",
                      },
                    })}
                    error={errors.telegram_message}
                  />
                  <p className="mt-1 text-xs text-body dark:text-body-dark">
                    Optional. If provided, this exact message will be sent to the Telegram group.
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

export default AddNewHoliday;
