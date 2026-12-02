import { StaticImageData } from "next/image";

// Define an interface for the office loan
export interface IOfficeLoan {
  bankName: string;
  amount: number;
  reason: string;
  monthYear: string;
  createdAt: string;
  emi: number;
  paid: number;
  loanType?: string;
  status: "Pending" | "Reject" | "Approved" | "Paid";
  bankImg?: StaticImageData;
}

// Define an interface for the biomattrics attendance
export interface IBiomattricsAttendance {
  id: string;
  employee: string;
  inTime: string;
  outTime: string;
  employeeImg?: StaticImageData;
}

// Define an interface for the Training
export interface ITraining {
  id: number;
  trainingTitle: string;
  trainer: string;
  employees: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  trainingDuration: string;
  time: string;
  cost: number;
  status: "Upcoming" | "Open" | "Complete" | "Cancel";
  trainerImg?: StaticImageData;
}
// Define an interface for the personal loan
export interface IPersonalLoan {
  employeeName: string;
  amount: number;
  monthYear: string;
  createdAt: string;
  oneTimeDeduct: "Yes" | "No";
  emi: number;
  paid: number;
  status: "Paid" | "Partial";
  employeeImg?: StaticImageData;
  reason?: string;
}
// Define an interface for the employee leave
// Define an interface for the employee leave
export interface IEmployeeLeave {
  id: number;
  title?: string;
  description?: string;
  total_days: number;
  is_govt_related: boolean;
  govt_document_path?: string | null;
  is_active: boolean;
  start_date: string;
  end_date: string;
  status: "pending" | "approved" | "rejected";
  user_id: number;
  leave_category_id: number;
  reason: string;
  approved_by?: number | null;
  approved_at?: string | null;
  rejected_by?: number | null;
  rejected_at?: string | null;
  rejection_reason?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  leave_category: {
    id: number;
    name: string;
    description?: string;
    days_per_year: number;
    is_paid: boolean;
    requires_documentation: boolean;
    is_active: boolean;
  };
  employee?: any; // Keeping optional for backward compatibility if needed temporarily
  /** From API: half day = 0.5 × total_days against casual pool */
  casual_pool_equivalent_days?: number | null;
  deducts_from_casual_leave?: boolean;
}
// Define an interface for the admin leave
export interface IAdminLeave {
  id: number;
  employeeName: string;
  designation: string;
  leaveType: string;
  leaveCategory: string;
  leaveDuration: string;
  days: number;
  reason: string;
  status: "Approved" | "Pending";
  avatar_url?: string;
  adminImg?: StaticImageData;
  start_date?: string;
  end_date?: string;
}
// Define an interface for the holiday
export interface IHoliday {
  id?: number | string;
  date: string; // Date of the holiday (e.g., "1 December 2024")
  day?: string; // Day of the week (e.g., "Sunday") - optional as we might derive it
  holidayName?: string; // Name of the holiday (e.g., "World AIDS Day") - old field
  title?: string; // New field from API
  description?: string;
  type?: string;
  start_date?: string;
  end_date?: string;
  telegram_message?: string;
}
// Define an interface for the time sheet
export interface ITimeSheet {
  employee: string;
  date: string;
  hours: number;
  remarks: string;
  employeeImg?: StaticImageData;
}
// Define an interface for the employee schedule
export interface ScheduleEntry {
  date: string;
  day: string;
  event: string;
  details: string;
  additional?: string;
}

