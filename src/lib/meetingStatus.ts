export function formatMeetingStatusLabel(status: string): string {
  const s = String(status ?? "").trim();
  if (!s) return "—";
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

/** Soft pill colors aligned with Issues module status badges. */
export function getMeetingStatusBadgeClass(status: string): string {
  switch (formatMeetingStatusLabel(status)) {
    case "Pending":
      return "bg-[#F59E0B]/15 text-[#F59E0B]";
    case "Approved":
      return "bg-[#22C55E]/15 text-[#22C55E]";
    case "Rejected":
      return "bg-[#6B7280]/15 text-[#6B7280]";
    default:
      return "bg-primary/10 text-primary";
  }
}
