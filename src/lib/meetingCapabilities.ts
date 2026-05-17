import { PERMISSIONS, ROLE_NAMES } from "@/lib/accessControl";
import type { MeetingRow } from "@/components/pagesUI/hrm/meetings/AddMeetingModal";

export function isMeetingFlagTrue(value: unknown): boolean {
  return value === true || value === 1 || value === "1";
}

export function isMeetingPending(status: string | undefined): boolean {
  return String(status ?? "").toLowerCase() === "pending";
}

export function meetingStatusBadgeClass(status: string | undefined): string {
  const key = status
    ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    : "";
  switch (key) {
    case "Pending":
      return "bg-warning";
    case "Approved":
      return "bg-success";
    case "Rejected":
      return "bg-danger";
    default:
      return "bg-warning";
  }
}

function isOwnMeetingRequest(row: MeetingRow, currentUserId: number | null | undefined): boolean {
  if (currentUserId == null) return false;
  const requesterId = Number(row.user?.id ?? (row as { user_id?: number }).user_id);
  return Number.isFinite(requesterId) && requesterId === currentUserId;
}

function hasOrgWideMeetingApproverRole(checkRole?: (role: string) => boolean): boolean {
  if (!checkRole) return false;
  return (
    checkRole(ROLE_NAMES.SUPER_ADMIN) ||
    checkRole(ROLE_NAMES.TENANT_ADMIN) ||
    checkRole(ROLE_NAMES.HR)
  );
}

export function canChangeMeetingStatus(
  row: MeetingRow,
  options?: {
    checkPermission?: (permission: string) => boolean;
    checkRole?: (role: string) => boolean;
    currentUserId?: number | null;
    /** When true, allow permission-based fallback (team approver views). */
    teamApproverContext?: boolean;
  },
): boolean {
  if (!isMeetingPending(row.status)) return false;
  if (isOwnMeetingRequest(row, options?.currentUserId ?? null)) return false;

  if (isMeetingFlagTrue(row.can_approve) || isMeetingFlagTrue(row.can_reject)) {
    return true;
  }

  if (!options?.teamApproverContext) {
    return false;
  }

  if (hasOrgWideMeetingApproverRole(options.checkRole)) {
    return true;
  }

  if (!options.checkPermission) {
    return false;
  }

  return (
    options.checkPermission(PERMISSIONS.APPROVE_MEETING) ||
    options.checkPermission(PERMISSIONS.REJECT_MEETING) ||
    options.checkPermission(PERMISSIONS.MANAGE_MEETINGS)
  );
}

/** Resolve edit permission when API flag is missing but status/role imply edit. */
export function canEditMeetingRow(
  row: MeetingRow | null | undefined,
  apiMode: "user" | "tenant",
  checkPermission: (p: string) => boolean,
): boolean {
  if (!row?.id) return false;
  if (isMeetingFlagTrue(row.can_edit)) return true;
  if (!isMeetingPending(row.status)) return false;
  if (apiMode === "tenant") {
    return checkPermission(PERMISSIONS.MANAGE_MEETINGS);
  }
  return checkPermission(PERMISSIONS.REQUEST_MEETING);
}
