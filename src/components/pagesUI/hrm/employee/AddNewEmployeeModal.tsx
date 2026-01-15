"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent, Box, Tab, Tabs } from "@mui/material";
import { statePropsType } from "@/interface/common.interface";
import { IEmployee } from "@/interface/employeeClient.interface";
import { useForm, useFieldArray, FormProvider } from "react-hook-form";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import InputField from "@/components/elements/SharedInputs/InputField";
import SelectBox from "@/components/elements/SharedInputs/SelectBox";
import DatePicker from "react-datepicker";
import ErrorMessage from "@/components/error-message/ErrorMessage";
import { employeeDesignationData } from "@/data/dropdown-data"; // We might need dynamic designation data later

// Tab Panel Component
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const AddNewEmployeeModal = ({ open, setOpen, refetch, editId }: statePropsType) => {
  const [tabValue, setTabValue] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [designations, setDesignations] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [managers, setManagers] = useState<any[]>([]);

  const methods = useForm<IEmployee>({
    defaultValues: {
      first_name: "",
      last_name: "",
      official_email: "",
      personal_email: "",
      phone: "",
      phone_alternate: "",
      username: "",
      employee_id: "",
      gender: "",
      blood_group: "",
      address: "",
      designation_id: "",
      department_id: "",
      status: "active",
      manager_id: "",
      team_lead_id: "",
      joining_date: "",
      work_anniversary: "",
      dob: "",
      marital_status: "",
      marriage_anniversary: "",
      personality_type: "",
      salary: "",
      separation_date: "",
      separation_reason: "",
      separation_destination: "",
      emergency_contacts: [
        { name: "", relationship: "", phone: "", address: "", type: "primary" },
        { name: "", relationship: "", phone: "", address: "", type: "secondary" }
      ],
      educations: [],
      experiences: [],
      bank_accounts: [],
      social_links: {
        facebook: "",
        twitter: "",
        linkedin: "",
        instagram: ""
      },
      increments: [],
    }
  });

  const { register, handleSubmit, control, formState: { errors },
    reset,
    setValue,
    watch,
    setError,
  } = methods;

  const joining_date = watch("joining_date");
  const dob = watch("dob");
  const marriage_anniversary = watch("marriage_anniversary");

  // Fetch dynamic data
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [desRes, depRes, userRes] = await Promise.all([
          apiService.get("/tenant/designations"),
          apiService.get("/tenant/departments"),
          apiService.get("/tenant/users")
        ]);

        if (desRes) {
          const data = Array.isArray(desRes) ? desRes : (desRes.data || []);
          setDesignations(data.map((d: any) => ({ value: d.id, label: d.name })));
        }
        if (depRes) {
          const data = Array.isArray(depRes) ? depRes : (depRes.data || []);
          setDepartments(data.map((d: any) => ({ value: d.id, label: d.name })));
        }
        if (userRes) {
          const data = Array.isArray(userRes) ? userRes : (userRes.data || []);
          setManagers(data.map((u: any) => ({
            value: u.id,
            label: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.name
          })));
        }
      } catch (error) {
        console.error("Failed to fetch dropdown data", error);
      }
    };
    if (open) {
      fetchData();
      if (!editId) {
        reset({
          emergency_contacts: [
            { name: "", relationship: "", phone: "", address: "", type: "primary" },
            { name: "", relationship: "", phone: "", address: "", type: "secondary" }
          ],
          educations: [],
          experiences: [],
          bank_accounts: [],
          social_links: {},
          increments: [],
        });
        setAvatarPreview(null);
        setTabValue(0);
      }
    }
  }, [open, editId]);

  // Fetch employee data for editing
  React.useEffect(() => {
    if (open && editId) {
      const fetchEmployee = async () => {
        setIsLoading(true);
        try {
          const response = await apiService.get(`/tenant/users/${editId}`);
          // Assuming response structure, adjust as needed based on actual API return
          const userData = response.data || response;

          // Pre-process data for form

          // Emergency contacts - ensure we have at least 2 slots for the UI
          let eContacts = userData.emergency_contacts || [];
          if (eContacts.length === 0) {
            eContacts = [
              { name: "", relationship: "", phone: "", address: "", type: "primary" },
              { name: "", relationship: "", phone: "", address: "", type: "secondary" }
            ];
          } else if (eContacts.length === 1) {
            eContacts.push({ name: "", relationship: "", phone: "", address: "", type: "secondary" });
          }

          // Handle image preview
          if (userData.image) {
            setAvatarPreview(userData.image);
          } else {
            setAvatarPreview(null);
          }

          // Normalize data to avoid null values in form fields (prevents React/MUI warnings)
          const normalizedData = Object.keys(userData).reduce((acc: any, key) => {
            acc[key] = userData[key] === null ? "" : userData[key];
            return acc;
          }, {});

          reset({
            ...normalizedData,
            designation_id: userData.designation_id || "",
            department_id: userData.department_id || "",
            manager_id: userData.manager_id || "",
            team_lead_id: userData.team_lead_id || "",
            emergency_contacts: eContacts,
            // Make sure nested arrays are at least empty arrays if null
            educations: userData.educations || [],
            experiences: userData.experiences || [],
            bank_accounts: userData.bank_accounts || [],
            increments: userData.increments || [],
            social_links: userData.social_links || {},
            passport: userData.passport || {}
          });
        } catch (error) {
          console.error("Failed to fetch employee details", error);
          toast.error("Failed to load employee details");
          setOpen(false);
        } finally {
          setIsLoading(false);
        }
      };
      fetchEmployee();
    }
  }, [open, editId]);


  // Field Arrays for dynamic sections
  /* const { fields: emergencyFields, append: appendEmergency, remove: removeEmergency } = useFieldArray({
    control,
    name: "emergency_contacts"
  }); */

  const { fields: educationFields, append: appendEducation, remove: removeEducation } = useFieldArray({
    control,
    name: "educations"
  });

  const { fields: experienceFields, append: appendExperience, remove: removeExperience } = useFieldArray({
    control,
    name: "experiences"
  });

  const { fields: bankFields, append: appendBank, remove: removeBank } = useFieldArray({
    control,
    name: "bank_accounts"
  });

  const { fields: incrementFields, append: appendIncrement, remove: removeIncrement } = useFieldArray({
    control,
    name: "increments"
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleToggle = () => {
    setOpen(!open);
    if (!open) {
      // Resetting when opening new (handled in useEffect), but cleaning up on close is good too
      setTabValue(0);
      setAvatarPreview(null);
      reset();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: any) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue(fieldName, file);
      if (fieldName === 'image') {
        setAvatarPreview(URL.createObjectURL(file));
      }
    }
  };

  const onSubmit = async (data: IEmployee) => {
    setIsLoading(true);
    try {
      // Create FormData for file upload and complex nested data
      const formData = new FormData();

      // If editing, use PUT method simulation for Laravel
      if (editId) {
        formData.append('_method', 'PUT');
      }

      // Basic Info
      formData.append('first_name', data.first_name || "");
      formData.append('last_name', data.last_name || "");
      formData.append('email', data.email || "");
      formData.append('phone', data.phone || "");
      if (data.username) formData.append('username', data.username);
      if (data.employee_id) formData.append('employee_id', data.employee_id);
      if (data.joining_date) {
        formData.append('joining_date', data.joining_date);
        formData.append('date_of_join', data.joining_date);
      }
      if (data.address) formData.append('address', data.address);
      if (data.designation_id) formData.append('designation_id', String(data.designation_id));
      if (data.department_id) formData.append('department_id', String(data.department_id));
      if (data.status) formData.append('status', data.status);
      if (data.manager_id) formData.append('manager_id', String(data.manager_id));
      if (data.team_lead_id) formData.append('team_lead_id', String(data.team_lead_id));
      if (data.gender) formData.append('gender', data.gender || "");
      if (data.dob) formData.append('dob', data.dob || "");

      // New Fields
      if (data.official_email) formData.append('official_email', data.official_email || "");
      if (data.personal_email) formData.append('personal_email', data.personal_email || "");
      if (data.phone_alternate) formData.append('phone_alternate', data.phone_alternate || "");
      if (data.marital_status) formData.append('marital_status', data.marital_status || "");
      if (data.marriage_anniversary) formData.append('marriage_anniversary', data.marriage_anniversary || "");
      if (data.blood_group) formData.append('blood_group', data.blood_group || "");
      if (data.personality_type) formData.append('personality_type', data.personality_type || "");
      if (data.work_anniversary) formData.append('work_anniversary', data.work_anniversary || "");
      if (data.salary) formData.append('salary', String(data.salary || ""));
      if (data.separation_date) formData.append('separation_date', data.separation_date || "");
      if (data.separation_reason) formData.append('separation_reason', data.separation_reason || "");
      if (data.separation_destination) formData.append('separation_destination', data.separation_destination || "");

      // Handle Avatar
      if (data.image instanceof File) {
        formData.append('avatar', data.image);
      }

      // Handle Nested Arrays - Laravel expects array syntax: emergency_contacts[0][name]
      // Primary Contact (Index 0)
      if (data.emergency_contacts && data.emergency_contacts[0]) {
        const contact = data.emergency_contacts[0];
        formData.append(`emergency_contacts[0][name]`, contact.name || "");
        formData.append(`emergency_contacts[0][relationship]`, contact.relationship || "");
        formData.append(`emergency_contacts[0][phone]`, contact.phone || "");
        formData.append(`emergency_contacts[0][type]`, contact.type || "primary");
        if (contact.email) formData.append(`emergency_contacts[0][email]`, contact.email || "");
        if (contact.address) formData.append(`emergency_contacts[0][address]`, contact.address || "");
      }

      // Secondary Contact (Index 1)
      if (data.emergency_contacts && data.emergency_contacts[1]) {
        const contact = data.emergency_contacts[1];
        // Only send if at least name or phone is present to avoid sending empty secondary contact
        if (contact.name || contact.phone) {
          formData.append(`emergency_contacts[1][name]`, contact.name || "");
          formData.append(`emergency_contacts[1][relationship]`, contact.relationship || "");
          formData.append(`emergency_contacts[1][phone]`, contact.phone || "");
          formData.append(`emergency_contacts[1][type]`, contact.type || "secondary");
          if (contact.email) formData.append(`emergency_contacts[1][email]`, contact.email || "");
          if (contact.address) formData.append(`emergency_contacts[1][address]`, contact.address || "");
        }
      }

      data.educations?.forEach((edu, index) => {
        formData.append(`educations[${index}][institution]`, edu.institution || "");
        formData.append(`educations[${index}][degree]`, edu.degree || "");
        formData.append(`educations[${index}][start_date]`, edu.start_date || "");
        formData.append(`educations[${index}][end_date]`, edu.end_date || "");
      });

      data.experiences?.forEach((exp, index) => {
        formData.append(`experiences[${index}][company_name]`, exp.company_name || "");
        formData.append(`experiences[${index}][designation]`, exp.designation || "");
        formData.append(`experiences[${index}][start_date]`, exp.start_date || "");
        formData.append(`experiences[${index}][end_date]`, exp.end_date || "");
      });

      data.bank_accounts?.forEach((bank, index) => {
        formData.append(`bank_accounts[${index}][account_holder]`, bank.account_holder || "");
        formData.append(`bank_accounts[${index}][account_number]`, bank.account_number || "");
        formData.append(`bank_accounts[${index}][bank_name]`, bank.bank_name || "");
        formData.append(`bank_accounts[${index}][branch_name]`, bank.branch_name || "");
        if (bank.swift_code) formData.append(`bank_accounts[${index}][swift_code]`, bank.swift_code || "");
      });

      data.increments?.forEach((inc, index) => {
        formData.append(`increments[${index}][date]`, inc.date || "");
        formData.append(`increments[${index}][new_role]`, inc.new_role || "");
        formData.append(`increments[${index}][new_salary]`, String(inc.new_salary || ""));
        formData.append(`increments[${index}][increment_type]`, inc.increment_type || "");
        formData.append(`increments[${index}][tenure_months]`, String(inc.tenure_months || 0));
      });

      // Passport
      // if (data.passport) {
      //   formData.append('passport[passport_number]', data.passport.passport_number || "");
      //   formData.append('passport[issue_date]', data.passport.issue_date || "");
      //   formData.append('passport[expiry_date]', data.passport.expiry_date || "");
      //   formData.append('passport[country]', data.passport.country || "");
      //   if (data.passport.scan_copy instanceof File) {
      //     formData.append('passport[scan_copy]', data.passport.scan_copy);
      //   }
      // }

      // Social Profile
      if (data.social_links) {
        if (data.social_links.facebook) formData.append('social_profile[facebook]', data.social_links.facebook || "");
        if (data.social_links.twitter) formData.append('social_profile[twitter]', data.social_links.twitter || "");
        if (data.social_links.linkedin) formData.append('social_profile[linkedin]', data.social_links.linkedin || "");
        if (data.social_links.instagram) formData.append('social_profile[instagram]', data.social_links.instagram || "");
      }

      let response;
      if (editId) {
        response = await apiService.post(`/tenant/users/${editId}`, formData);
        toast.success("Employee updated successfully!");
      } else {
        response = await apiService.post("/tenant/users", formData);
        toast.success("Employee added successfully!");
      }

      setOpen(false);
      if (refetch) refetch();
      if (!editId) reset();
    } catch (error: any) {
      console.error(editId ? "Failed to update employee:" : "Failed to add employee:", error);
      let errorMessage = error.response?.data?.message || (editId ? "Failed to update employee" : "Failed to add employee");

      if (error?.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, messages]: [string, any]) => {
          // Map backend field names to frontend if they differ
          let formField = field;
          if (field === 'date_of_join') formField = 'joining_date';

          // If the field is nested (e.g., bank_accounts.0.account_holder)
          // it should match the react-hook-form path registered in AddNewEmployeeModal
          setError(formField as any, {
            type: 'server',
            message: Array.isArray(messages) ? messages.join(', ') : String(messages)
          });
        });
        errorMessage = "Please fix the validation errors.";
      }

      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleToggle} fullWidth maxWidth="lg">
      <DialogTitle>
        <div className="flex justify-between items-center">
          <h5 className="modal-title">{editId ? "Edit Employee" : "Add New Employee"}</h5>
          <button onClick={handleToggle} type="button" className="bd-btn-close">
            <i className="fa-solid fa-xmark-large"></i>
          </button>
        </div>
      </DialogTitle>
      <DialogContent className="common-scrollbar max-h-screen overflow-y-auto p-0">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={handleTabChange} aria-label="employee tabs" variant="scrollable" scrollButtons="auto">
                <Tab label="Basic Info" />
                <Tab label="Work Details" />
                <Tab label="Personal Info" />
                <Tab label="Emergency Contacts" />
                <Tab label="Education & Exp" />
                <Tab label="Salary & Increments" />
                <Tab label="Separation" />
                <Tab label="Other (Bank/Social)" />
              </Tabs>
            </Box>

            {/* Basic Info Tab */}
            <CustomTabPanel value={tabValue} index={0}>
              <div className="grid grid-cols-12 gap-5">
                <div className="col-span-12 md:col-span-6">
                  <InputField label="First Name" id="first_name" type="text" register={register("first_name", { required: "First Name is required" })} error={errors.first_name} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Last Name" id="last_name" type="text" register={register("last_name", { required: "Last Name is required" })} error={errors.last_name} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Official Email" id="official_email" type="email" register={register("official_email", { required: "Official Email is required" })} error={errors.official_email} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Personal Email" id="personal_email" type="email" register={register("personal_email")} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Phone" id="phone" type="text" register={register("phone", { required: "Phone is required" })} error={errors.phone} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Alternate Contact No." id="phone_alternate" type="text" register={register("phone_alternate")} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Username (Optional)" id="username" type="text" register={register("username")} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Employee ID" id="employee_id" type="text" register={register("employee_id")} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="gender" label="Gender" options={[{ value: "male", label: "Male" }, { value: "female", label: "Female" }, { value: "other", label: "Other" }]} control={control} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Blood Group" id="blood_group" type="text" register={register("blood_group")} />
                </div>
                <div className="col-span-12">
                  <InputField label="Address" id="address" isTextArea={true} register={register("address")} error={errors.address} />
                </div>
              </div>
            </CustomTabPanel>

            {/* Work Details Tab */}
            <CustomTabPanel value={tabValue} index={1}>
              <div className="grid grid-cols-12 gap-5">
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="designation_id" label="Designation" options={designations} control={control} error={errors.designation_id} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="department_id" label="Department" options={departments} control={control} error={errors.department_id} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="status" label="Status" options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} control={control} error={errors.status} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="manager_id" label="Line Manager" options={managers} control={control} error={errors.manager_id} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="team_lead_id" label="Team Lead" options={managers} control={control} error={errors.team_lead_id} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <label className="block text-sm font-medium mb-1">Joining Date</label>
                  <DatePicker
                    id="joining_date"
                    selected={joining_date ? new Date(joining_date) : null}
                    onChange={(date) => setValue("joining_date", date?.toISOString().split('T')[0] || "")}
                    dateFormat="yyyy-MM-dd"
                    className="form-control"
                    placeholderText="Select Joining Date"
                  />
                  <ErrorMessage error={errors.joining_date} />
                </div>
                {/* <div className="col-span-12 md:col-span-6">
                  <label className="block text-sm font-medium mb-1">Work Anniversary</label>
                  <input type="date" className="form-control w-full p-2 border rounded" {...register("work_anniversary")} />
                </div> */}
              </div>
            </CustomTabPanel>

            {/* Personal Info Tab */}
            <CustomTabPanel value={tabValue} index={2}>
              <div className="grid grid-cols-12 gap-5">
                <div className="col-span-12 md:col-span-6">
                  <label className="block text-sm font-medium mb-1">Date of Birth</label>
                  <DatePicker
                    id="dob"
                    selected={dob ? new Date(dob) : null}
                    onChange={(date) => setValue("dob", date?.toISOString().split('T')[0] || "")}
                    dateFormat="yyyy-MM-dd"
                    className="form-control"
                    placeholderText="Select DOB"
                  />
                  <ErrorMessage error={errors.dob} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="marital_status" label="Marital Status" options={[{ value: "single", label: "Single" }, { value: "married", label: "Married" }, { value: "divorced", label: "Divorced" }, { value: "widowed", label: "Widowed" }]} control={control} error={errors.marital_status} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <label className="block text-sm font-medium mb-1">Marriage Date</label>
                  <DatePicker
                    id="marriage_anniversary"
                    selected={marriage_anniversary ? new Date(marriage_anniversary) : null}
                    onChange={(date) => setValue("marriage_anniversary", date?.toISOString().split('T')[0] || "")}
                    dateFormat="yyyy-MM-dd"
                    className="form-control"
                    placeholderText="Select Anniversary"
                  />
                  <ErrorMessage error={errors.marriage_anniversary} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Personality Type" id="personality_type" type="text" register={register("personality_type")} error={errors.personality_type} />
                </div>
                <div className="col-span-12">
                  <label className="block text-sm font-medium mb-1">Profile Picture</label>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <i className="fa-solid fa-user text-3xl text-gray-400"></i>
                      )}
                    </div>
                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'image')} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-dark" />
                  </div>
                </div>
              </div>
            </CustomTabPanel>

            {/* Emergency Contacts Tab */}
            <CustomTabPanel value={tabValue} index={3}>
              {/* Primary Contact */}
              <div className="border p-4 rounded mb-4">
                <h6 className="mb-3 font-bold text-primary">Primary Contact</h6>
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Name" id={`emergency_contacts.0.name`} type="text" register={register(`emergency_contacts.0.name` as any, { required: "Primary Contact Name is required" })} />
                    <ErrorMessage error={errors?.emergency_contacts?.[0]?.name} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Relationship" id={`emergency_contacts.0.relationship`} type="text" register={register(`emergency_contacts.0.relationship` as any, { required: "Primary Contact Relationship is required" })} />
                    <ErrorMessage error={errors?.emergency_contacts?.[0]?.relationship} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Phone" id={`emergency_contacts.0.phone`} type="text" register={register(`emergency_contacts.0.phone` as any, { required: "Primary Contact Phone is required" })} />
                    <ErrorMessage error={errors?.emergency_contacts?.[0]?.phone} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <SelectBox id="emergency_contacts.0.type" label="Contact Type" options={[{ value: "primary", label: "Primary" }, { value: "secondary", label: "Secondary" }]} control={control} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Email (Optional)" id={`emergency_contacts.0.email`} type="email" register={register(`emergency_contacts.0.email` as any)} error={errors?.emergency_contacts?.[0]?.email as any} />
                  </div>
                  <div className="col-span-12">
                    <InputField label="Address (Optional)" id={`emergency_contacts.0.address`} isTextArea={true} register={register(`emergency_contacts.0.address` as any)} error={errors?.emergency_contacts?.[0]?.address as any} />
                  </div>
                </div>
              </div>

              {/* Secondary Contact */}
              <div className="border p-4 rounded mb-4">
                <h6 className="mb-3 font-bold text-gray-600">Secondary Contact (Optional)</h6>
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Name" id={`emergency_contacts.1.name`} type="text" register={register(`emergency_contacts.1.name` as any)} error={errors?.emergency_contacts?.[1]?.name as any} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Relationship" id={`emergency_contacts.1.relationship`} type="text" register={register(`emergency_contacts.1.relationship` as any)} error={errors?.emergency_contacts?.[1]?.relationship as any} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Phone" id={`emergency_contacts.1.phone`} type="text" register={register(`emergency_contacts.1.phone` as any)} error={errors?.emergency_contacts?.[1]?.phone as any} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <SelectBox id="emergency_contacts.1.type" label="Contact Type" options={[{ value: "primary", label: "Primary" }, { value: "secondary", label: "Secondary" }]} control={control} error={errors?.emergency_contacts?.[1]?.type as any} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Email (Optional)" id={`emergency_contacts.1.email`} type="email" register={register(`emergency_contacts.1.email` as any)} error={errors?.emergency_contacts?.[1]?.email as any} />
                  </div>
                  <div className="col-span-12">
                    <InputField label="Address (Optional)" id={`emergency_contacts.1.address`} isTextArea={true} register={register(`emergency_contacts.1.address` as any)} error={errors?.emergency_contacts?.[1]?.address as any} />
                  </div>
                </div>
              </div>
            </CustomTabPanel>

            {/* Education & Experience Tab */}
            <CustomTabPanel value={tabValue} index={4}>
              <div className="mb-8">
                <h5 className="mb-4 text-lg font-bold">Education</h5>
                {educationFields.map((field, index) => (
                  <div key={field.id} className="border p-4 rounded mb-4 relative bg-gray-50">
                    <button type="button" onClick={() => removeEducation(index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
                      <i className="fa-solid fa-trash"></i>
                    </button>
                    <div className="grid grid-cols-12 gap-4">
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="Institution" id={`educations.${index}.institution`} type="text" register={register(`educations.${index}.institution` as any, { required: "Required" })} error={errors?.educations?.[index]?.institution as any} />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="Degree" id={`educations.${index}.degree`} type="text" register={register(`educations.${index}.degree` as any, { required: "Required" })} error={errors?.educations?.[index]?.degree as any} />
                      </div>
                      <div className="col-span-12 md:col-span-6 col-span-6">
                        <label className="block text-sm font-medium mb-1">Start Date</label>
                        <input type="date" className="form-control w-full" {...register(`educations.${index}.start_date` as any)} />
                        <ErrorMessage error={errors?.educations?.[index]?.start_date} />
                      </div>
                      <div className="col-span-12 md:col-span-6 col-span-6">
                        <label className="block text-sm font-medium mb-1">End Date</label>
                        <input type="date" className="form-control w-full" {...register(`educations.${index}.end_date` as any)} />
                        <ErrorMessage error={errors?.educations?.[index]?.end_date} />
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="btn btn-outline-primary" onClick={() => appendEducation({ institution: "", degree: "", start_date: "", end_date: "" })}>
                  + Add Education
                </button>
              </div>

              <hr className="my-6" />

              <div>
                <h5 className="mb-4 text-lg font-bold">Experience</h5>
                {experienceFields.map((field, index) => (
                  <div key={field.id} className="border p-4 rounded mb-4 relative bg-gray-50">
                    <button type="button" onClick={() => removeExperience(index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
                      <i className="fa-solid fa-trash"></i>
                    </button>
                    <div className="grid grid-cols-12 gap-4">
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="Company Name" id={`experiences.${index}.company_name`} type="text" register={register(`experiences.${index}.company_name` as any, { required: "Required" })} error={errors?.experiences?.[index]?.company_name as any} />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="Designation" id={`experiences.${index}.designation`} type="text" register={register(`experiences.${index}.designation` as any, { required: "Required" })} error={errors?.experiences?.[index]?.designation as any} />
                      </div>
                      <div className="col-span-12 md:col-span-6 col-span-6">
                        <label className="block text-sm font-medium mb-1">Start Date</label>
                        <input type="date" className="form-control w-full" {...register(`experiences.${index}.start_date` as any)} />
                        <ErrorMessage error={errors?.experiences?.[index]?.start_date} />
                      </div>
                      <div className="col-span-12 md:col-span-6 col-span-6">
                        <label className="block text-sm font-medium mb-1">End Date</label>
                        <input type="date" className="form-control w-full" {...register(`experiences.${index}.end_date` as any)} />
                        <ErrorMessage error={errors?.experiences?.[index]?.end_date} />
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="btn btn-outline-primary" onClick={() => appendExperience({ company_name: "", designation: "", start_date: "", end_date: "" })}>
                  + Add Experience
                </button>
              </div>
            </CustomTabPanel>

            {/* Salary & Increments Tab */}
            <CustomTabPanel value={tabValue} index={5}>
              <div className="mb-8 p-4 bg-primary-light rounded border border-primary-dark">
                <h5 className="mb-4 text-lg font-bold">Current Salary</h5>
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Current Salary" id="salary" type="text" register={register("salary")} error={errors.salary} />
                  </div>
                </div>
              </div>

              <h5 className="mb-4 text-lg font-bold">Salary History (Increments)</h5>
              {incrementFields.map((field, index) => (
                <div key={field.id} className="border p-4 rounded mb-4 relative bg-gray-50">
                  <button type="button" onClick={() => removeIncrement(index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
                    <i className="fa-solid fa-trash"></i>
                  </button>
                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12 md:col-span-4">
                      <label className="block text-sm font-medium mb-1">Date</label>
                      <input type="date" className="form-control w-full" {...register(`increments.${index}.date` as any)} />
                      <ErrorMessage error={errors?.increments?.[index]?.date} />
                    </div>
                    <div className="col-span-12 md:col-span-4">
                      <InputField label="New Role/Designation" id={`increments.${index}.new_role`} type="text" register={register(`increments.${index}.new_role` as any)} error={errors?.increments?.[index]?.new_role as any} />
                    </div>
                    <div className="col-span-12 md:col-span-4">
                      <InputField label="New Salary" id={`increments.${index}.new_salary`} type="text" register={register(`increments.${index}.new_salary` as any)} error={errors?.increments?.[index]?.new_salary as any} />
                    </div>
                    <div className="col-span-12 md:col-span-6">
                      <InputField label="Increment Type (Annual, Performance, etc.)" id={`increments.${index}.increment_type`} type="text" register={register(`increments.${index}.increment_type` as any)} error={errors?.increments?.[index]?.increment_type as any} />
                    </div>
                    <div className="col-span-12 md:col-span-6">
                      <InputField label="Tenure in Months" id={`increments.${index}.tenure_months`} type="number" register={register(`increments.${index}.tenure_months` as any)} error={errors?.increments?.[index]?.tenure_months as any} />
                    </div>
                  </div>
                </div>
              ))}
              <button type="button" className="btn btn-outline-primary" onClick={() => appendIncrement({ date: "", new_role: "", new_salary: "", increment_type: "", tenure_months: 0 })}>
                + Add Salary Increment
              </button>
            </CustomTabPanel>

            {/* Separation Tab */}
            <CustomTabPanel value={tabValue} index={6}>
              <div className="grid grid-cols-12 gap-5">
                <div className="col-span-12 md:col-span-4">
                  <label className="block text-sm font-medium mb-1">Separation Date</label>
                  <input type="date" className="form-control w-full p-2 border rounded" {...register("separation_date")} />
                  <ErrorMessage error={errors.separation_date} />
                </div>
                <div className="col-span-12 md:col-span-8">
                  <InputField label="Reason for Separation" id="separation_reason" isTextArea={true} register={register("separation_reason")} error={errors.separation_reason} />
                </div>
                <div className="col-span-12">
                  <InputField label="Destination Details (Company/Role/Salary)" id="separation_destination" isTextArea={true} register={register("separation_destination")} error={errors.separation_destination} />
                </div>
              </div>
            </CustomTabPanel>

            {/* Other Tab */}
            <CustomTabPanel value={tabValue} index={7}>
              <h5 className="mb-4 text-lg font-bold">Bank Accounts</h5>
              {bankFields.map((field, index) => (
                <div key={field.id} className="border p-4 rounded mb-4 relative">
                  <button type="button" onClick={() => removeBank(index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
                    <i className="fa-solid fa-trash"></i>
                  </button>
                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12 md:col-span-6">
                      <InputField label="Account Holder Name" id={`bank_accounts[${index}][account_holder]`} type="text" register={register(`bank_accounts.${index}.account_holder` as any)} error={errors.bank_accounts?.[index]?.account_holder as any} />
                    </div>
                    <div className="col-span-12 md:col-span-6">
                      <InputField label="Account Number" id={`bank_accounts.${index}.account_number`} type="text" register={register(`bank_accounts.${index}.account_number` as any)} error={errors.bank_accounts?.[index]?.account_number as any} />
                    </div>
                    <div className="col-span-12 md:col-span-6">
                      <InputField label="Bank Name" id={`bank_accounts.${index}.bank_name`} type="text" register={register(`bank_accounts.${index}.bank_name` as any)} error={errors.bank_accounts?.[index]?.bank_name as any} />
                    </div>
                    <div className="col-span-12 md:col-span-6">
                      <InputField label="Branch Name" id={`bank_accounts.${index}.branch_name`} type="text" register={register(`bank_accounts.${index}.branch_name` as any)} error={errors.bank_accounts?.[index]?.branch_name as any} />
                    </div>
                  </div>
                </div>
              ))}
              <button type="button" className="btn btn-outline-primary mb-8" onClick={() => appendBank({ account_holder: "", account_number: "", bank_name: "", branch_name: "" })}>
                + Add Bank Account
              </button>

              <hr className="my-6" />

              <h5 className="mb-4 text-lg font-bold">Social Profiles</h5>
              <div className="grid grid-cols-12 gap-5 mb-8">
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Facebook" id="social_links.facebook" type="text" register={register("social_links.facebook")} error={errors.social_links?.facebook as any} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="LinkedIn" id="social_links.linkedin" type="text" register={register("social_links.linkedin")} error={errors.social_links?.linkedin as any} />
                </div>
              </div>

              <hr className="my-6" />

              <h5 className="mb-4 text-lg font-bold">Passport Details</h5>
              <div className="grid grid-cols-12 gap-5">
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Passport Number" id="passport.passport_number" type="text" register={register("passport.passport_number" as any)} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Country" id="passport.country" type="text" register={register("passport.country" as any)} />
                </div>
              </div>
            </CustomTabPanel>

            <div className="p-4 border-t flex justify-end gap-3 mt-4">
              <button className="btn btn-danger" type="button" onClick={handleToggle}>
                Cancel
              </button>
              <button className="btn btn-primary" type="submit" disabled={isLoading}>
                {isLoading ? "Saving..." : "Save Employee"}
              </button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default AddNewEmployeeModal;