export interface IEmployeeSchedule {
  employeeImg?: StaticImageData;
  employee: string;
  schedule: ScheduleEntry[];
}
// Define an interface for the overtime record
export interface IOvertimeRecord {
  name?: string | undefined;
  employee: string;
  date: string;
  hours: number;
  description: string;
  approvedBy: string;
  employeeImg?: StaticImageData;
  adminImg?: StaticImageData;
}
// Define an interface for the warning record
export interface IWarningRecord {
  employee: string;
  subject: string;
  warningDate: string;
  description: string;
  employeeImg?: StaticImageData;
}
// Define an interface for the lead
export interface ILead {
  createdDate: string;
  leadName: string;
  leadType?: string;
  currency?: string;
  description?: string;
  companyName: string;
  phone: string;
  email: string;
  owner: string;
  status: "Approved" | "Pending" | "Rejected" | "Contacted";
  employeeImg?: StaticImageData;
}
// Define an interface for the deal
export interface IDeal {
  id: string;
  dealName: string;
  phase: string;
  pipelineType?: string;
  sourceType?: string;
  currency?: string;
  startDate?: string;
  mobileNumber?: string;
  endDate?: string;
  dealAmount: number;
  email?: number;
  tags: string;
  expectedEndDate: string;
  owner: string;
  phone: string;
  chances: string;
  description?: string;
  status: "Won" | "Open" | "Lost";
}
// Define an interface for the deal statistic
export interface IDealStatistic {
  id: number;
  salesRep: string;
  category: string;
  email: string;
  location: string;
  date: string;
  employeeImg: StaticImageData | any | string;
}
// Define an interface for the contact
export interface IContact {
  name: string;
  phone: string;
  email: string;
  location: string;
  address?: string;
  userImg?: StaticImageData;
}
// Define an interface for the pipeline
export interface IPipeline {
  id: number;
  pipeline: string;
}
// Define an interface for the paylist
export interface IPaylist {
  employeeId: string;
  employeeName: string;
  designation: string;
  dearnessAllowance?: string;
  transportAllowance?: string;
  mobileAllowance?: string;
  phone?: string;
  providentFund?: string;
  securityDeposit?: string;
  personalLoan?: string;
  earlyLeaving?: string;
  bonusAllowance?: string;
  email: string;
  date_of_join: string;
  salaryMonthly: number;
  status: "Paid" | "Unpaid";
  employeeImg?: StaticImageData;
}
// Define an interface for the earning
export interface IEarning {
  earning: string; // The name or category of the earning
  title: string; // Description or title of the earning
  type: string; // Type of earning (e.g., Fixed, Percentage, As Per Need)
  amount: number; // Monetary value of the earning
}
// Define an interface for the deduction
export interface IDeduction {
  deduction: string; // Name or category of the deduction
  title: string; // Description or title of the deduction
  type: string; // Type of deduction (e.g., Fixed, Percentage)
  amount: number; // Monetary value of the deduction
}
// Define an interface for the expese
export interface IExpese {
  invoiceNumber: string; // Unique identifier for the invoice
  itemName: string; // Name of the purchased item
  purchasedBy: string; // Name of the person who made the purchase
  purchaseDate: string; // Date of the purchase
  amount: number; // Monetary amount of the purchase
  status: "Paid" | "Unpaid" | "Returned"; // Status of the purchase
  employeeImg?: StaticImageData;
}
// Define an interface for the company
export interface ICompany {
  id: number;
  name: string; // Name of the company
  location: string; // Location of the company
  phone?: string;
  mobile?: string;
  fax?: string;
  websites?: string;
  industry?: string;
  currencyType?: string;
  source?: string;
  description?: string;
  language?: string;
  country?: string;
  city?: string;
  zipCode?: string;
  state?: string;
  address?: string;
  email: string; // Email address
  owner: string; // Name of the owner
  rating: number; // Rating of the company
  tag: string; // Tag/category of the company
  status: "Active" | "Inactive" | "Pending"; // Status of the company
  companyImg?: StaticImageData;
}
// Define an interface for the activity
export interface IActivity {
  title: string;
  activityType: string;
  owner: string;
  createDate: string;
  deadline: string;
  employeeImg?: StaticImageData;
}
// Define an interface for the resignation
export interface IResignation {
  employee: string;
  resignationDate: string;
  lastWorkingDay: string;
  description?: string;
  reason: string;
  employeeImg?: StaticImageData;
}
// Define an interface for the promotion
export interface IPromotion {
  promotedEmployee: string;
  designation: string;
  promotionTitle: string;
  promotionDate: string;
  description: string;
  employeeImg?: StaticImageData;
}
// Define an interface for the award
export interface IAward {
  employee: string;
  awardType: string;
  date: string;
  gift: string;
  giftDate?: string;
  description: string;
  employeeImg?: StaticImageData;
}
// Define an interface for the meeting
export interface IMeeting {
  meetingTitle: string;
  meetingDate: string;
  meetingTime: string;
  meetingLocation: string;
}
// Define an interface for the ticket
export interface ITicket {
  ticketID: string;
  ticketTitle: string;
  priority: "Low" | "Medium" | "High";
  date: string;
  createdBy: string;
  lastReply: string;
  status: "Open" | "In Progress" | "Closed";
}
// Define an interface for the transfer
export interface ITransfer {
  prevBranch: string;
  newBranch: string;
  department: string;
  transferDate: string;
  description: string;
}
// Define an interface for the termination
export interface ITermination {
  employee: string;
  terminationType: string;
  noticeDate: string;
  terminationDate: string;
  description: string;
  employeeImg?: StaticImageData;
}
// Define an interface for the document
export interface IDocument {
  fileName: string;
  document: string;
  role: string;
  description: string;
  employeeImg?: StaticImageData;
}
// Define an interface for the PDocument
export interface IPDocument {
  fileName: string;
  type: string;
  size: string;
  uploadData: string;
}
// Define an interface for the announcement
export interface IAnnouncement {
  id?: number | string;
  title: string;
  // startDate: string;
  // endDate: string;
  content: string;
  is_active?: boolean;
  is_featured?: boolean;
  feature_order?: number | null;
  telegram_message?: string;
}
// Define an interface for the admin attendance
export interface IAdminAttendance {
  id?: number;
  employeeId?: number;
  employeeImg?: string | StaticImageData;
  name: string;
  avatar_url?: string;
  department?: string | null;
  [key: string]: any; // Allow dynamic date keys like date1, date2, etc.
}

