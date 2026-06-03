"use client";

import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { formatStoredDateForDisplay } from "@/lib/asiaDhakaDate";
import { formatAmountDisplay } from "@/lib/formatAmountDisplay";
import { SdeExpenseStatusBadge, SdePaymentStatusBadge } from "./SdeStatusBadges";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import Box from "@mui/material/Box";
import Pagination from "@mui/material/Pagination";

type Expense = {
  id: number;
  amount: string;
  final_amount?: string | null;
  status: string;
  payment_status?: "Pending" | "Scheduled" | "Paid" | string;
  payment_date?: string | null;
  finance_comments?: string | null;
  warnings?: string[];
  can_manage_payment?: boolean;
  can_mark_paid?: boolean;
};

const extractExpenseRows = (res: any): Expense[] => {
  if (Array.isArray(res?.data)) return res.data as Expense[];
  if (Array.isArray(res?.data?.data)) return res.data.data as Expense[];
  return [];
};

const PaymentsMainArea = () => {
  const [rows, setRows] = useState<Expense[]>([]);
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [paymentTarget, setPaymentTarget] = useState<Expense | null>(null);
  const [paymentStatusDraft, setPaymentStatusDraft] = useState<"Pending" | "Scheduled" | "Paid">("Pending");
  const [paymentDateDraft, setPaymentDateDraft] = useState("");
  const [paymentNoteDraft, setPaymentNoteDraft] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const load = async () => {
    try {
      const res = await apiService.get("/tenant/sde/expenses");
      setRows(extractExpenseRows(res));
    } catch (error: any) {
      toast.error(error?.message || "Failed to load payments queue");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const scopedRows = useMemo(
    () => rows.filter((row) => ["Approved", "Paid"].includes(row.status)),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const key = search.trim().toLowerCase();
    return scopedRows.filter((row) => {
      const statusOk = statusFilter === "All" ? true : row.status === statusFilter;
      const paymentOk = paymentFilter === "All" ? true : (row.payment_status || "Pending") === paymentFilter;
      const searchOk = key
        ? `#${row.id} ${row.amount} ${row.final_amount || ""} ${row.status} ${row.payment_status || ""}`
            .toLowerCase()
            .includes(key)
        : true;
      return statusOk && paymentOk && searchOk;
    });
  }, [scopedRows, statusFilter, paymentFilter, search]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, page, rowsPerPage]);

  const openPaymentModal = (expense: Expense) => {
    setPaymentTarget(expense);
    const nextStatus =
      expense.payment_status === "Scheduled" || expense.payment_status === "Paid"
        ? (expense.payment_status as "Scheduled" | "Paid")
        : "Pending";
    setPaymentStatusDraft(nextStatus);
    setPaymentDateDraft(expense.payment_date ? expense.payment_date.slice(0, 10) : "");
    setPaymentNoteDraft(expense.finance_comments || "");
  };

  const updatePayment = async () => {
    if (!paymentTarget) return;
    try {
      setWorkingId(paymentTarget.id);
      await apiService.put(`/tenant/sde/expenses/${paymentTarget.id}/payment`, {
        payment_status: paymentStatusDraft,
        payment_date: paymentDateDraft || null,
        finance_comments: paymentNoteDraft || null,
      });
      toast.success("Payment details updated");
      setPaymentTarget(null);
      setPaymentDateDraft("");
      setPaymentNoteDraft("");
      await load();
    } catch (error: any) {
      toast.error(error?.message || "Payment update failed");
    } finally {
      setWorkingId(null);
    }
  };

  return (
    <div className="app__slide-wrapper text-black dark:text-white">
      <div className="breadcrumb__wrapper mb-[25px]">
        <PageBreadcrumb olClassName="breadcrumb flex items-center mb-0" />
      </div>

      <div className="card__wrapper">
        <h5 className="card__heading-title mb-3">Payment Information Update</h5>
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
            searchPlaceholder="Search payment queue..."
            endAdornment={
              <div className="flex items-center gap-2">
                <select
                  className="form-control"
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                >
                  <option value="All">All status</option>
                  <option>Approved</option>
                  <option>Paid</option>
                </select>
                <select
                  className="form-control"
                  value={paymentFilter}
                  onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
                >
                  <option value="All">All payment</option>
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
            <thead><tr><th>ID</th><th>Amount</th><th>Status</th><th>Payment</th><th>Payment date</th><th>Payment details</th><th>Warnings</th><th>Action</th></tr></thead>
            <tbody>
              {paginatedRows.map((r) => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td>{formatAmountDisplay(r.final_amount || r.amount)}</td>
                  <td><SdeExpenseStatusBadge status={r.status} /></td>
                  <td><SdePaymentStatusBadge status={r.payment_status} /></td>
                  <td>{r.payment_date ? formatStoredDateForDisplay(r.payment_date) : "-"}</td>
                  <td>{r.finance_comments || "-"}</td>
                  <td className={`min-w-0 max-w-[220px] break-words text-sm ${(r.warnings?.length ?? 0) > 0 ? "font-medium text-amber-800 dark:text-amber-200" : ""}`}>
                    {(r.warnings || []).join(", ") || "—"}
                  </td>
                  <td>
                    {r.can_manage_payment ? (
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => openPaymentModal(r)}
                        disabled={workingId === r.id}
                      >
                        {workingId === r.id ? "Saving..." : "Update Payment"}
                      </button>
                    ) : (
                      <span className="text-xs text-gray-500">Disabled</span>
                    )}
                  </td>
                </tr>
              ))}
              {!paginatedRows.length && <tr><td colSpan={8}>No expenses available for payment update.</td></tr>}
            </tbody>
          </table>
        </div>
        <Box className="table-search-box mt-[30px]" sx={{ p: 2 }}>
          <Box>
            {`Showing ${filteredRows.length ? (page - 1) * rowsPerPage + 1 : 0} to ${Math.min(page * rowsPerPage, filteredRows.length)} of ${filteredRows.length} entries`}
          </Box>
          <Pagination
            count={Math.max(1, Math.ceil(filteredRows.length / rowsPerPage))}
            page={page}
            onChange={(_, val) => setPage(val)}
            variant="outlined"
            shape="rounded"
            className="manaz-pagination-button"
          />
        </Box>
      </div>

      {paymentTarget ? (
        <div className="fixed inset-0 z-[1002] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-5 text-black shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h6 className="mb-1 text-lg font-semibold !text-black">Payment Update #{paymentTarget.id}</h6>
                <p className="text-xs !text-black">Set payment status/date and optional payment note.</p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentTarget(null)}
                className="rounded-md p-2 !text-black transition hover:bg-gray-100"
                aria-label="Close payment modal"
              >
                <i className="fa-regular fa-xmark text-base"></i>
              </button>
            </div>
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-6">
                <label className="mb-1 block text-xs font-medium !text-black">Payment status</label>
                <select
                  className="form-control"
                  value={paymentStatusDraft}
                  onChange={(e) => setPaymentStatusDraft(e.target.value as "Pending" | "Scheduled" | "Paid")}
                >
                  <option value="Pending">Pending</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              <div className="col-span-12 md:col-span-6">
                <label className="mb-1 block text-xs font-medium !text-black">Payment date</label>
                <input
                  type="date"
                  className="form-control"
                  value={paymentDateDraft}
                  onChange={(e) => setPaymentDateDraft(e.target.value)}
                />
              </div>
              <div className="col-span-12">
                <label className="mb-1 block text-xs font-medium !text-black">Payment details</label>
                <textarea
                  className="form-control !text-black placeholder:!text-black/70"
                  rows={3}
                  placeholder="Optional payment note/reference"
                  value={paymentNoteDraft}
                  onChange={(e) => setPaymentNoteDraft(e.target.value)}
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button className="btn btn-outline-secondary" type="button" onClick={() => setPaymentTarget(null)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => void updatePayment()}
                disabled={workingId === paymentTarget.id}
              >
                {workingId === paymentTarget.id ? "Saving..." : "Save Payment"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default PaymentsMainArea;
