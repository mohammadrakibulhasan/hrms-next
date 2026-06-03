/** Soft pill colors for SDE expense workflow and payment statuses. */

export const sdeStatusBadgeBaseClass =
  "inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium";

export function getSdeExpenseStatusBadgeClass(status: string): string {
  switch (status) {
    case "Submitted":
      return "bg-[#3B82F6]/15 text-[#3B82F6]";
    case "Edited":
      return "bg-[#8B5CF6]/15 text-[#7C3AED]";
    case "Finance Review":
      return "bg-[#F59E0B]/15 text-[#D97706]";
    case "Finance Head Approved":
      return "bg-[#06B6D4]/15 text-[#0891B2]";
    case "Approved":
      return "bg-[#22C55E]/15 text-[#16A34A]";
    case "Rejected":
      return "bg-[#EF4444]/15 text-[#DC2626]";
    case "Paid":
      return "bg-[#6B7280]/15 text-[#4B5563]";
    default:
      return "bg-primary/10 text-primary";
  }
}

export function getSdePaymentStatusBadgeClass(status: string): string {
  switch (status) {
    case "Pending":
      return "bg-[#F59E0B]/15 text-[#D97706]";
    case "Scheduled":
      return "bg-[#3B82F6]/15 text-[#3B82F6]";
    case "Paid":
      return "bg-[#22C55E]/15 text-[#16A34A]";
    default:
      return "bg-secondary/15 text-secondary";
  }
}
