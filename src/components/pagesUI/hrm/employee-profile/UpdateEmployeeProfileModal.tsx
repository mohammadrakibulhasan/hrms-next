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
import StorageImage from "@/components/common/StorageImage";
import { useAuth } from "@/contexts/AuthContext";
import { isEmployeeProfilePrivilegedEditor } from "@/lib/employeeProfilePermissions";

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
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [selectStartDate, setSelectStartDate] = useState<Date | null>(
    new Date()
  );
  const [selectDateOfBirth, setSelectDateOfBirth] = useState<Date | null>(
    new Date()
  );
  const [selectAnniversaryDate, setSelectAnniversaryDate] = useState<Date | null>(null);
  const [selectWorkAnniversary, setSelectWorkAnniversary] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const { user: authUser, refreshUserInfo } = useAuth();
  const canChangeDesignation = isEmployeeProfilePrivilegedEditor(authUser);

  /** Build select options; merge profile relations so labels show when list APIs are forbidden (e.g. employee lacks view departments/designations). */
  const mergeOption = (
    rows: any[] | undefined,
    mapRow: (row: any) => { value: string | number; label: string },
    current: { id?: number | string; name?: string } | null | undefined
  ) => {
    const base = (rows ?? []).map(mapRow).filter((o) => o.label);
    if (current && current.id != null && current.name) {
      const exists = base.some((o) => String(o.value) === String(current.id));
      if (!exists) {
        return [...base, { value: current.id, label: String(current.name) }];
      }
    }
    return base;
  };

  const departmentOptions = mergeOption(
    departments,
    (dept) => ({
      value: dept.id ?? dept.value,
      label: String(dept.name ?? dept.label ?? dept.title ?? dept.description ?? ""),
    }),
    data?.department && typeof data.department === "object" ? data.department : null
  );

  const designationOptions = mergeOption(
    designations,
    (desig) => ({
      value: desig.id ?? desig.value,
      label: String(desig.name ?? desig.label ?? desig.title ?? desig.description ?? ""),
    }),
    data?.designation && typeof data.designation === "object" ? data.designation : null
  );

  const { register, handleSubmit, control, reset, setError, clearErrors, getValues, formState: { errors, isSubmitting } } =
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

  // Sync form when profile data loads or modal opens (defaultValues only apply on first mount)
  React.useEffect(() => {
    if (!open || !data) return;
    reset({
      first_name: data?.first_name || "",
      last_name: data?.last_name || "",
      employee_id: data?.employee_id || "",
      phone: data?.phone || "",
      email: data?.email || "",
      address: data?.address || "",
      gender: data?.gender || "",
      department_id: data?.department_id || "",
      designation_id: data?.designation_id || "",
      official_email: data?.official_email || "",
      personal_email: data?.personal_email || "",
      phone_alternate: data?.phone_alternate || "",
      marital_status: data?.marital_status || "",
      personality_type: data?.personality_type || "",
      blood_group: data?.blood_group || "",
    });
  }, [open, data, reset]);

  const handleToggle = () => setOpen(!open);

  // Initialize date pickers with user data
  React.useEffect(() => {
    if (data?.birthday) {
      setSelectDateOfBirth(new Date(data.birthday));
    }
    if (data?.date_of_join) {
      setSelectStartDate(new Date(data.date_of_join));
    }
    setUploadedImage(null);
    setImageFile(null);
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
      setImageFile(file);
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
    // Clear all previous errors (both client and server)
    clearErrors();
    setLoading(true);

    try {
      const data = new FormData();
      data.append('_method', 'PUT');

      // Append all regular fields
      Object.keys(formData).forEach(key => {
        if (formData[key] !== undefined && formData[key] !== null && formData[key] !== "") {
          data.append(key, formData[key]);
        }
      });

      // Use local calendar date (not toISOString) so e.g. 3 Mar in IST is not sent as 2 Mar UTC.
      const ymdLocal = (d: Date) => d.toLocaleDateString("en-CA");

      if (selectDateOfBirth) {
        data.append("birthday", ymdLocal(selectDateOfBirth));
      }
      if (selectStartDate) {
        data.append("date_of_join", ymdLocal(selectStartDate));
      }
      if (selectAnniversaryDate) {
        data.append("marriage_anniversary", ymdLocal(selectAnniversaryDate));
      }
      if (selectWorkAnniversary) {
        data.append("work_anniversary", ymdLocal(selectWorkAnniversary));
      }
      if (imageFile) {
        data.append('avatar_url', imageFile);
      }

      const response = await apiService.post(`/tenant/users/${employeeId}`, data);

      if (response) {
        toast.success("Profile updated successfully!");
        await refreshUserInfo();
        if (refetch) refetch();
        setOpen(false);
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      let errorMessage = error?.message || 'Failed to update profile';

      if (error?.response?.data?.errors) {
        // Handle validation errors from backend
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          let formField = field;
          // Map backend field names to frontend if they differ
          if (field === 'date_of_join' || field === 'joining_date') formField = 'date_of_join';
          if (field === 'birthday' || field === 'dob') formField = 'birthday';
          if (field === 'department' || field === 'department_id') formField = 'department_id';
          if (field === 'designation' || field === 'designation_id') formField = 'designation_id';
          if (field === 'avatar' || field === 'avatar_url') formField = 'avatar_url';

          setError(formField as any, {
            type: 'server',
            message: Array.isArray(messages) ? messages.join(', ') : String(messages)
          });
        });
        errorMessage = "Please fix the validation errors.";
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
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
              <div className="employee__profile-change flex flex-col items-center justify-center p-4 mb-6">
                <div className="employee__profile-preview relative group cursor-pointer" onClick={() => document.getElementById('imageUpload')?.click()}>
                  <div
                    className="employee__profile-preview-box w-32 h-32 rounded-full border-4 border-white shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden shrink-0 transition-transform group-hover:scale-[1.02]"
                    id="imagePreview"
                  >
                    <StorageImage
                      src={uploadedImage ?? data?.avatar_url ?? data?.image ?? data?.avatar}
                      alt="Profile preview"
                      width={128}
                      height={128}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="employee__profile-edit absolute bottom-1 right-1 bg-primary text-white w-9 h-9 rounded-full flex items-center justify-center shadow-lg border-2 border-white group-hover:bg-primary-dark transition-all">
                    <input
                      type="file"
                      id="imageUpload"
                      accept=".png, .jpg, .jpeg"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <i className="fa-solid fa-camera text-sm"></i>
                  </div>
                </div>
                <p className="mt-3 text-[13px] font-semibold text-gray-700">Change Profile Picture</p>
                <ErrorMessage error={errors.avatar_url} />
              </div>
            </div>
            <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-3">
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
                  id="birthday"
                  optional
                />
                <div className="datepicker-style">
                  <DatePicker
                    id="birthday"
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
                </div>
                <ErrorMessage error={errors.birthday} />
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
                  disabled={!canChangeDesignation}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <FormLabel
                  label="Joining Date"
                  id="date_of_join"
                  optional
                />
                <div className="datepicker-style">
                  <DatePicker
                    id="date_of_join"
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
                </div>
                <ErrorMessage error={errors.date_of_join} />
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
                  error={errors.official_email as any}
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
                  error={errors.phone_alternate as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Blood Group"
                  id="blood_group"
                  type="text"
                  register={register("blood_group" as any)}
                  required={false}
                  error={errors.blood_group as any}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <SelectBox
                  id="marital_status"
                  label="Marital Status"
                  options={[{ value: "single", label: "Single" }, { value: "married", label: "Married" }, { value: "divorced", label: "Divorced" }, { value: "widowed", label: "Widowed" }]}
                  control={control}
                  isRequired={false}
                  error={errors.marital_status as any}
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
                <ErrorMessage error={errors.marriage_anniversary} />
              </div>
              {/* <div className="col-span-12 md:col-span-6">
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
              </div> */}
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Personality (16 Personalities Link)"
                  id="personality_type"
                  type="text"
                  register={register("personality_type")}
                  required={false}
                  error={errors.personality_type as any}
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
                  disabled={!canChangeDesignation}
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
                  disabled={!canChangeDesignation}
                />
              </div>
            </div>
            <div className="submit__btn text-center mt-[20px]">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={loading || isSubmitting}
                onClick={() => clearErrors()}
              >
                {loading || isSubmitting ? "Updating..." : "Submit"}
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateEmployeeProfileModal;
