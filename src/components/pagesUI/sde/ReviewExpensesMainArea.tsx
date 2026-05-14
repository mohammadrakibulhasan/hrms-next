"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { formatStoredDateForDisplay } from "@/lib/asiaDhakaDate";
import { formatAmountDisplay } from "@/lib/formatAmountDisplay";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";
import MoreVertIcon from "@mui/icons-material/MoreVert";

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

function unwrapExpenseDetail(res: unknown): Record<string, unknown> | null {
  if (!res || typeof res !== "object") return null;
  const o = res as { data?: unknown };
  const inner = o.data;
  if (inner && typeof inner === "object" && !Array.isArray(inner)) {
    return inner as Record<string, unknown>;
  }
  return null;
}

function pickStr(val: unknown): string {
  if (val == null || val === "") return "—";
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") return String(val);
  if (typeof val === "object" && val !== null && "name" in val) {
    const n = (val as { name?: string }).name;
    return n != null && n !== "" ? String(n) : "—";
  }
  return "—";
}

function formatDetailDate(val: unknown): string {
  if (val == null) return "—";
  if (typeof val === "string") return formatStoredDateForDisplay(val);
  return String(val);
}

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

  const [actionMenu, setActionMenu] = useState<{ anchor: HTMLElement; row: Expense } | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewData, setViewData] = useState<Record<string, unknown> | null>(null);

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

  const canFinanceAct = (row: Expense) => row.status === "Submitted" || row.status === "Edited";

  const review = async (id: number) => {
    try {
      setWorkingId(id);
      await apiService.post(`/tenant/sde/expenses/${id}/review`, { final_amount: amountDrafts[id] });
      toast.success("Reviewed");
      await load();
    } catch (error: any) {
      toast.error(error?.message || "Accept failed");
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

  const openExpenseView = async (id: number) => {
    setViewOpen(true);
    setViewLoading(true);
    setViewData(null);
    try {
      const res = await apiService.get(`/tenant/sde/expenses/${id}`);
      const detail = unwrapExpenseDetail(res);
      if (!detail) {
        toast.error("Could not load expense details.");
        setViewOpen(false);
        return;
      }
      setViewData(detail);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load expense");
      setViewOpen(false);
    } finally {
      setViewLoading(false);
    }
  };

  const handleDownloadReceipt = async () => {
    if (!viewData) return;
    const id = Number(viewData.id);
    const receipt = viewData.receipt;
    if (!id || !receipt || typeof receipt !== "string") {
      toast.error("No attachment for this expense.");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please login again.");
        return;
      }
      const apiBase = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      const endpoint = `${apiBase}/tenant/sde/expenses/${id}/receipt-download`;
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
      const fallback = receipt.split("/").pop() || `expense-${id}-receipt`;
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fallback;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (error: any) {
      toast.error(error?.message || "Failed to download attachment.");
    }
  };

  const closeView = () => {
    setViewOpen(false);
    setViewData(null);
    setViewLoading(false);
  };

  return (
    <div className="app__slide-wrapper text-black dark:text-white">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb mb-0 flex items-center">
            <li className="breadcrumb-item">
              <Link href="/">Home</Link>
            </li>
            <li className="breadcrumb-item active">SDE Review</li>
          </ol>
        </nav>
      </div>
      <div className="mb-4 grid grid-cols-12 gap-4">
        <div className="card__wrapper col-span-12 md:col-span-6">
          <p className="text-xs text-black dark:text-white">Pending review entries</p>
          <h4>{summary.count}</h4>
        </div>
        <div className="card__wrapper col-span-12 md:col-span-6">
          <p className="text-xs text-black dark:text-white">Pending claimed amount</p>
          <h4>{formatAmountDisplay(summary.amount)}</h4>
        </div>
      </div>

      <div className="card__wrapper">
        <h5 className="card__heading-title mb-3">Finance Review Queue</h5>
        <div className="manaz-common-mat-list table__wrapper mat-list-without-checkbox w-full table-responsive">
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
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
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
                  onChange={(e) => {
                    setPaymentFilter(e.target.value);
                    setPage(1);
                  }}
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
          <table className="table multiple_tables mb-[20px] w-full hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Amount</th>
                <th className="w-[180px]">Final amount</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Warnings</th>
                <th className="w-[52px] whitespace-nowrap text-center">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.map((r) => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td>{formatAmountDisplay(r.amount)}</td>
                  <td className="w-[180px]">
                    <input
                      className="form-control max-w-[160px]"
                      value={amountDrafts[r.id] || ""}
                      onChange={(e) => setAmountDrafts({ ...amountDrafts, [r.id]: e.target.value })}
                      disabled={!canFinanceAct(r)}
                    />
                  </td>
                  <td>{r.status}</td>
                  <td>{r.payment_status || "Pending"}</td>
                  <td className={`min-w-0 max-w-[240px] break-words text-sm ${(r.warnings?.length ?? 0) > 0 ? "font-medium text-amber-800 dark:text-amber-200" : ""}`}>
                    {(r.warnings || []).join(", ") || "—"}
                  </td>
                  <td className="text-center align-middle">
                    <IconButton
                      size="small"
                      aria-label={`Actions for expense #${r.id}`}
                      aria-haspopup="true"
                      aria-expanded={Boolean(actionMenu && actionMenu.row.id === r.id)}
                      onClick={(e) => setActionMenu({ anchor: e.currentTarget, row: r })}
                      disabled={workingId === r.id}
                      className="!text-primary"
                    >
                      {workingId === r.id ? (
                        <CircularProgress size={20} sx={{ color: "primary.main" }} aria-label="Loading" />
                      ) : (
                        <MoreVertIcon fontSize="small" />
                      )}
                    </IconButton>
                  </td>
                </tr>
              ))}
              {!paginatedRows.length && (
                <tr>
                  <td colSpan={7}>No expenses found for selected filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Menu
          anchorEl={actionMenu?.anchor}
          open={Boolean(actionMenu)}
          onClose={() => setActionMenu(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{ paper: { sx: { minWidth: 168 } } }}
        >
          <MenuItem
            onClick={() => {
              const row = actionMenu?.row;
              setActionMenu(null);
              if (row) void openExpenseView(row.id);
            }}
          >
            View
          </MenuItem>
          <MenuItem
            disabled={!actionMenu || !canFinanceAct(actionMenu.row) || workingId !== null}
            onClick={() => {
              const row = actionMenu?.row;
              setActionMenu(null);
              if (row && canFinanceAct(row)) void review(row.id);
            }}
          >
            Accept
          </MenuItem>
          <MenuItem
            disabled={!actionMenu || !canFinanceAct(actionMenu.row) || workingId !== null}
            onClick={() => {
              const row = actionMenu?.row;
              setActionMenu(null);
              if (row && canFinanceAct(row)) {
                setRejectTargetId(row.id);
                setRejectCommentDraft("");
              }
            }}
          >
            Reject
          </MenuItem>
        </Menu>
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

      {viewOpen ? (
        <div className="fixed inset-0 z-[1001] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-5 text-black shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h6 className="mb-1 text-lg font-semibold !text-black">
                  Expense #{viewData?.id != null ? String(viewData.id) : "…"}
                </h6>
                <p className="text-xs !text-black">Read-only details</p>
              </div>
              <button
                type="button"
                onClick={closeView}
                className="shrink-0 rounded-md p-2 !text-black transition hover:bg-gray-100"
                aria-label="Close"
              >
                <i className="fa-regular fa-xmark text-base"></i>
              </button>
            </div>
            {viewLoading ? (
              <p className="text-sm !text-black">Loading…</p>
            ) : viewData ? (
              <dl className="mb-0 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {[
                  ["Date", formatDetailDate(viewData.date)],
                  ["Amount", formatAmountDisplay(viewData.amount)],
                  ["Final amount", formatAmountDisplay(viewData.final_amount)],
                  [
                    "Warnings",
                    Array.isArray(viewData.warnings) && viewData.warnings.length
                      ? viewData.warnings.join(", ")
                      : "—",
                  ],
                  ["Status", pickStr(viewData.status)],
                  ["Payment", pickStr(viewData.payment_status)],
                  ["Category", pickStr(viewData.category)],
                  ["Reason", pickStr(viewData.reason)],
                  ["Other type", pickStr(viewData.other_expense_type)],
                  ["Particulars", pickStr(viewData.particulars)],
                  ["People", pickStr(viewData.number_of_people)],
                  ["Companion", pickStr(viewData.companion)],
                  ["Travel mode", pickStr(viewData.travel_mode)],
                  ["Client", pickStr(viewData.client_name)],
                  ["Receipt explanation", pickStr(viewData.receipt_explanation)],
                  ["Finance comments", pickStr(viewData.finance_comments)],
                  ["Submitter", pickStr(viewData.submitter)],
                ].map(([label, val]) => (
                  <div key={label} className="min-w-0 sm:col-span-1">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
                    <dd className="mb-0 break-words text-sm !text-black">{val}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm !text-black">No data.</p>
            )}
            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
              {viewData?.receipt && typeof viewData.receipt === "string" ? (
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => void handleDownloadReceipt()}>
                  Download receipt
                </button>
              ) : null}
              <button type="button" className="btn btn-outline-secondary" onClick={closeView}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {rejectTargetId ? (
        <div className="fixed inset-0 z-[1002] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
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