export interface IAttendanceSummary {
  total_employee: number;
  /** Checked-in count (on-time + late); prefer total_checked_in when present */
  total_present: number;
  total_present_on_time?: number;
  total_late?: number;
  total_checked_in?: number;
  total_work_from_home?: number;
  total_half_day: number;
  total_leaves: number;
  /** Target day: employees with strict absent status */
  total_absent?: number;
  /** Target day: employees on company holiday */
  total_holiday?: number;
  /** Days marked upcoming / not yet scheduled in range (employee-days) */
  total_upcoming?: number;
  /** Pending leave requests overlapping target day (scoped users) */
  pending_leave?: number;
  /** Distinct employees with ≥1 checked-in day in range (Present, Late, WFH, Half Day) */
  unique_checked_in_employees?: number;
  /** Distinct employees with ≥1 on-time Present day in range */
  unique_on_time_employees?: number;
  /** Distinct employees with ≥1 On Leave day in range */
  unique_on_leave_employees?: number;
  /** Distinct employees with ≥1 WFH day in range */
  unique_wfh_employees?: number;
  /** Distinct employees with ≥1 pending leave request overlapping the range */
  unique_pending_leave_employees?: number;
  total_employee_diff?: number;
  total_present_diff?: number;
  total_half_day_diff?: number;
  total_leaves_diff?: number;
}
// Define an interface for the invoice
export interface IInvoice {
  id: string;
  name: string;
  email: string;
  number: string;
  location: string;
  date: string;
  amount: number;
  status: "Paid" | "Unpaid" | "Cancel" | "Refund"; // Invoice status
  employeeImg?: StaticImageData;
}
// Define an interface for the head cell
export interface IHeadCell {
  id: string;
  numeric: boolean;
  disablePadding: boolean;
  label: string;
}
// Define an interface for the head cell schedule
export interface IHeadCellSchedule {
  id: string;
  numeric: boolean;
  disablePadding: boolean;
  label?: string;
  date?: string;
  dateTH?: string;
  month?: string;
  day?: string;
}

// interface for project create

export interface ICreateProject {
  projectName: string;
  startDate: string;
  deadline: string;
  priority: string;
  status: string;
}

export interface IPermission {
  id: number;
  name: string;
  guard_name?: string;
  created_at?: string;
  updated_at?: string;
}


export interface IRole {
  id: number;
  name: string;
  guard_name: string;
  is_protected: boolean;
  users_count?: number;
  permissions: IPermission[];
  created_at: string;
  updated_at: string;
}

export interface ILeaveCategory {
  id: number;
  name: string;
  description?: string;
  /** Omitted or null for balance-exempt categories (e.g. Work From Home) on `/leave-categories/available`. */
  days_per_year?: number | null;
  is_paid: boolean;
  requires_documentation: boolean;
  is_active: boolean;
  /** From GET /user/leave-categories/available */
  /** Full-year policy max from admin (denominator for "used / total" on dashboard). */
  policy_days_per_year?: number;
  /** Annual cap after per-user override, if any; otherwise same as category default. */
  effective_policy_days_per_year?: number | null;
  /** Set when this user has a stored override for this category (half-day row reflects casual pool override). */
  user_override_days_per_year?: number | null;
  used_days?: number;
  remaining_days?: number | null;
  /** Work from home: does not consume annual leave balance (see backend checkLeaveLimit). */
  balance_exempt?: boolean;
  /** Max days per calendar month (null = no limit). Approved + pending count. */
  monthly_limit?: number | null;
  used_this_month?: number;
  remaining_this_month?: number | null;
  deducts_from_casual_leave?: boolean;
  includes_half_day_leave?: boolean;
  remaining_half_day_slots?: number;
  casual_leave_configured?: boolean;
}

