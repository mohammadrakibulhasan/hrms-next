"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Pagination from "@mui/material/Pagination";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import { visuallyHidden } from "@mui/utils";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/lib/accessControl";
import useMaterialTableHook from "@/hooks/useMaterialTableHook";
import TableControls from "@/components/elements/SharedInputs/TableControls";

type PolicyApi = {
  id: number;
  title: string;
  policy_url: string;
  description?: string | null;
  is_active: boolean;
  created_at: string;
};

/** Row shape for `useMaterialTableHook` (sortable string fields + primitives). */
type PolicyRow = {
  id: number;
  title: string;
  description: string;
  policy_url: string;
  is_active: boolean;
  created_at: string;
};

const SORTABLE_HEAD: { id: keyof PolicyRow; label: string }[] = [
  { id: "title", label: "Title" },
  { id: "description", label: "Description" },
  { id: "created_at", label: "Last updated" },
];

/** Min table width so compact columns are not crushed before horizontal scroll. */
const TABLE_MIN_WIDTH_PX = 720;

const cellWrapSx = {
  whiteSpace: "normal" as const,
  wordBreak: "break-word" as const,
  overflowWrap: "break-word" as const,
  verticalAlign: "top" as const,
};

const getPolicyStatusClasses = (isActive: boolean) =>
  isActive
    ? "border border-green-500/30 bg-green-500/15 text-green-700 dark:text-green-300"
    : "border border-gray-500/30 bg-gray-500/15 text-gray-700 dark:text-gray-300";

function normalizePolicies(list: PolicyApi[]): PolicyRow[] {
  return list.map((p) => ({
    id: p.id,
    title: p.title ?? "",
    description: (p.description ?? "").trim(),
    policy_url: p.policy_url ?? "",
    is_active: Boolean(p.is_active),
    created_at: p.created_at ?? "",
  }));
}

