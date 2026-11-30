"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent, Box, Tab, Tabs } from "@mui/material";
import { statePropsType } from "@/interface/common.interface";
import { IEmployee } from "@/interface/employeeClient.interface";
import { useForm, useFieldArray, FormProvider, Controller } from "react-hook-form";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import InputField from "@/components/elements/SharedInputs/InputField";
import SelectBox from "@/components/elements/SharedInputs/SelectBox";
import SearchableSelectBox from "@/components/elements/SharedInputs/SearchableSelectBox";
import DatePicker from "react-datepicker";
import ErrorMessage from "@/components/error-message/ErrorMessage";
import { employeeDesignationData } from "@/data/dropdown-data"; // We might need dynamic designation data later
import { getImageUrl } from "@/lib/utils/imageUrl";
import StorageImage from "@/components/common/StorageImage";
import { useAuth } from "@/contexts/AuthContext";
import {
  HR_NON_ASSIGNABLE_ROLES,
  isHrOnlyRoleAssigner,
  isProtectedEmployeeRole,
  ROLE_NAMES,
} from "@/lib/accessControl";
import WeeklyScheduleTimeFields from "@/components/elements/SharedInputs/WeeklyScheduleTimeFields";
import DateScheduleOverrideFields from "@/components/elements/SharedInputs/DateScheduleOverrideFields";
import WeekendDaysField from "@/components/elements/SharedInputs/WeekendDaysField";
import {
  appendDateOverridesToFormData,
  appendWeekendDaysToFormData,
  appendWeeklyScheduleToFormData,
  createEmptyWeeklySchedule,
  normalizeDateOverridesFromApi,
  normalizeWeekendDaysFromApi,
  normalizeWeeklyScheduleFromApi,
  toTimeInputValue,
} from "@/lib/utils/weeklySchedule";

