"use client";

import Link from "next/link";
import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";
import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { getPageLabel } from "@/lib/pageLabels";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import SubmitExpenseModal from "./SubmitExpenseModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import Box from "@mui/material/Box";
import Pagination from "@mui/material/Pagination";
import { usePermission } from "@/hooks/usePermission";
import { formatStoredDateForDisplay } from "@/lib/asiaDhakaDate";
import { formatAmountDisplay } from "@/lib/formatAmountDisplay";
import { SdeExpenseStatusBadge, SdePaymentStatusBadge } from "./SdeStatusBadges";

type Expense = {
  id: number;
  date: string;
  amount: string;
  final_amount?: string | null;
  status: string;
  payment_status?: "Pending" | "Scheduled" | "Paid" | string;
  category_id?: number | null;
  reason?: string | null;
  other_expense_type?: string | null;
  particulars?: string | null;
  companion?: string | null;
  travel_mode?: string | null;
  client_name?: string | null;
  receipt?: string | null;
  receipt_explanation?: string | null;
  warnings?: string[];
  can_edit?: boolean;
  can_delete?: boolean;
};
const extractExpenseRows = (res: any): Expense[] => {
  if (Array.isArray(res?.data)) return res.data as Expense[];
  if (Array.isArray(res?.data?.data)) return res.data.data as Expense[];
  return [];
};