const PoliciesMainArea = () => {
  const { checkPermission } = usePermission();
  const canManagePolicies = checkPermission(PERMISSIONS.MANAGE_POLICIES);

  const [apiRows, setApiRows] = useState<PolicyRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PolicyApi | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PolicyApi | null>(null);
  const [form, setForm] = useState({ title: "", policy_url: "", description: "", is_active: true });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiService.get("/tenant/policies");
      const raw = Array.isArray(res?.data) ? res.data : [];
      setApiRows(normalizePolicies(raw as PolicyApi[]));
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Failed to load policies";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const {
    order,
    orderBy,
    page,
    rowsPerPage,
    searchQuery,
    paginatedRows,
    filteredRows,
    handleRequestSort,
    handleChangePage,
    handleChangeRowsPerPage,
    handleSearchChange,
  } = useMaterialTableHook<PolicyRow>(apiRows, 10, { orderBy: "title", order: "asc" });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (deleteTarget) {
        setDeleteTarget(null);
        return;
      }
      if (modalOpen) {
        resetForm();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, deleteTarget]);

  const resetForm = () => {
    setEditing(null);
    setForm({ title: "", policy_url: "", description: "", is_active: true });
    setModalOpen(false);
  };

  const savePolicy = async () => {
    try {
      setSubmitting(true);
      if (editing) {
        await apiService.put(`/tenant/policies/${editing.id}`, form);
        toast.success("Policy updated");
      } else {
        await apiService.post("/tenant/policies", form);
        toast.success("Policy created");
      }
      resetForm();
      await load();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Failed to save policy";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (row: PolicyRow) => {
    const full: PolicyApi = {
      id: row.id,
      title: row.title,
      policy_url: row.policy_url,
      description: row.description || null,
      is_active: row.is_active,
      created_at: row.created_at,
    };
    setEditing(full);
    setForm({
      title: row.title || "",
      policy_url: row.policy_url || "",
      description: row.description || "",
      is_active: row.is_active,
    });
    setModalOpen(true);
  };

  const startCreate = () => {
    setEditing(null);
    setForm({ title: "", policy_url: "", description: "", is_active: true });
    setModalOpen(true);
  };

  const removePolicy = async (row: PolicyApi) => {
    try {
      await apiService.delete(`/tenant/policies/${row.id}`);
      toast.success("Policy deleted");
      setDeleteTarget(null);
      await load();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Failed to delete policy";
      toast.error(msg);
    }
  };

  const canSubmit = form.title.trim().length > 0 && form.policy_url.trim().length > 0;

  const tableColSpan = SORTABLE_HEAD.length + 2 + (canManagePolicies ? 1 : 0);

  const headTextSx = {
    ...cellWrapSx,
    fontWeight: 600,
  };

  const headCompactSx = {
    fontWeight: 600,
    whiteSpace: "nowrap" as const,
    wordBreak: "normal" as const,
    overflowWrap: "normal" as const,
  };

  const headActionsSx = {
    fontWeight: 600,
    whiteSpace: "nowrap" as const,
    wordBreak: "normal" as const,
    overflowWrap: "normal" as const,
  };

  return (
    <div className="app__slide-wrapper">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb mb-0 flex items-center">
            <li className="breadcrumb-item">
              <Link href="/">Home</Link>
            </li>
            <li className="breadcrumb-item">Company</li>
            <li className="breadcrumb-item active" aria-current="page">
              Policies
            </li>
          </ol>
        </nav>
        {canManagePolicies ? (
          <div className="breadcrumb__btn">
            <button type="button" className="btn btn-primary" onClick={startCreate}>
              Add Policy
            </button>
          </div>
        ) : null}
      </div>

      <div className="card__wrapper min-w-0">
        <div className="mb-4 border-b border-borderLightest pb-3 dark:border-white/10">
          <h5 className="card__heading-title mb-1 break-words">Policies</h5>
        </div>

        <div className="manaz-common-mat-list policies-page-table w-full min-w-0 table__wrapper">
          <TableControls
            rowsPerPage={rowsPerPage}
            searchQuery={searchQuery}
            handleChangeRowsPerPage={handleChangeRowsPerPage}
            handleSearchChange={handleSearchChange}
            searchPlaceholder="Search title, description, or link…"
          />
          <Box
            sx={{
              width: "100%",
              minWidth: 0,
              maxWidth: "100%",
              overflowX: "auto",
              WebkitOverflowScrolling: "touch",
              overscrollBehaviorX: "contain",
            }}
          >
            <Paper
              sx={{
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
                mb: 2,
              }}
            >
              <TableContainer
                className="table policies-page-mat-table mb-[20px] hover multiple_tables w-full"
                sx={{
                  width: "100%",
                  minWidth: 0,
                  maxWidth: "100%",
                  overflow: "visible",
                }}
              >
                <Table
                  aria-label="Policies"
                  size="medium"
                  sx={{
                    tableLayout: "auto",
                    width: "100%",
                    minWidth: TABLE_MIN_WIDTH_PX,
                  }}
                >
                  <colgroup>
                    <col style={{ minWidth: 140 }} />
                    <col style={{ minWidth: 180 }} />
                    <col style={{ width: 1 }} />
                    <col style={{ width: 1 }} />
                    <col style={{ width: 1 }} />
                    {canManagePolicies ? <col style={{ minWidth: 152 }} /> : null}
                  </colgroup>
                  <TableHead>
                    <TableRow className="table__title">
                      {SORTABLE_HEAD.map((head) => (
                        <TableCell
                          className={`table__title ${head.id === "title" || head.id === "description" ? "policies-col-text" : "policies-col-compact"}`}
                          key={String(head.id)}
                          sortDirection={orderBy === head.id ? order : false}
                          sx={head.id === "title" || head.id === "description" ? headTextSx : headCompactSx}
                        >
                          <TableSortLabel
                            active={orderBy === head.id}
                            direction={orderBy === head.id ? order : "asc"}
                            onClick={() => handleRequestSort(String(head.id))}
                          >
                            {head.label}
                            {orderBy === head.id ? (
                              <Box component="span" sx={visuallyHidden}>
                                {order === "desc" ? "sorted descending" : "sorted ascending"}
                              </Box>
                            ) : null}
                          </TableSortLabel>
                        </TableCell>
                      ))}
                      <TableCell className="table__title policies-col-compact" sx={headCompactSx}>
                        Status
                      </TableCell>
                      <TableCell className="table__title policies-col-compact" sx={headCompactSx}>
                        Open
                      </TableCell>
                      {canManagePolicies ? (
                        <TableCell className="table__title policies-col-actions" align="center" sx={headActionsSx}>
                          Manage
                        </TableCell>
                      ) : null}
                    </TableRow>
                  </TableHead>
                  <TableBody className="table__body">
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={tableColSpan} className="text-center">
                          Loading policies…
                        </TableCell>
                      </TableRow>
                    ) : paginatedRows.length > 0 ? (
                      paginatedRows.map((row) => (
                        <TableRow key={row.id} hover>
                          <TableCell sx={cellWrapSx} className="policies-col-text text-body dark:text-body-dark">
                            <span className="font-medium">{row.title}</span>
                          </TableCell>
                          <TableCell sx={cellWrapSx} className="policies-col-text text-body dark:text-body-dark">
                            {row.description || "—"}
                          </TableCell>
                          <TableCell className="policies-col-compact text-body dark:text-body-dark tabular-nums">
                            {row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}
                          </TableCell>
                          <TableCell className="policies-col-compact">
                            <span
                              className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${getPolicyStatusClasses(
                                row.is_active,
                              )}`}
                            >
                              {row.is_active ? "Active" : "Inactive"}
                            </span>
                          </TableCell>
                          <TableCell className="policies-col-compact">
                            <a
                              href={row.policy_url}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-sm btn-outline-primary whitespace-nowrap"
                            >
                              Open link
                            </a>
                          </TableCell>
                          {canManagePolicies ? (
                            <TableCell
                              className="policies-col-actions"
                              sx={{ verticalAlign: "middle" }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex flex-wrap items-center justify-center gap-1.5">
                                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => startEdit(row)}>
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() =>
                                    setDeleteTarget({
                                      id: row.id,
                                      title: row.title,
                                      policy_url: row.policy_url,
                                      description: row.description,
                                      is_active: row.is_active,
                                      created_at: row.created_at,
                                    })
                                  }
                                >
                                  Delete
                                </button>
                              </div>
                            </TableCell>
                          ) : null}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={tableColSpan} className="text-center">
                          {apiRows.length === 0 ? "No policies available." : "No data found"}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Box>

          <Box className="table-search-box mt-[30px]" sx={{ p: 2, flexWrap: "wrap", gap: 2 }}>
            <Box>
              {`Showing ${(page - 1) * rowsPerPage + 1} to ${Math.min(page * rowsPerPage, filteredRows.length)} of ${filteredRows.length} entries`}
            </Box>
            <Pagination
              count={Math.ceil(filteredRows.length / rowsPerPage) || 1}
              page={page}
              onChange={(_e, value) => handleChangePage(value)}
              variant="outlined"
              shape="rounded"
              className="manaz-pagination-button"
              color="primary"
            />
          </Box>
        </div>
      </div>

      {canManagePolicies && modalOpen ? (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-3 sm:p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl dark:bg-card-dark">
            <div className="flex items-center justify-between border-b border-borderLightest px-4 py-3 sm:px-5 dark:border-borderLightest-dark">
              <h6 className="mb-0 text-base font-semibold text-title dark:text-title-dark">
                {editing ? "Edit Policy" : "Create Policy"}
              </h6>
            </div>
            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-12 md:col-span-6">
                  <label className="form-label text-title dark:text-title-dark">Title</label>
                  <input
                    className="form-control"
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Policy name"
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <label className="form-label text-title dark:text-title-dark">Status</label>
                  <select
                    className="form-control"
                    value={form.is_active ? "active" : "inactive"}
                    onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.value === "active" }))}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="col-span-12">
                  <label className="form-label text-title dark:text-title-dark">Policy URL</label>
                  <input
                    className="form-control"
                    value={form.policy_url}
                    onChange={(e) => setForm((prev) => ({ ...prev, policy_url: e.target.value }))}
                    placeholder="https://docs.google.com/..."
                  />
                </div>
                <div className="col-span-12">
                  <label className="form-label text-title dark:text-title-dark">Description (optional)</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-borderLightest px-4 py-3 sm:flex-row sm:justify-end sm:px-5 dark:border-borderLightest-dark">
              <button type="button" className="btn btn-outline-secondary" onClick={resetForm} disabled={submitting}>
                Cancel
              </button>
              <button className="btn btn-primary" disabled={submitting || !canSubmit} onClick={() => void savePolicy()}>
                {submitting ? "Saving…" : editing ? "Update Policy" : "Create Policy"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {canManagePolicies && deleteTarget ? (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/55 p-3 sm:p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl dark:bg-card-dark">
            <div className="border-b border-borderLightest px-4 py-3 sm:px-5 dark:border-borderLightest-dark">
              <h6 className="mb-0 text-base font-semibold text-title dark:text-title-dark">Delete policy?</h6>
            </div>
            <div className="px-4 py-4 sm:px-5">
              <p className="mb-0 text-sm text-body dark:text-body-dark">
                Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-borderLightest px-4 py-3 sm:flex-row sm:justify-end sm:px-5 dark:border-borderLightest-dark">
              <button type="button" className="btn btn-outline-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={() => void removePolicy(deleteTarget)}>
                Yes, delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default PoliciesMainArea;
