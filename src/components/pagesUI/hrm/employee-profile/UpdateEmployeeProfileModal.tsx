import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { IEmployeeProfileDetails } from "@/interface";
import { employeeDesignationData, genderData } from "@/data/dropdown-data";
import { useForm } from "react-hook-form";
import InputField from "@/components/elements/SharedInputs/InputField";
import FormLabel from "@/components/elements/SharedInputs/FormLabel";
import DatePicker from "react-datepicker";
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
}: employeestatePropsType & { departments?: any[], designations?: any[] }) => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectStartDate, setSelectStartDate] = useState<Date | null>(
    new Date()
  );
  const [selectDateOfBirth, setSelectDateOfBirth] = useState<Date | null>(
    new Date()
  );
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
        firstName: data?.first_name || '',
        lastName: data?.last_name || '',
        employeeId: data?.employee_id || '',
        contactNumber: data?.phone || '',
        email: data?.email || '',
        address: data?.address || '',
        gender: data?.gender || '',
        department: data?.department || '',
        employeeDesignation: data?.designation || '',
      }
    });
  const handleToggle = () => setOpen(!open);

  // Initialize date pickers with user data
  React.useEffect(() => {
    if (data?.birthday) {
      setSelectDateOfBirth(new Date(data.birthday));
    }
    if (data?.date_of_join) {
      setSelectStartDate(new Date(data.date_of_join));
    }
    if (data?.avatar_url) {
      setUploadedImage(data.avatar_url);
    }
  }, [data]);

  //handle image upload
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