const MyExpensesMainArea = () => {
  const { hasAnyRole, hasRole } = usePermission();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [open, setOpen] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const isAllExpensesView = hasAnyRole(["Tenant Admin", "Finance", "Finance Head", "Super Admin"]);
  const canDeleteFromUi = hasRole("Tenant Admin");
  const pathname = usePathname();
  const pageTitle = getPageLabel(pathname);

  const load = async () => {
    try {
      const [expenseRes, categoryRes] = await Promise.all([
        apiService.get("/tenant/sde/expenses"),
        apiService.get("/tenant/sde/categories"),
      ]);
      setExpenses(extractExpenseRows(expenseRes));
      setCategories(Array.isArray(categoryRes?.data) ? categoryRes.data : categoryRes?.data?.data ?? []);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load expenses");
    }
  };

  const handleDownloadReceipt = async (expense: Expense) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please login again.");
        return;
      }

      const apiBase = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      const endpoint = `${apiBase}/tenant/sde/expenses/${expense.id}/receipt-download`;
      const res = await fetch(endpoint, {
        method: "GET",
        headers: {
          Accept: "application/octet-stream",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        toast.error("Failed to download attachment.");
        return;
      }

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const fallback = expense.receipt ? expense.receipt.split("/").pop() : `expense-${expense.id}-receipt`;
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fallback || `expense-${expense.id}-receipt`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (error: any) {
      toast.error(error?.message || "Failed to download attachment.");
    }
  };

  const handleDelete = async (expense: Expense) => {
    if (!confirm(`Delete expense #${expense.id}?`)) return;
    try {
      await apiService.delete(`/tenant/sde/expenses/${expense.id}`);
      toast.success("Expense deleted");
      await load();
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete expense");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filteredExpenses = useMemo(() => {
    const key = search.trim().toLowerCase();
    return expenses.filter((e) => {
      const statusOk = statusFilter === "All" ? true : e.status === statusFilter;
      const paymentOk = paymentFilter === "All" ? true : (e.payment_status || "Pending") === paymentFilter;
      const searchOk = key
        ? `${e.status} ${e.payment_status || ""} ${e.amount} ${e.final_amount || ""}`.toLowerCase().includes(key)
        : true;
      return statusOk && paymentOk && searchOk;
    });
  }, [expenses, statusFilter, paymentFilter, search]);

  const paginatedExpenses = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredExpenses.slice(start, start + rowsPerPage);
  }, [filteredExpenses, page, rowsPerPage]);

  const totals = useMemo(() => {
    return filteredExpenses.reduce(
      (acc, expense) => {
        acc.count += 1;
        acc.amount += Number(expense.amount || 0);
        acc.final += Number(expense.final_amount || expense.amount || 0);
        return acc;
      },
      { count: 0, amount: 0, final: 0 }
    );
  }, [filteredExpenses]);

  return (
    <div className="app__slide-wrapper text-black dark:text-white">
      <div className="breadcrumb__wrapper mb-[25px]">
        <PageBreadcrumb olClassName="breadcrumb flex items-center mb-0" />
      </div>
      <div className="grid grid-cols-12 gap-4 mb-4">
        <div className="card__wrapper col-span-12 md:col-span-4"><p className="text-xs text-black dark:text-white">Entries</p><h4>{totals.count}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-4">
          <p className="text-xs text-black dark:text-white">Claimed amount</p>
          <h4>{formatAmountDisplay(totals.amount)}</h4>
        </div>
        <div className="card__wrapper col-span-12 md:col-span-4">
          <p className="text-xs text-black dark:text-white">Final amount</p>
          <h4>{formatAmountDisplay(totals.final)}</h4>
        </div>
      </div>

      <div className="card__wrapper">
        <div className="mb-3 flex items-center justify-between">
          <h5 className="card__heading-title">{pageTitle}</h5>
          <button className="btn btn-primary" onClick={() => { setEditExpense(null); setOpen(true); }}>Submit Expense</button>
        </div>
        <div className="manaz-common-mat-list w-full table__wrapper table-responsive mat-list-without-checkbox">
          <TableControls
            rowsPerPage={rowsPerPage}
            searchQuery={search}
            handleChangeRowsPerPage={(val) => {
              setRowsPerPage(Number(val));
              setPage(1);
            }}
            handleSearchChange={(query) => {
              setSearch(query);
              setPage(1);
            }}
            searchPlaceholder="Search expenses..."
            endAdornment={
              <div className="flex items-center gap-2">
                <select className="form-control" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
                  <option>All</option>
                  <option>Submitted</option>
                  <option>Edited</option>
                  <option>Finance Review</option>
                  <option>Finance Head Approved</option>
                  <option>Approved</option>
                  <option>Rejected</option>
                  <option>Paid</option>
                </select>
                <select className="form-control" value={paymentFilter} onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}>
                  <option>All</option>
                  <option>Pending</option>
                  <option>Scheduled</option>
                  <option>Paid</option>
                </select>
              </div>
            }
          />
        </div>
        <div className="table-responsive">
          <table className="table mb-[20px] hover multiple_tables w-full">
            <thead><tr><th>Date</th><th>Amount</th><th>Final</th><th>Status</th><th>Payment</th><th>Attachment</th><th>Warnings</th><th>Action</th></tr></thead>
            <tbody>
              {paginatedExpenses.map((e) => (
                <tr key={e.id}>
                  <td>{formatStoredDateForDisplay(e.date)}</td>
                  <td>{formatAmountDisplay(e.amount)}</td>
                  <td>
                    {e.final_amount != null && String(e.final_amount).trim() !== ""
                      ? formatAmountDisplay(e.final_amount)
                      : "—"}
                  </td>
                  <td><SdeExpenseStatusBadge status={e.status} /></td>
                  <td><SdePaymentStatusBadge status={e.payment_status} /></td>
                  <td>
                    {e.receipt ? (
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => void handleDownloadReceipt(e)}
                      >
                        Download
                      </button>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className={`min-w-0 max-w-[240px] break-words text-sm ${(e.warnings?.length ?? 0) > 0 ? "font-medium text-amber-800 dark:text-amber-200" : ""}`}>
                    {(e.warnings || []).join(", ") || "—"}
                  </td>
                  <td>
                    <div className="flex items-center justify-start gap-2">
                      <button
                        type="button"
                        className="table__icon edit"
                        title="View expense"
                        aria-label={`View expense #${e.id}`}
                        onClick={() => {
                          setEditExpense(e);
                          setOpen(true);
                        }}
                      >
                        <i className="fa-regular fa-eye" />
                      </button>
                      {canDeleteFromUi ? (
                        <button
                          type="button"
                          className="removeBtn table__icon delete"
                          title="Delete expense"
                          aria-label={`Delete expense #${e.id}`}
                          disabled={e.can_delete === false}
                          onClick={() => handleDelete(e)}
                        >
                          <i className="fa-regular fa-trash" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {!paginatedExpenses.length && <tr><td colSpan={8}>No expenses found.</td></tr>}
            </tbody>
          </table>
        </div>
        <Box className="table-search-box mt-[30px]" sx={{ p: 2 }}>
          <Box>
            {`Showing ${filteredExpenses.length ? (page - 1) * rowsPerPage + 1 : 0} to ${Math.min(page * rowsPerPage, filteredExpenses.length)} of ${filteredExpenses.length} entries`}
          </Box>
          <Pagination
            count={Math.max(1, Math.ceil(filteredExpenses.length / rowsPerPage))}
            page={page}
            onChange={(_, val) => setPage(val)}
            variant="outlined"
            shape="rounded"
            className="manaz-pagination-button"
          />
        </Box>
      </div>
      <SubmitExpenseModal
        open={open}
        onClose={() => setOpen(false)}
        onSaved={load}
        categories={categories}
        editExpense={editExpense}
      />
    </div>
  );
};

export default MyExpensesMainArea;
