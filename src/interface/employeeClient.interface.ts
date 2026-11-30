import { StaticImageData } from "next/image";

// Dynamic interfaces for nested data
export interface ISocialLinks {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  youtube?: string;
  website?: string;
  instagram?: string;
  whatsapp?: string;
}

export interface IEmergencyContact {
  id?: number;
  name: string;
  relationship: string;
  phone: string;
  phone2?: string;
  email?: string;
  address?: string;
  type?: string; // 'primary' or 'secondary'
}

export interface IEducation {
  id?: number;
  institution: string;
  degree: string;
  start_date?: string;
  end_date?: string;
  start_year?: string;
  end_year?: string;
  type?: string;
}

export interface IWorkExperience {
  id?: number;
  company_name: string;
  designation: string;
  start_date: string;
  end_date: string;
}

export interface IBankAccount {
  id?: number;
  account_holder: string;
  account_number: string;
  bank_name: string;
  branch_name: string;
  swift_code?: string;
}

export interface IIncrement {
  id?: number;
  date: string;
  new_role: string;
  new_salary: string | number;
  increment_type: string;
  tenure_months: number;
}

export interface IPassport {
  id?: number;
  passport_number: string;
  issue_date: string;
  expiry_date: string;
  country: string;
  scan_copy?: File | string | null; // For file upload or URL
}

export interface IEmployee {
  id?: number;
  image?: StaticImageData | string | null;
  avatar_url?: string | File | null;
  name?: string; // Concat of first and last name usually, but API might return full name
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  username?: string; // API uses 'name' often for username/full name or separate fields
  employee_id?: string;
  date_of_join?: string;
  address?: string;
  designation_id?: number | string; // Backend usually uses IDs
  department_id?: number | string;
  gender?: string;
  birthday?: string;
  status?: string;
  line_manager_id?: number | string;
  lead_id?: number | string;
  role?: string;
  in_time?: string;
  out_time?: string;
  weekly_schedule?: import("@/lib/utils/weeklySchedule").WeeklySchedule;
  schedule_date_overrides?: import("@/lib/utils/weeklySchedule").ScheduleDateOverride[];
  /** null = inherit (employee -> department -> company default) */
  weekend_days?: import("@/lib/utils/weeklySchedule").WeekendDays;
  effective_weekend_days?: import("@/lib/utils/weeklySchedule").WeekdayKey[];

  // New Fields
  official_email?: string;
  personal_email?: string;
  phone_alternate?: string;
  marital_status?: string;
  marriage_anniversary?: string;
  blood_group?: string;
  personality_type?: string;
  work_anniversary?: string;
  salary?: string | number;
  separation_date?: string;
  separation_reason?: string;
  separation_destination?: string;
  password?: string;

  // Relations
  social_links?: ISocialLinks;
  emergency_contacts?: IEmergencyContact[];
  educations?: IEducation[];
  experiences?: IWorkExperience[];
  bank_accounts?: IBankAccount[];
  passport?: IPassport;

  // Old fields kept for compatibility or mapped later
  userName?: string;
  employeeID?: string;
  joiningDate?: string;
  accountNumber?: string;
  bankName?: string;
  accountHolder?: string;
  branchName?: string;
  position?: string;
  socialLinks?: ISocialLinks;
  increments?: IIncrement[];
}

export interface IEmployeeProfileDetails {
  first_name: string;
  last_name: string;
  birthday: string;
  gender: string;
  employee_id: string;
  date_of_join: string;
  phone: string;
  email: string;
  address: string;
  department_id?: string | number;
  designation_id?: string | number;
  official_email?: string;
  personal_email?: string;
  phone_alternate?: string;
  marital_status?: string;
  marriage_anniversary?: string;
  blood_group?: string;
  personality_type?: string;
  work_anniversary?: string;
  avatar_url?: any;
}

// Client interface remains mostly distinct
export interface IClient {
  id: number;
  image: StaticImageData;
  name: string;
  position: string;
  phone: string;
  socialLinks: ISocialLinks;
  company: string;
  address?: string;
  clientId?: string;
  userName?: string;
  email?: string;
  contactNumber?: string;
  lastName?: string;
  firstName?: string;
}
