"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { countriesData } from "@/data/country-data";
import { useForm } from "react-hook-form";
import { IPassport } from "@/interface";
import InputField from "@/components/elements/SharedInputs/InputField";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
import { statePropsType } from "@/interface/common.interface";
import SelectBox from "@/components/elements/SharedInputs/SelectBox";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

interface UpdatePassportModalProps extends statePropsType {
  data?: any;
  employeeId?: number;
  refetch?: () => void;
}

const UpdatePassportModal = ({ open, setOpen, data, employeeId, refetch }: UpdatePassportModalProps) => {
  const [selectIssueDate, setSelectIssueDate] = useState<Date | null>(
    data?.issue_date ? new Date(data.issue_date) : new Date()
  );
  const [selectExpiryDate, setSelectExpiryDate] = useState<Date | null>(
    data?.expiry_date ? new Date(data.expiry_date) : new Date()
  );

  const { register, handleSubmit, control, formState: { errors } } = useForm<IPassport>({
    defaultValues: {
      passport_number: data?.passport_number || "",
      country: data?.country || "",
    }
  });

  const handleToggle = () => setOpen(!open);

  const onSubmit = async (formData: IPassport) => {
    try {
      const payload = {
        passport: {
          ...formData,
          issue_date: selectIssueDate ? selectIssueDate.toLocaleDateString("en-CA") : null,
          expiry_date: selectExpiryDate ? selectExpiryDate.toLocaleDateString("en-CA") : null,
        }
      };
      await apiService.put(`/tenant/users/${employeeId}`, payload);
      toast.success("Passport information updated successfully!");
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      toast.error(error?.message || "An error occurred while updating passport.");
    }
  };

  return (
    <>
      <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="sm"
        sx={{
          "& .MuiDialog-paper": {
            width: "500px",
          },
        }}>
        <DialogTitle>
          <div className="flex justify-between">
            <h5 className="modal-title">Passport Information</h5>
            <button
              onClick={handleToggle}
              type="button"
              className="bd-btn-close"
            >
              <i className="fa-solid fa-xmark-large"></i>
            </button>
          </div>
        </DialogTitle>
        <DialogContent className="common-scrollbar max-h-screen overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="card__wrapper mb-[20px]">
              <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-6 items-center justify-center">
                <div className="col-span-12">
                  <InputField
                    label="Passport Number"
                    id="passport_number"
                    type="text"
                    required={false}
                    register={register("passport_number")}
                    error={errors.passport_number as any}
                  />
                </div>
                <div className="col-span-12">
                  <SelectBox
                    id="country"
                    label="Country"
                    isRequired={false}
                    options={countriesData}
                    control={control}
                    error={errors.country as any}
                  />
                </div>
                <div className="col-span-12">
                  <FormLabel label="Issue Date" id="selectIssueDate" optional={true} />
                  <div className="datepicker-style">
                    <DatePicker
                      id="selectIssueDate"
                      selected={selectIssueDate}
                      onChange={(date: Date | null) => setSelectIssueDate(date)}
                      showYearDropdown
                      showMonthDropdown
                      useShortMonthInDropdown
                      showPopperArrow={false}
                      peekNextMonth
                      dropdownMode="select"
                      isClearable
                      dateFormat="dd/MM/yyyy"
                      placeholderText="Issue date"
                      className="w-full"
                    />
                  </div>
                </div>
                <div className="col-span-12">
                  <FormLabel label="Expiry Date" id="selectExpiryDate" optional={true} />
                  <div className="datepicker-style">
                    <DatePicker
                      id="selectExpiryDate"
                      selected={selectExpiryDate}
                      onChange={(date: Date | null) => setSelectExpiryDate(date)}
                      showYearDropdown
                      showMonthDropdown
                      useShortMonthInDropdown
                      showPopperArrow={false}
                      peekNextMonth
                      dropdownMode="select"
                      isClearable
                      dateFormat="dd/MM/yyyy"
                      placeholderText="Expiry date"
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="submit__btn text-center">
              <button className="btn btn-primary" type="submit">
                Submit
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UpdatePassportModal;
