"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import Box from "@mui/material/Box";
import Pagination from "@mui/material/Pagination";

type Expense = {
  id: number;
  amount: string;
  final_amount?: string | null;
  status: string;
  payment_status?: "Pending" | "Scheduled" | "Paid" | string;
  warnings?: string[];
};
const extractExpenseRows = (res: any): Expense[] => {
  if (Array.isArray(res?.data)) return res.data as Expense[];
  if (Array.isArray(res?.data?.data)) return res.data.data as Expense[];
  return [];
};

const ReviewExpensesMainArea = () => {
  const [rows, setRows] = useState<Expense[]>([]);
  const [amountDrafts, setAmountDrafts] = useState<Record<number, string>>({});
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [rejectTargetId, setRejectTargetId] = useState<number | null>(null);
  const [rejectCommentDraft, setRejectCommentDraft] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const load = async () => {
    try {
      const res = await apiService.get("/tenant/sde/expenses");
      const data = extractExpenseRows(res);
      setRows(data);
      setAmountDrafts(
        data.reduce((acc: Record<number, string>, r: Expense) => {
          acc[r.id] = r.final_amount || r.amount;
          return acc;
        }, {})
      );
    } catch (error: any) {
      toast.error(error?.message || "Failed to load review queue");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const summary = useMemo(() => {
    return rows.reduce(
      (acc, row) => {
        acc.count += 1;
        acc.amount += Number(row.amount || 0);
        return acc;
      },
      { count: 0, amount: 0 }
    );
  }, [rows]);

  const filteredRows = useMemo(() => {
    const key = search.trim().toLowerCase();
    return rows.filter((row) => {
      const statusOk = statusFilter === "All" ? true : row.status === statusFilter;
      const paymentOk = paymentFilter === "All" ? true : (row.payment_status || "Pending") === paymentFilter;
      const searchOk = key
        ? `#${row.id} ${row.amount} ${row.final_amount || ""} ${row.status} ${row.payment_status || ""}`
            .toLowerCase()
            .includes(key)
        : true;
      return statusOk && paymentOk && searchOk;
    });
  }, [rows, statusFilter, paymentFilter, search]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, page, rowsPerPage]);

  const review = async (id: number) => {
    try {
      setWorkingId(id);
      await apiService.post(`/tenant/sde/expenses/${id}/review`, { final_amount: amountDrafts[id] });
      toast.success("Reviewed");
      await load();
    } catch (error: any) {
      toast.error(error?.message || "Review failed");
    } finally {
      setWorkingId(null);
    }
  };

  const reject = async () => {
    if (!rejectTargetId) return;
    const reason = rejectCommentDraft.trim();
    if (!reason) {
      toast.error("Reject reason is required.");
      return;
    }
    try {
      setWorkingId(rejectTargetId);
      await apiService.post(`/tenant/sde/expenses/${rejectTargetId}/reject`, {
        finance_comments: reason,
      });
      toast.success("Rejected");
      setRejectTargetId(null);
      setRejectCommentDraft("");
      await load();
    } catch (error: any) {
      toast.error(error?.message || "Reject failed");
    } finally {
      setWorkingId(null);
    }
  };

  return (
    <div className="app__slide-wrapper text-black dark:text-white">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav><ol className="breadcrumb flex items-center mb-0"><li className="breadcrumb-item"><Link href="/">Home</Link></li><li className="breadcrumb-item active">SDE Review</li></ol></nav>
      </div>
      <div className="grid grid-cols-12 gap-4 mb-4">
        <div className="card__wrapper col-span-12 md:col-span-6"><p className="text-xs text-black dark:text-white">Pending review entries</p><h4>{summary.count}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-6"><p className="text-xs text-black dark:text-white">Pending claimed amount</p><h4>{summary.amount.toFixed(2)}</h4></div>
      </div>

      <div className="card__wrapper">
        <h5 className="card__heading-title mb-3">Finance Review Queue</h5>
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
            searchPlaceholder="Search review queue..."
            endAdornment={
              <div className="flex items-center gap-2">
                <select
                  className="form-control"
                  aria-label="Workflow status filter"
                  title="Workflow status filter"
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                >
                  <option value="All">All status</option>
                  <option>Submitted</option>
                  <option>Edited</option>
                  <option>Finance Review</option>
                  <option>Finance Head Approved</option>
                  <option>Approved</option>
                  <option>Rejected</option>
                  <option>Paid</option>
                </select>
                <select
                  className="form-control"
                  aria-label="Payment status filter"
                  title="Payment status filter"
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
            <thead><tr><th>ID</th><th>Amount</th><th className="w-[180px]">Final amount</th><th>Status</th><th>Payment</th><th>Warnings</th><th>Action</th></tr></thead>
            <tbody>
              {paginatedRows.map((r) => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td>{r.amount}</td>
                  <td className="w-[180px]">
                    <input
                      className="form-control max-w-[160px]"
                      value={amountDrafts[r.id] || ""}
                      onChange={(e) => setAmountDrafts({ ...amountDrafts, [r.id]: e.target.value })}
                      disabled={!(r.status === "Submitted" || r.status === "Edited")}
                    />
                  </td>
                  <td>{r.status}</td>
                  <td>{r.payment_status || "Pending"}</td>
                  <td>{(r.warnings || []).join(", ") || "-"}</td>
                  <td className="space-x-2">
                    {r.status === "Submitted" || r.status === "Edited" ? (
                      <>
                        <button className="btn btn-sm btn-primary" onClick={() => review(r.id)} disabled={workingId === r.id}>{workingId === r.id ? "Saving..." : "Review"}</button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => {
                            setRejectTargetId(r.id);
                            setRejectCommentDraft("");
                          }}
                          disabled={workingId === r.id}
                        >
                          {workingId === r.id ? "Saving..." : "Reject"}
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-gray-500">Review disabled at this stage</span>
                    )}
                  </td>
                </tr>
              ))}
              {!paginatedRows.length && <tr><td colSpan={7}>No expenses found for selected filters.</td></tr>}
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

      {rejectTargetId ? (
        <div className="fixed inset-0 z-[1001] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-5 text-black shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h6 className="mb-1 text-lg font-semibold !text-black">Reject Expense #{rejectTargetId}</h6>
                <p className="text-xs !text-black">Add a rejection reason for audit trail.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRejectTargetId(null);
                  setRejectCommentDraft("");
                }}
                className="rounded-md p-2 !text-black transition hover:bg-gray-100"
                aria-label="Close reject modal"
              >
                <i className="fa-regular fa-xmark text-base"></i>
              </button>
            </div>
            <div className="form__input mb-4">
              <textarea
                className="form-control !text-black placeholder:!text-black/70"
                rows={4}
                placeholder="Why is this expense being rejected?"
                value={rejectCommentDraft}
                onChange={(e) => setRejectCommentDraft(e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => {
                  setRejectTargetId(null);
                  setRejectCommentDraft("");
                }}
                disabled={workingId === rejectTargetId}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                type="button"
                onClick={() => void reject()}
                disabled={workingId === rejectTargetId || !rejectCommentDraft.trim()}
              >
                {workingId === rejectTargetId ? "Rejecting..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ReviewExpensesMainArea;