// handle submit form
const onSubmit = async (formData: IEmployeeProfileDetails) => {
  console.log('Form submitted with data:', formData);
  console.log('Current errors before clear:', errors);
  
  // Clear previous errors before new submission
  clearErrors();
  console.log('Errors after clear:', errors);
  
  try {
    // Prepare the payload with all form data
    const payload = {
      first_name: formData.firstName || '',
      last_name: formData.lastName || '',
      employee_id: formData.employeeId || '',
      phone: formData.contactNumber || '',
      email: formData.email || '',
      address: formData.address || '',
      gender: formData.gender || '',
      department: formData.department || '',
      designation: formData.employeeDesignation || '',
      birthday: selectDateOfBirth ? selectDateOfBirth.toISOString().split('T')[0] : null,
      date_of_join: selectStartDate ? selectStartDate.toISOString().split('T')[0] : null,
      avatar_url: uploadedImage || data?.avatar_url || null,
    };

    // Make API call to update employee profile
    const response = await apiService.put(`/tenant/users/${data?.id}`, payload);
    
    // Handle successful response
    toast.success("Profile updated successfully!");
    reset();
    handleToggle();
  } catch (error) {
    console.error('Error updating profile:', error);
    let errorMessage = 'Failed to update profile';
    
    // Handle Error object from apiService
    if (error instanceof Error && error.message.includes('HTTP 422:')) {
      try {
        const errorData = JSON.parse(error.message.split('HTTP 422: ')[1]);
        if (errorData.errors) {
          console.log('Setting errors for fields:', errorData.errors);
          // Set field-level errors for react-hook-form
          Object.entries(errorData.errors).forEach(([field, messages]) => {
            const fieldName = field === 'employee_id' ? 'employeeId' : 
                            field === 'first_name' ? 'firstName' :
                            field === 'last_name' ? 'lastName' :
                            field === 'birthday' ? 'dateOfBirth' :
                            field === 'department' ? 'department' :
                            field === 'designation' ? 'employeeDesignation' : field;
            console.log(`Setting error for ${field} -> ${fieldName}:`, messages);
            setError(fieldName as any, {
              type: 'server',
              message: Array.isArray(messages) ? messages.join(', ') : String(messages)
            });
          });
          console.log('Errors after setting:', errors);
          // Show only the main message in toast
          errorMessage = errorData.message || 'Validation errors occurred';
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (parseError) {
        console.error('Failed to parse error:', parseError);
      }
    }
    // Handle object error with response property
    else if (error && typeof error === 'object' && 'response' in error) {
      const errorResponse: any = error.response;
      if (errorResponse?.data?.errors) {
        const errors = errorResponse.data.errors;
        const errorMessages = Object.entries(errors).map(([field, messages]) => {
          const fieldMessages = Array.isArray(messages) ? messages.join(', ') : messages;
          return `${field}: ${fieldMessages}`;
        }).join('\n');
        errorMessage = `Validation errors:\n${errorMessages}`;
      } else if (errorResponse?.data?.message) {
        errorMessage = errorResponse.data.message;
      }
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
        <form onSubmit={handleSubmit(onSubmit, (errors) => {
          console.log('Form validation errors:', errors);
          // Allow submission even with validation errors
          onSubmit(getValues());
        })}>
          <div className="card__wrapper">
            <div className="col-span-12">
              <div className="employee__profile-chnage">
                <div className="employee__profile-edit">
                  <input
                    type="file"
                    id="imageUpload"
                    accept=".png, .jpg, .jpeg"
                    onChange={handleImageUpload}
                  />
                  <label htmlFor="imageUpload"></label>
                </div>
                <div className="employee__profile-preview">
                  <div
                    className="employee__profile-preview-box"
                    id="imagePreview"
                    style={{
                      backgroundImage: `url(${
                        uploadedImage || data?.avatar_url || "/assets/images/avatar/avatar.png"
                      })`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0 gap-y-6">
              <div className="col-span-12 md:col-span-6 ">
                <InputField
                  label="First Name"
                  id="firstName"
                  type="text"
                  defaultValue={data?.first_name || ''}
                  register={register("firstName")}
                  required={false}
                  error={errors.firstName}
                />
                {errors.firstName && (
                  <div className="text-red-500 text-sm mt-1">
                    {errors.firstName.message}
                  </div>
                )}
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Last Name"
                  id="lastName"
                  type="text"
                  defaultValue={data?.last_name || ''}
                  register={register("lastName")}
                  required={false}
                  error={errors.lastName}
                />
                {errors.lastName && (
                  <div className="text-red-500 text-sm mt-1">
                    {errors.lastName.message}
                  </div>
                )}
              </div>

              <div className="col-span-12 md:col-span-6">
                <FormLabel
                  label="Date Of Birth"
                  id="selectStartDate"
                  optional
                />
                <div className="datepicker-style">
                  <DatePicker
                    id="selectStartDate"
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
                    className={`w-full ${errors.dateOfBirth ? 'is-invalid' : ''}`}
                    required={false}
                  />
                  {errors.dateOfBirth && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.dateOfBirth.message}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-span-12 md:col-span-6">
                <SelectBox
                  id="gender"
                  label="Gender"
                  options={genderData}
                  control={control}
                  defaultValue={data?.gender || ''}
                  isRequired={false}
                  error={errors.gender}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Employee ID"
                  id="employeeId"
                  type="text"
                  defaultValue={data?.employee_id || ''}
                  register={register("employeeId")}
                  required={false}
                  error={errors.employeeId}
                />
                {errors.employeeId && (
                  <div className="text-red-500 text-sm mt-1">
                    {errors.employeeId.message}
                  </div>
                )}
              </div>
              <div className="col-span-12 md:col-span-6">
                <FormLabel
                  label="Joining Date"
                  id="selectJoiningDate"
                  optional
                />
                <div className="datepicker-style">
                  <DatePicker
                    id="selectJoiningDate"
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
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Contact Number"
                  id="contactNumber"
                  type="text"
                  defaultValue={data?.phone || ''}
                  register={register("contactNumber")}
                  required={false}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <InputField
                  label="Email"
                  id="email"
                  type="text"
                  defaultValue={data?.email || ''}
                  register={register("email")}
                  required={false}
                />
              </div>
              <div className="col-span-12 text-center">
                <InputField
                  label="Address"
                  id="address"
                  isTextArea={true}
                  defaultValue={data?.address || ''}
                  register={register("address")}
                  required={false}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <SelectBox
                  id="department"
                  label="Department"
                  options={departmentOptions}
                  control={control}
                  defaultValue={data?.department || ''}
                  isRequired={false}
                  error={errors.department}
                />
                {errors.department && (
                  <div className="text-red-500 text-sm mt-1">
                    {errors.department.message}
                  </div>
                )}
              </div>
              <div className="col-span-12 md:col-span-6">
                <SelectBox
                  id="employeeDesignation"
                  label="Designation"
                  options={designationOptions}
                  control={control}
                  defaultValue={data?.designation || ''}
                  isRequired={false}
                  error={errors.employeeDesignation}
                />
                {errors.employeeDesignation && (
                  <div className="text-red-500 text-sm mt-1">
                    {errors.employeeDesignation.message}
                  </div>
                )}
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