const toManagerOption = (user: {
  id: number | string;
  first_name?: string;
  last_name?: string;
  name?: string;
  email?: string;
  employee_id?: string;
}) => {
  const displayName =
    `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.name || "";
  const labelParts = [displayName, user.email, user.employee_id].filter(Boolean);
  return {
    value: user.id,
    label: labelParts.join(" — "),
  };
};

const appendManagerIfMissing = (
  options: Array<{ value: string | number; label: string | number }>,
  user?: {
    id?: number | string;
    first_name?: string;
    last_name?: string;
    name?: string;
    email?: string;
    employee_id?: string;
  } | null,
) => {
  if (!user?.id) return options;
  if (options.some((option) => String(option.value) === String(user.id))) {
    return options;
  }
  return [...options, toManagerOption(user as { id: number | string; first_name?: string; last_name?: string; name?: string; email?: string; employee_id?: string })];
};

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
      <Box sx={{ p: 3 }}>
        {children}
      </Box>
    </div>
  );
}

const AddNewEmployeeModal = ({ open, setOpen, refetch, editId, roleEditable = true }: statePropsType) => {
  const { user: authUser } = useAuth();
  const hrOnlyAssigner = isHrOnlyRoleAssigner(authUser);
  const [tabValue, setTabValue] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [designations, setDesignations] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [managers, setManagers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [readOnlyProtectedRole, setReadOnlyProtectedRole] = useState<string | null>(null);

  const methods = useForm<IEmployee>({
    mode: "all",
    defaultValues: {
      first_name: "",
      last_name: "",
      official_email: "",
      personal_email: "",
      phone: "",
      password: "",
      phone_alternate: "",
      username: "",
      employee_id: "",
      gender: "",
      blood_group: "",
      address: "",
      designation_id: "",
      department_id: "",
      role: ROLE_NAMES.EMPLOYEE,
      in_time: "",
      out_time: "",
      weekly_schedule: createEmptyWeeklySchedule(),
      schedule_date_overrides: [],
      weekend_days: null,
      status: "active",
      line_manager_id: "",
      lead_id: "",
      date_of_join: "",
      work_anniversary: "",
      birthday: "",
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

  const { register, handleSubmit, control, formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
    setError,
    clearErrors,
  } = methods;

  const date_of_join = watch("date_of_join");
  const birthday = watch("birthday");
  const marriage_anniversary = watch("marriage_anniversary");
  const selectedRole = watch("role");
  const selectedDepartmentId = watch("department_id");
  const selectedDepartmentWeekend =
    departments.find((d: any) => String(d.value) === String(selectedDepartmentId))?.weekend_days ?? null;
  const showRoleReadOnly = Boolean(readOnlyProtectedRole) || !roleEditable;
  const readOnlyRoleLabel = readOnlyProtectedRole || selectedRole || ROLE_NAMES.EMPLOYEE;

  // Consolidated Data Fetching
  React.useEffect(() => {
    const loadAllData = async () => {
      if (!open) return;

      setIsLoading(true);
      try {
        // Step 1: Fetch Dropdown Data (always needed)
        const [desRes, depRes, userRes, roleRes] = await Promise.all([
          apiService.get("/tenant/designations"),
          apiService.get("/tenant/departments"),
          apiService.get("/tenant/users"),
          apiService.get("/tenant/roles")
        ]);

        if (desRes) {
          const data = Array.isArray(desRes) ? desRes : (desRes.data || []);
          setDesignations(data.map((d: any) => ({ value: d.id, label: d.name })));
        }
        if (depRes) {
          const data = Array.isArray(depRes) ? depRes : (depRes.data || []);
          setDepartments(
            data.map((d: any) => ({
              value: d.id,
              label: d.name,
              weekend_days: normalizeWeekendDaysFromApi(d.effective_weekend_days),
            })),
          );
        }
        if (userRes) {
          const data = Array.isArray(userRes) ? userRes : (userRes.data || []);
          setManagers(
            data.map((u: any) => toManagerOption(u)),
          );
        }
        if (roleRes) {
          const data = Array.isArray(roleRes) ? roleRes : (roleRes.data || []);
          const mapped = data.map((r: any) => ({ value: r.name, label: r.name }));
          setRoles(
            hrOnlyAssigner
              ? mapped.filter(
                  (option: { value: string }) =>
                    !HR_NON_ASSIGNABLE_ROLES.includes(option.value as (typeof HR_NON_ASSIGNABLE_ROLES)[number]),
                )
              : mapped,
          );
        }

        // Step 2: Fetch Employee Data if Editing
        if (editId) {
          const response = await apiService.get(`/tenant/users/${editId}`);
          const userData = response.data || response;

          // Process Emergency Contacts
          let eContacts = userData.emergency_contacts || [];
          if (eContacts.length === 0) {
            eContacts = [
              { name: "", relationship: "", phone: "", address: "", type: "primary" },
              { name: "", relationship: "", phone: "", address: "", type: "secondary" }
            ];
          } else if (eContacts.length === 1) {
            eContacts.push({ name: "", relationship: "", phone: "", address: "", type: "secondary" });
          }

          // Handle Avatar Preview
          if (userData.avatar_url) {
            setAvatarPreview(getImageUrl(userData.avatar_url) ?? userData.avatar_url);
          } else {
            setAvatarPreview(null);
          }

          // Robust Field Mapping with Fallbacks
          const normalizedData: any = {};
          Object.keys(userData).forEach(key => {
            normalizedData[key] = userData[key] === null ? "" : userData[key];
          });

          reset({
            ...normalizedData,
            first_name: userData.first_name || userData.name?.split(" ")[0] || "",
            last_name: userData.last_name || userData.name?.split(" ").slice(1).join(" ") || "",
            official_email: userData.official_email || userData.email || "",
            personal_email: userData.personal_email || "",
            phone: userData.phone || "",
            date_of_join: userData.date_of_join || userData.joining_date || "",
            birthday: userData.birthday || userData.dob || "",
            designation_id: userData.designation_id || "",
            department_id: userData.department_id || "",
            line_manager_id:
              userData.line_manager_id ||
              userData.manager_id ||
              userData.line_manager?.id ||
              "",
            lead_id:
              userData.lead_id ||
              userData.team_lead_id ||
              userData.team_lead?.id ||
              "",
            status: userData.status || "active",
            emergency_contacts: eContacts,
            educations: userData.educations ? userData.educations.map((edu: any) => ({
              ...edu,
              start_year: edu.start_year || (edu.start_date ? new Date(edu.start_date).getFullYear().toString() : ""),
              end_year: edu.end_year || (edu.end_date ? new Date(edu.end_date).getFullYear().toString() : ""),
              type: edu.type || "academic", 
            })) : [],
            experiences: userData.experiences || [],
            bank_accounts: userData.bank_accounts || [],
            increments: userData.increments || [],
            social_links: userData.social_links || userData.social_profile || {},
            role: userData.roles && userData.roles.length > 0 ? userData.roles[0].name : "",
            in_time: toTimeInputValue(userData.in_time),
            out_time: toTimeInputValue(userData.out_time),
            weekly_schedule: normalizeWeeklyScheduleFromApi(userData.weekly_schedule),
            schedule_date_overrides: normalizeDateOverridesFromApi(userData.schedule_date_overrides),
            weekend_days: normalizeWeekendDaysFromApi(userData.weekend_days),
          });

          const loadedRole =
            userData.roles && userData.roles.length > 0 ? userData.roles[0].name : "";
          setReadOnlyProtectedRole(
            hrOnlyAssigner && isProtectedEmployeeRole(loadedRole) ? loadedRole : null,
          );

          setManagers((prev) => {
            let next = [...prev];
            next = appendManagerIfMissing(next, userData.line_manager);
            next = appendManagerIfMissing(next, userData.team_lead);
            return next;
          });
        } else {
          setReadOnlyProtectedRole(null);
          // Reset for "Add" mode
          reset({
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
            role: ROLE_NAMES.EMPLOYEE,
            in_time: "",
            out_time: "",
            weekly_schedule: createEmptyWeeklySchedule(),
            schedule_date_overrides: [],
            weekend_days: null,
            status: "active",
            line_manager_id: "",
            lead_id: "",
            date_of_join: "",
            birthday: "",
            marital_status: "",
            marriage_anniversary: "",
            personality_type: "",
            emergency_contacts: [
              { name: "", relationship: "", phone: "", address: "", type: "primary" },
              { name: "", relationship: "", phone: "", address: "", type: "secondary" }
            ],
            educations: [],
            experiences: [],
            bank_accounts: [],
            increments: [],
            social_links: {},
          });
          setAvatarPreview(null);
          setTabValue(0);
        }
      } catch (error) {
        console.error("Failed to load modal data:", error);
        toast.error("Failed to load details");
        if (editId) setOpen(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllData();
  }, [open, editId, reset, setOpen, hrOnlyAssigner]);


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
      if (fieldName === 'avatar_url') {
        setAvatarPreview(URL.createObjectURL(file));
      }
    }
  };

  const onSubmit = async (data: IEmployee) => {
    clearErrors();
    setIsLoading(true);
    try {
      const formData = new FormData();

      // If editing, use PUT method simulation for Laravel
      if (editId) {
        formData.append('_method', 'PUT');
      }

      // Basic Info
      formData.append('first_name', data.first_name || "");
      formData.append('last_name', data.last_name || "");
      formData.append('email', data.official_email || "");
      formData.append('phone', data.phone || "");
      if (data.password) formData.append('password', data.password);
      if (data.username) formData.append('username', data.username);
      if (data.employee_id) formData.append('employee_id', data.employee_id);
      if (data.date_of_join) {
        formData.append('date_of_join', data.date_of_join);
      }
      if (data.address) formData.append('address', data.address);
      if (data.designation_id) formData.append('designation_id', String(data.designation_id));
      formData.append('department_id', String(data.department_id || ""));
      if (!editId) {
        formData.append('role', data.role || ROLE_NAMES.EMPLOYEE);
      } else if (!readOnlyProtectedRole && roleEditable && data.role) {
        formData.append('role', data.role);
      }
      if (editId) {
        formData.append('in_time', data.in_time || "");
        formData.append('out_time', data.out_time || "");
      } else {
        if (data.in_time) formData.append('in_time', data.in_time);
        if (data.out_time) formData.append('out_time', data.out_time);
      }
      appendWeeklyScheduleToFormData(formData, data.weekly_schedule);
      appendDateOverridesToFormData(formData, data.schedule_date_overrides);
      appendWeekendDaysToFormData(formData, data.weekend_days ?? null);
      if (data.status) formData.append('status', data.status);
      formData.append('line_manager_id', String(data.line_manager_id || ""));
      if (data.lead_id) formData.append('lead_id', String(data.lead_id));
      if (data.gender) formData.append('gender', data.gender || "");
      if (data.birthday) formData.append('birthday', data.birthday || "");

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
      if (data.avatar_url && typeof data.avatar_url !== 'string' && (data.avatar_url as any) instanceof File) {
        formData.append('avatar_url', data.avatar_url as File);
      }
      // If it's already an avatar_url string we don't need to append it to formData for file upload
      // but we might need it if the handle logic on backend expects it for some reason.
      // Usually only files are appended for multipart/form-data.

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
        formData.append(`educations[${index}][start_year]`, edu.start_year || "");
        formData.append(`educations[${index}][end_year]`, edu.end_year || "");
        formData.append(`educations[${index}][type]`, edu.type || "academic");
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
        const backendErrors = error.response.data.errors;
        const errorFields = Object.keys(backendErrors);

        if (errorFields.length > 0) {
          const firstBackendField = errorFields[0];
          let firstFrontendField = firstBackendField;
          if (firstBackendField === 'email') firstFrontendField = 'official_email';
          if (firstBackendField === 'manager_id') firstFrontendField = 'line_manager_id';
          if (firstBackendField === 'team_lead_id') firstFrontendField = 'lead_id';

          Object.entries(backendErrors).forEach(([field, messages]: [string, any]) => {
            let formField = field;
            if (field === 'email') formField = 'official_email';
            if (field === 'manager_id') formField = 'line_manager_id';
            if (field === 'team_lead_id') formField = 'lead_id';
            if (field === 'date_of_join') formField = 'date_of_join';

            setError(formField as any, {
              type: 'server',
              message: Array.isArray(messages) ? messages.join(', ') : String(messages)
            });
          });

          // Automatically switch to the tab containing the first error
          setTabValue(getTabOfField(firstFrontendField));
          errorMessage = "Please fix the validation errors.";
        }
      }

      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getTabOfField = (fieldName: string): number => {
    const tab0 = ["first_name", "last_name", "official_email", "email", "personal_email", "phone", "phone_alternate", "username", "employee_id", "gender", "blood_group", "address"];
    const tab1 = ["designation_id", "department_id", "status", "line_manager_id", "manager_id", "lead_id", "team_lead_id", "date_of_join"];
    const tab2 = ["birthday", "marital_status", "marriage_anniversary", "personality_type", "avatar_url"];
    const tab3 = ["emergency_contacts"];
    const tab4 = ["educations", "experiences"];

    if (tab0.some(f => fieldName.startsWith(f))) return 0;
    if (tab1.some(f => fieldName.startsWith(f))) return 1;
    if (tab2.some(f => fieldName.startsWith(f))) return 2;
    if (tab3.some(f => fieldName.startsWith(f))) return 3;
    if (tab4.some(f => fieldName.startsWith(f))) return 4;

    return 0;
  };

  const onInvalid = (errors: any) => {
    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      const firstError = errorKeys[0];
      setTabValue(getTabOfField(firstError));
      toast.error("Please fix the validation errors in the highlighted tab.");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleToggle}
      fullWidth
      maxWidth="lg"
      PaperProps={{ className: "employee-edit-dialog" }}
    >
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
          <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={handleTabChange} aria-label="employee tabs" variant="scrollable" scrollButtons="auto">
                <Tab label="Basic Info" />
                <Tab label="Work Details" />
                <Tab label="Personal Info" />
                <Tab label="Emergency Contacts" />
                <Tab label="Education & Exp" />
                {/* <Tab label="Salary & Increments" />
                <Tab label="Separation" />
                <Tab label="Other (Bank/Social)" /> */}
              </Tabs>
            </Box>

            {/* Basic Info Tab */}
            <CustomTabPanel value={tabValue} index={0}>
              <div className="grid grid-cols-12 gap-x-5 gap-y-3">
                <div className="col-span-12 md:col-span-6">
                  <InputField label="First Name" id="first_name" type="text" register={register("first_name", { required: "First Name is required" })} error={errors.first_name} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Last Name" id="last_name" type="text" register={register("last_name", { required: "Last Name is required" })} error={errors.last_name} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Official Email" id="official_email" type="email" register={register("official_email", { required: "Official Email is required" })} error={errors.official_email} />
                </div>
                {!editId && <div className="col-span-12 md:col-span-6">
                  <InputField label="Password" id="password" type="password" register={register("password", { required: "Password is required" })} error={errors.password} />
                </div>}
                {editId && <div className="col-span-12 md:col-span-6">
                  <InputField label="Password (Leave blank to keep current)" id="password" type="password" register={register("password")} error={errors.password} required={false} />
                </div>}
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Personal Email" id="personal_email" type="email" register={register("personal_email")} required={false} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Phone" id="phone" type="text" register={register("phone", { required: "Phone is required" })} error={errors.phone} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Alternate Contact No." id="phone_alternate" type="text" register={register("phone_alternate")} error={errors.phone_alternate} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Username (Optional)" id="username" type="text" register={register("username")} required={false} error={errors.username} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Employee ID" id="employee_id" type="text" register={register("employee_id")} error={errors.employee_id} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="gender" label="Gender" options={[{ value: "male", label: "Male" }, { value: "female", label: "Female" }, { value: "other", label: "Other" }]} control={control} error={errors.gender} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Blood Group" id="blood_group" type="text" register={register("blood_group")} required={false} error={errors.blood_group} />
                </div>
                <div className="col-span-12">
                  <InputField label="Address" id="address" isTextArea={true} register={register("address")} error={errors.address} required={false} />
                </div>
              </div>
            </CustomTabPanel>

            {/* Work Details Tab */}
            <CustomTabPanel value={tabValue} index={1}>
              <div className="grid grid-cols-12 gap-x-5 gap-y-3">
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="designation_id" label="Designation" options={designations} control={control} error={errors.designation_id} isRequired={false} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="department_id" label="Department" options={departments} control={control} error={errors.department_id} isRequired={true} rules={{ required: "Department is required" }} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  {showRoleReadOnly ? (
                    <div className="form__input-box w-full">
                      <div className="form__input-title">
                        <label htmlFor="role-readonly">Role</label>
                      </div>
                      <p id="role-readonly" className="text-body py-2">
                        {readOnlyRoleLabel}{readOnlyProtectedRole ? " (cannot change)" : ""}
                      </p>
                    </div>
                  ) : (
                    <SelectBox id="role" label="Role" options={roles} control={control} error={errors.role} isRequired={false} />
                  )}
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="status" label="Status" options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} control={control} error={errors.status} isRequired={false} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Default Check In Time"
                    id="in_time"
                    type="time"
                    register={register("in_time")}
                    error={errors.in_time}
                    required={false}
                  />
                  <p className="text-xs text-body mt-1">Fallback when weekly/day schedule is blank.</p>
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField
                    label="Default Check Out Time"
                    id="out_time"
                    type="time"
                    register={register("out_time")}
                    error={errors.out_time}
                    required={false}
                  />
                  <p className="text-xs text-body mt-1">Fallback when weekly/day schedule is blank.</p>
                </div>
                <WeekendDaysField
                  inheritLabel="Use department (team) weekend"
                  inheritedDays={selectedDepartmentWeekend}
                />
                <WeeklyScheduleTimeFields />
                <DateScheduleOverrideFields />
                <div className="col-span-12 md:col-span-6">
                  <SearchableSelectBox
                    id="line_manager_id"
                    label="Line Manager"
                    options={managers}
                    control={control}
                    error={errors.line_manager_id}
                    isRequired={true}
                    rules={{ required: "Line Manager is required" }}
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SearchableSelectBox
                    id="lead_id"
                    label="Team Lead"
                    options={managers}
                    control={control}
                    error={errors.lead_id}
                    isRequired={false}
                    isClearable
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <div className="form__input-box w-full">
                    <div className="form__input-title">
                      <label htmlFor="date_of_join">Joining Date</label>
                    </div>
                    <div className="datepicker-style w-full">
                      <Controller
                        name="date_of_join"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            id="date_of_join"
                            selected={field.value ? new Date(field.value) : null}
                            onChange={(date) => field.onChange(date ? date.toLocaleDateString("en-CA") : "")}
                            dateFormat="yyyy-MM-dd"
                            className={`form-control ${errors.date_of_join ? "is-invalid" : ""}`}
                            placeholderText="Select Joining Date"
                          />
                        )}
                      />
                    </div>
                    <ErrorMessage error={errors.date_of_join} />
                  </div>
                </div>
                {/* <div className="col-span-12 md:col-span-6">
                  <label className="block text-sm font-medium mb-1">Work Anniversary</label>
                  <input type="date" className="form-control w-full p-2 border rounded" {...register("work_anniversary")} />
                </div> */}
              </div>
            </CustomTabPanel>

            {/* Personal Info Tab */}
            <CustomTabPanel value={tabValue} index={2}>
              <div className="grid grid-cols-12 gap-x-5 gap-y-3">
                <div className="col-span-12 md:col-span-6">
                  <div className="form__input-box w-full">
                    <div className="form__input-title">
                      <label htmlFor="birthday">Date of Birth</label>
                    </div>
                    <div className="datepicker-style w-full">
                      <Controller
                        name="birthday"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            id="birthday"
                            selected={field.value ? new Date(field.value) : null}
                            onChange={(date) => field.onChange(date ? date.toLocaleDateString("en-CA") : "")}
                            dateFormat="yyyy-MM-dd"
                            className={`form-control ${errors.birthday ? "is-invalid" : ""}`}
                            placeholderText="Select DOB"
                          />
                        )}
                      />
                    </div>
                    <ErrorMessage error={errors.birthday} />
                  </div>
                </div>
                <div className="col-span-12 md:col-span-6">
                  <SelectBox id="marital_status" label="Marital Status" options={[{ value: "single", label: "Single" }, { value: "married", label: "Married" }, { value: "divorced", label: "Divorced" }, { value: "widowed", label: "Widowed" }]} control={control} error={errors.marital_status} isRequired={false} />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <div className="form__input-box w-full">
                    <div className="form__input-title">
                      <label htmlFor="marriage_anniversary">Marriage Date</label>
                    </div>
                    <div className="datepicker-style w-full">
                      <Controller
                        name="marriage_anniversary"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            id="marriage_anniversary"
                            selected={field.value ? new Date(field.value) : null}
                            onChange={(date) => field.onChange(date ? date.toLocaleDateString("en-CA") : "")}
                            dateFormat="yyyy-MM-dd"
                            className={`form-control ${errors.marriage_anniversary ? "is-invalid" : ""}`}
                            placeholderText="Select Anniversary"
                          />
                        )}
                      />
                    </div>
                    <ErrorMessage error={errors.marriage_anniversary} />
                  </div>
                </div>
                <div className="col-span-12 md:col-span-6">
                  <InputField label="Personality Type" id="personality_type" type="text" register={register("personality_type")} error={errors.personality_type} />
                </div>
                <div className="col-span-12">
                  <div className="employee__profile-upload-container flex flex-col items-center justify-center py-6 bg-gray-50/50 rounded-xl border-2 border-dashed border-gray-200 hover:border-primary/50 transition-colors">
                    <div className="relative group cursor-pointer" onClick={() => document.getElementById('imageUpload')?.click()}>
                      <div className="w-32 h-32 rounded-full border-4 border-white shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden flex items-center justify-center bg-gray-100 shrink-0 transition-transform group-hover:scale-[1.02]">
                        {avatarPreview ? (
                          <StorageImage
                            src={avatarPreview}
                            alt="Preview"
                            width={128}
                            height={128}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex flex-col items-center">
                            <i className="fa-solid fa-user-plus text-4xl text-gray-300 mb-1"></i>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Photo</span>
                          </div>
                        )}
                      </div>
                      <div className="absolute bottom-1 right-1 bg-primary text-white w-9 h-9 rounded-full flex items-center justify-center shadow-lg border-2 border-white group-hover:bg-primary-dark transition-all">
                        <i className="fa-solid fa-camera text-sm"></i>
                      </div>
                      <input
                        type="file"
                        id="imageUpload"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'avatar_url')}
                      />
                    </div>
                    <div className="mt-4 text-center">
                      <p className="text-sm font-semibold text-gray-700">Profile Picture</p>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG or JPEG (Max. 2MB)</p>
                    </div>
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
                    <InputField label="Name" id={`emergency_contacts.0.name`} type="text" register={register(`emergency_contacts.0.name` as any, { required: "Primary Contact Name is required" })} error={errors?.emergency_contacts?.[0]?.name as any} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Relationship" id={`emergency_contacts.0.relationship`} type="text" register={register(`emergency_contacts.0.relationship` as any, { required: "Primary Contact Relationship is required" })} error={errors?.emergency_contacts?.[0]?.relationship as any} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Phone" id={`emergency_contacts.0.phone`} type="text" register={register(`emergency_contacts.0.phone` as any, { required: "Primary Contact Phone is required" })} error={errors?.emergency_contacts?.[0]?.phone as any} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <SelectBox id="emergency_contacts.0.type" label="Contact Type" options={[{ value: "primary", label: "Primary" }, { value: "secondary", label: "Secondary" }]} control={control} error={errors?.emergency_contacts?.[0]?.type as any} isRequired={false} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Email (Optional)" id={`emergency_contacts.0.email`} type="email" register={register(`emergency_contacts.0.email` as any)} error={errors?.emergency_contacts?.[0]?.email as any} required={false} />
                  </div>
                  <div className="col-span-12">
                    <InputField label="Address (Optional)" id={`emergency_contacts.0.address`} isTextArea={true} register={register(`emergency_contacts.0.address` as any)} error={errors?.emergency_contacts?.[0]?.address as any} required={false} />
                  </div>
                </div>
              </div>

              {/* Secondary Contact */}
              <div className="border p-4 rounded mb-4">
                <h6 className="mb-3 font-bold text-gray-600">Secondary Contact (Optional)</h6>
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Name" id={`emergency_contacts.1.name`} type="text" register={register(`emergency_contacts.1.name` as any)} error={errors?.emergency_contacts?.[1]?.name as any} required={false} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Relationship" id={`emergency_contacts.1.relationship`} type="text" register={register(`emergency_contacts.1.relationship` as any)} error={errors?.emergency_contacts?.[1]?.relationship as any} required={false} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Phone" id={`emergency_contacts.1.phone`} type="text" register={register(`emergency_contacts.1.phone` as any)} error={errors?.emergency_contacts?.[1]?.phone as any} required={false} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <SelectBox id="emergency_contacts.1.type" label="Contact Type" options={[{ value: "primary", label: "Primary" }, { value: "secondary", label: "Secondary" }]} control={control} error={errors?.emergency_contacts?.[1]?.type as any} isRequired={false} />
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <InputField label="Email (Optional)" id={`emergency_contacts.1.email`} type="email" register={register(`emergency_contacts.1.email` as any)} error={errors?.emergency_contacts?.[1]?.email as any} required={false} />
                  </div>
                  <div className="col-span-12">
                    <InputField label="Address (Optional)" id={`emergency_contacts.1.address`} isTextArea={true} register={register(`emergency_contacts.1.address` as any)} error={errors?.emergency_contacts?.[1]?.address as any} required={false} />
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
                        <InputField label="Type" id={`educations.${index}.type`} type="text" register={register(`educations.${index}.type` as any, { required: "Required" })} error={errors?.educations?.[index]?.type as any} defaultValue="academic" />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="Institution" id={`educations.${index}.institution`} type="text" register={register(`educations.${index}.institution` as any, { required: "Required" })} error={errors?.educations?.[index]?.institution as any} required={false} />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="Degree" id={`educations.${index}.degree`} type="text" register={register(`educations.${index}.degree` as any, { required: "Required" })} error={errors?.educations?.[index]?.degree as any} required={false} />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="Start Year" id={`educations.${index}.start_year`} type="text" register={register(`educations.${index}.start_year` as any)} error={errors?.educations?.[index]?.start_year as any} required={false} />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="End Year" id={`educations.${index}.end_year`} type="text" register={register(`educations.${index}.end_year` as any)} error={errors?.educations?.[index]?.end_year as any} required={false} />
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="btn btn-outline-primary" onClick={() => appendEducation({ institution: "", degree: "", start_year: "", end_year: "", type: "academic" })}>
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
                        <InputField label="Company Name" id={`experiences.${index}.company_name`} type="text" register={register(`experiences.${index}.company_name` as any, { required: "Required" })} error={errors?.experiences?.[index]?.company_name as any} required={false} />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <InputField label="Designation" id={`experiences.${index}.designation`} type="text" register={register(`experiences.${index}.designation` as any, { required: "Required" })} error={errors?.experiences?.[index]?.designation as any} required={false} />
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <div className="form__input-box w-full">
                          <div className="form__input-title">
                            <label htmlFor={`experiences.${index}.start_date`}>Start Date</label>
                          </div>
                          <input
                            id={`experiences.${index}.start_date`}
                            type="date"
                            className="form-control w-full"
                            {...register(`experiences.${index}.start_date` as any)}
                          />
                          <ErrorMessage error={errors?.experiences?.[index]?.start_date} />
                        </div>
                      </div>
                      <div className="col-span-12 md:col-span-6">
                        <div className="form__input-box w-full">
                          <div className="form__input-title">
                            <label htmlFor={`experiences.${index}.end_date`}>End Date</label>
                          </div>
                          <input
                            id={`experiences.${index}.end_date`}
                            type="date"
                            className="form-control w-full"
                            {...register(`experiences.${index}.end_date` as any)}
                          />
                          <ErrorMessage error={errors?.experiences?.[index]?.end_date} />
                        </div>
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
            {/* <CustomTabPanel value={tabValue} index={5}>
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
            </CustomTabPanel> */}

            {/* Separation Tab */}
            {/* <CustomTabPanel value={tabValue} index={6}>
              <div className="grid grid-cols-12 gap-x-5 gap-y-3">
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
            </CustomTabPanel> */}

            {/* Other Tab */}
            {/* <CustomTabPanel value={tabValue} index={7}>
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
            </CustomTabPanel> */}

            <div className="p-4 border-t flex justify-end gap-3 mt-4">
              <button className="btn btn-danger" type="button" onClick={handleToggle}>
                Cancel
              </button>
              <button
                className="btn btn-primary px-8"
                type="submit"
                disabled={isLoading}
                onClick={() => clearErrors()}
              >
                {isLoading || isSubmitting ? (editId ? "Updating..." : "Adding...") : (editId ? "Update Employee" : "Add Employee")}
              </button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default AddNewEmployeeModal;
