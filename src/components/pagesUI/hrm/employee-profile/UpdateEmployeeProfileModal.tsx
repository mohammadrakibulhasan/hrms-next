"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { IEmployeeProfileDetails } from "@/interface";
import { genderData } from "@/data/dropdown-data";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
import ErrorMessage from "@/components/error-message/ErrorMessage";
import SelectBox from "@/components/elements/SharedInputs/SelectBox";
import { toast } from "sonner";
import { employeestatePropsType } from "@/interface/common.interface";
import { apiService } from "@/services/apiService";

const UpdateEmployeeProfileModal = ({
  open,
  setOpen,
  data,
  departments,
  designations,
  employeeId,
  refetch
}: employeestatePropsType & { departments?: any[], designations?: any[], employeeId?: number, refetch?: () => void }) => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectStartDate, setSelectStartDate] = useState<Date | null>(
    new Date()
  );
  const [selectDateOfBirth, setSelectDateOfBirth] = useState<Date | null>(
    new Date()
  );
  const [selectAnniversaryDate, setSelectAnniversaryDate] = useState<Date | null>(null);
  const [selectWorkAnniversary, setSelectWorkAnniversary] = useState<Date | null>(null);

  // Transform API data to SelectBox format
  const departmentOptions = departments?.map(dept => ({
    value: dept.id || dept.value,
    label: dept.name || dept.label || dept.description
  })) || [];

  const designationOptions = designations?.map(desig => ({
    value: desig.id || desig.value,
    label: desig.name || desig.label || desig.description
  })) || [];

  const { register, handleSubmit, control, reset, setError, clearErrors, getValues, formState: { errors } } =
    useForm<IEmployeeProfileDetails>({
      defaultValues: {
        first_name: data?.first_name || '',
        last_name: data?.last_name || '',
        employee_id: data?.employee_id || '',
        phone: data?.phone || '',
        email: data?.email || '',
        address: data?.address || '',
        gender: data?.gender || '',
        department_id: data?.department_id || '',
        designation_id: data?.designation_id || '',
        official_email: data?.official_email || '',
        personal_email: data?.personal_email || '',
        phone_alternate: data?.phone_alternate || '',
        marital_status: data?.marital_status || '',
        personality_type: data?.personality_type || '',
        blood_group: data?.blood_group || '',
      }
    });

  const handleToggle = () => setOpen(!open);

  // Initialize date pickers with user data
  React.useEffect(() => {
    if (data?.dob || data?.birthday) {
      setSelectDateOfBirth(new Date(data.dob || data.birthday));
    }
    if (data?.joining_date || data?.date_of_join) {
      setSelectStartDate(new Date(data.joining_date || data.date_of_join));
    }
    if (data?.avatar_url || data?.image) {
      setUploadedImage(data.avatar_url || data.image);
    }
    if (data?.marriage_anniversary) {
      setSelectAnniversaryDate(new Date(data.marriage_anniversary));
    }
    if (data?.work_anniversary) {
      setSelectWorkAnniversary(new Date(data.work_anniversary));
    }
  }, [data]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setUploadedImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (formData: any) => {
    clearErrors();

    try {
      const payloadPath = {
        ...formData,
        dob: selectDateOfBirth ? selectDateOfBirth.toISOString().split('T')[0] : null,
        joining_date: selectStartDate ? selectStartDate.toISOString().split('T')[0] : null,
        date_of_join: selectStartDate ? selectStartDate.toISOString().split('T')[0] : null,
        marriage_anniversary: selectAnniversaryDate ? selectAnniversaryDate.toISOString().split('T')[0] : null,
        work_anniversary: selectWorkAnniversary ? selectWorkAnniversary.toISOString().split('T')[0] : null,
      };

      await apiService.put(`/tenant/users/${employeeId}`, payloadPath);

      toast.success("Profile updated successfully!");
      if (refetch) refetch();
      setOpen(false);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      let errorMessage = error?.message || 'Failed to update profile';

      if (error?.response?.data?.errors) {
        // Handle validation errors
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          // Map backend field names to frontend if they differ
          let formField = field;
          if (field === 'date_of_join') formField = 'joining_date';

          // Even if the field isn't in this specific form, we call setError
          // This ensures that if the field IS added later, it will work.
          // For now, it also helps us track that we are processing them.
          setError(formField as any, {
            type: 'server',
            message: Array.isArray(messages) ? messages.join(', ') : String(messages)
          });
        });
        errorMessage = "Please fix the validation errors.";
      }

      toast.error(errorMessage);
    }
  };

  return (
    <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="md">
      <DialogTitle>
        <div className="flex justify-between">
          <h5 className="modal-title">Profile Information</h5>
          <button onClick={handleToggle} type="button" className="bd-btn-close">
            <i className="fa-solid fa-xmark-large"></i>
          </button>
        </div>
      </DialogTitle>
      <DialogContent className="common-scrollbar max-h-screen overflow-y-auto">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card__wrapper">
            <div className="col-span-12">
              <div className="employee__profile-chnage text-center mb-6">
                <div className="employee__profile-preview inline-block relative">
                  <div
                    className="employee__profile-preview-box w-32 h-32 rounded-full border-2 border-primary overflow-hidden"
                    id="imagePreview"
                    style={{
                      backgroundImage: `url(${uploadedImage || "/assets/images/avatar/avatar.png"
                        })`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  ></div>
                  <div className="employee__profile-edit absolute bottom-0 right-0">
                    <input
                      type="file"
                      id="imageUpload"
                      accept=".png, .jpg, .jpeg"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <label htmlFor="imageUpload" className="bg-primary text-white p-2 rounded-full cursor-pointer">
                      <i className="fa-solid fa-camera"></i>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-6">
              <div className="col-span-12 md:col-span-6 ">
                <InputField
                  label="First Name"
                  id="first_name"
                  type="text"
                  register={register("first_name")}
                  required={false}
                  error={errors.first_name as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Last Name"
                  id="last_name"
                  type="text"
                  register={register("last_name")}
                  required={false}
                  error={errors.last_name as any}
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <FormLabel
                  label="Date Of Birth"
                  id="dob"
                  optional
                />
                <div className="datepicker-style">
                  <DatePicker
                    id="dob"
                    selected={selectDateOfBirth}
                    onChange={(date) => setSelectDateOfBirth(date)}
                    showYearDropdown
                    showMonthDropdown
                    useShortMonthInDropdown
                    showPopperArrow={false}
                    peekNextMonth
                    dropdownMode="select"
                    isClearable
                    dateFormat="dd/MM/yyyy"
                    placeholderText="Date Of Birth"
                    className="w-full"
                    required={false}
                  />
                  <ErrorMessage error={errors.dob} />
                </div>
              </div>

              <div className="col-span-12 md:col-span-6">
                <SelectBox
                  id="gender"
                  label="Gender"
                  options={genderData}
                  control={control}
                  isRequired={false}
                  error={errors.gender as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Employee ID"
                  id="employee_id"
                  type="text"
                  register={register("employee_id")}
                  required={false}
                  error={errors.employee_id as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <FormLabel
                  label="Joining Date"
                  id="joining_date"
                  optional
                />
                <div className="datepicker-style">
                  <DatePicker
                    id="joining_date"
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
                    placeholderText="Joining date"
                    className="w-full"
                    required={false}
                  />
                  <ErrorMessage error={errors.joining_date} />
                </div>
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Contact Number"
                  id="phone"
                  type="text"
                  register={register("phone")}
                  required={false}
                  error={errors.phone as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Official Email"
                  id="official_email"
                  type="text"
                  register={register("official_email")}
                  required={false}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Personal Email"
                  id="personal_email"
                  type="text"
                  register={register("personal_email")}
                  required={false}
                  error={errors.personal_email as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Email (Login)"
                  id="email"
                  type="email"
                  register={register("email")}
                  required={true}
                  error={errors.email as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Alternate Contact Number"
                  id="phone_alternate"
                  type="text"
                  register={register("phone_alternate")}
                  required={false}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Blood Group"
                  id="blood_group"
                  type="text"
                  register={register("blood_group" as any)}
                  required={false}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <SelectBox
                  id="marital_status"
                  label="Marital Status"
                  options={[{ value: "single", label: "Single" }, { value: "married", label: "Married" }, { value: "divorced", label: "Divorced" }, { value: "widowed", label: "Widowed" }]}
                  control={control}
                  isRequired={false}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <FormLabel label="Marriage Anniversary" id="marriage_anniversary" optional />
                <div className="datepicker-style">
                  <DatePicker
                    id="marriage_anniversary"
                    selected={selectAnniversaryDate}
                    onChange={(date) => setSelectAnniversaryDate(date)}
                    showYearDropdown
                    showMonthDropdown
                    peekNextMonth
                    dropdownMode="select"
                    isClearable
                    dateFormat="dd/MM/yyyy"
                    placeholderText="Anniversary"
                    className="w-full"
                  />
                </div>
              </div>
              <div className="col-span-12 md:col-span-6">
                <FormLabel label="Work Anniversary" id="work_anniversary" optional />
                <div className="datepicker-style">
                  <DatePicker
                    id="work_anniversary"
                    selected={selectWorkAnniversary}
                    onChange={(date) => setSelectWorkAnniversary(date)}
                    showYearDropdown
                    showMonthDropdown
                    peekNextMonth
                    dropdownMode="select"
                    isClearable
                    dateFormat="dd/MM/yyyy"
                    placeholderText="Work Anniversary"
                    className="w-full"
                  />
                </div>
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Personality (16Personalities Link)"
                  id="personality_type"
                  type="text"
                  register={register("personality_type")}
                  required={false}
                />
              </div>
              <div className="col-span-12 text-center">
                <InputField
                  label="Address"
                  id="address"
                  isTextArea={true}
                  register={register("address")}
                  required={false}
                  error={errors.address as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <SelectBox
                  id="department_id"
                  label="Department"
                  options={departmentOptions}
                  control={control}
                  isRequired={false}
                  error={errors.department_id as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <SelectBox
                  id="designation_id"
                  label="Designation"
                  options={designationOptions}
                  control={control}
                  isRequired={false}
                  error={errors.designation_id as any}
                />
              </div>
            </div>
            <div className="submit__btn text-center mt-[20px]">
              <button className="btn btn-primary" type="submit">
                Submit
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateEmployeeProfileModal;
