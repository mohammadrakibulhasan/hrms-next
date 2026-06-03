"use client";

import PageBreadcrumb from "@/common/Breadcrumb/PageBreadcrumb";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { formatAmountDisplay } from "@/lib/formatAmountDisplay";
import { SdeExpenseStatusBadge, SdePaymentStatusBadge } from "./SdeStatusBadges";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import Box from "@mui/material/Box";
import Pagination from "@mui/material/Pagination";
import { usePermission } from "@/hooks/usePermission";

type Expense = {
  id: number;
  final_amount?: string | null;
  amount: string;
  status: string;
  payment_status?: "Pending" | "Scheduled" | "Paid" | string;
  warnings?: string[];
};
const extractExpenseRows = (res: any): Expense[] => {
  if (Array.isArray(res?.data)) return res.data as Expense[];
  if (Array.isArray(res?.data?.data)) return res.data.data as Expense[];
  return [];
};

const ApproveExpensesMainArea = () => {
  const { hasRole } = usePermission();
  const [rows, setRows] = useState<Expense[]>([]);
  const [workingId, setWorkingId] = useState<number | null>(null);
  const [rejectTargetId, setRejectTargetId] = useState<number | null>(null);
  const [rejectCommentDraft, setRejectCommentDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const isTenantAdminApproval = hasRole("Tenant Admin") || hasRole("Super Admin");
  const queueTitle = isTenantAdminApproval ? "Tenant Admin Final Approval Queue" : "Finance Head Approval Queue";

  const load = async () => {
    try {
      const res = await apiService.get("/tenant/sde/expenses");
      setRows(extractExpenseRows(res));
    } catch (error: any) {
      toast.error(error?.message || "Failed to load approval queue");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const total = useMemo(
    () => rows.reduce((sum, row) => sum + Number(row.final_amount || row.amount || 0), 0),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const key = search.trim().toLowerCase();
    const scoped = rows.filter((row) =>
      isTenantAdminApproval ? row.status === "Finance Head Approved" : row.status === "Finance Review"
    );
    if (!key) return scoped;
    return scoped.filter((row) =>
      `#${row.id} ${row.amount} ${row.final_amount || ""} ${row.status} ${row.payment_status || ""}`
        .toLowerCase()
        .includes(key)
    );
  }, [rows, search, isTenantAdminApproval]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, page, rowsPerPage]);

  const approve = async (id: number) => {
    try {
      setWorkingId(id);
      await apiService.post(`/tenant/sde/expenses/${id}/approve`, {});
      toast.success("Approved");
      await load();
    } catch (error: any) {
      toast.error(error?.message || "Approve failed");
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
        <PageBreadcrumb
          olClassName="breadcrumb flex items-center mb-0"
          options={{
            roles: isTenantAdminApproval
              ? ["Tenant Admin", "Super Admin"]
              : ["Finance Head"],
          }}
        />
      </div>
      <div className="grid grid-cols-12 gap-4 mb-4">
        <div className="card__wrapper col-span-12 md:col-span-6"><p className="text-xs text-black dark:text-white">Awaiting approval</p><h4>{rows.length}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-6">
          <p className="text-xs text-black dark:text-white">Approval amount</p>
          <h4>{formatAmountDisplay(total)}</h4>
        </div>
      </div>

      <div className="card__wrapper">
        <h5 className="card__heading-title mb-3">{queueTitle}</h5>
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
            searchPlaceholder="Search approval queue..."
          />
        </div>
        <div className="table-responsive">
          <table className="table mb-[20px] hover multiple_tables w-full">
            <thead><tr><th>ID</th><th>Amount</th><th>Status</th><th>Payment</th><th>Warnings</th><th>Action</th></tr></thead>
            <tbody>
              {paginatedRows.map((r) => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td>{formatAmountDisplay(r.final_amount || r.amount)}</td>
                  <td><SdeExpenseStatusBadge status={r.status} /></td>
                  <td><SdePaymentStatusBadge status={r.payment_status} /></td>
                  <td className={`min-w-0 max-w-[220px] break-words text-sm ${(r.warnings?.length ?? 0) > 0 ? "font-medium text-amber-800 dark:text-amber-200" : ""}`}>
                    {(r.warnings || []).join(", ") || "—"}
                  </td>
                  <td className="space-x-2">
                    <button className="btn btn-sm btn-primary" onClick={() => approve(r.id)} disabled={workingId === r.id}>{workingId === r.id ? "Working..." : "Approve"}</button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => {
                        setRejectTargetId(r.id);
                        setRejectCommentDraft("");
                      }}
                      disabled={workingId === r.id}
                    >
                      {workingId === r.id ? "Working..." : "Reject"}
                    </button>
                  </td>
                </tr>
              ))}
              {!paginatedRows.length && <tr><td colSpan={6}>No records for approval.</td></tr>}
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
                <p className="text-xs !text-black">Add a rejection reason for this approval step.</p>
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

export default ApproveExpensesMainArea;
