import {
  getSdeExpenseStatusBadgeClass,
  getSdePaymentStatusBadgeClass,
  sdeStatusBadgeBaseClass,
} from "@/lib/sdeExpenseStatus";

export function SdeExpenseStatusBadge({ status }: { status: string }) {
  return (
    <span className={`${sdeStatusBadgeBaseClass} ${getSdeExpenseStatusBadgeClass(status)}`}>
      {status}
    </span>
  );
}

export function SdePaymentStatusBadge({ status }: { status?: string | null }) {
  const label = status || "Pending";
  return (
    <span className={`${sdeStatusBadgeBaseClass} ${getSdePaymentStatusBadgeClass(label)}`}>
      {label}
    </span>
  );
}
