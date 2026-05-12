"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import CreateIssueModal from "./CreateIssueModal";
import IssueDetailModal from "./IssueDetailModal";
import DeleteModal from "@/components/common/DeleteModal";
import TableControls from "@/components/elements/SharedInputs/TableControls";
import Pagination from "@mui/material/Pagination";
import Box from "@mui/material/Box";
import { useAuth } from "@/contexts/AuthContext";
import { ROLE_NAMES } from "@/lib/accessControl";

type Issue = {
  id: number;
  title: string;
  description?: string;
  asset_id?: number | null;
  asset?: { id: number; asset_name?: string; asset_id?: string | null; asset_code?: string | null } | null;
  reported_by?: number;
  reporter?: { id: number; name?: string | null; first_name?: string | null; last_name?: string | null } | null;
  assigned_to?: number | null;
  assignee?: { id: number; name?: string | null; first_name?: string | null; last_name?: string | null } | null;
  priority: string;
  status: string;
  created_at: string;
  image?: string | null;
};

const cleanIssueTitle = (title?: string): string => (title || "").replace(/^\[[^\]]+\]\s*/, "").trim() || "-";
const cleanAssetName = (name?: string | null): string =>
  (name || "").replace(/\s*\(u\d+\s*seed\)\s*/i, " ").trim();

const IssuesMainArea = () => {
  const { user, checkPermission, checkRole } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Issue | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewTab, setViewTab] = useState<"mine" | "team">("mine");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
  const [deleteIssueId, setDeleteIssueId] = useState(0);
  const [deleteIssueDetail, setDeleteIssueDetail] = useState("");

  const fetchIssues = async () => {
    try {
      const res = await apiService.get("/tenant/issues");
      setIssues(res?.data?.data?.data ?? res?.data ?? []);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load issues");
    }
  };

  const canDeleteIssue =
    checkRole(ROLE_NAMES.SUPER_ADMIN) || checkRole(ROLE_NAMES.TENANT_ADMIN);

  const confirmDeleteIssue = async (id: number) => {
    try {
      const res = await apiService.delete(`/tenant/issues/${id}`);
      if (res?.success) {
        toast.success("Issue deleted");
        setSelected((current) => (current?.id === id ? null : current));
        void fetchIssues();
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete issue");
    }
  };

  const handleDownloadIssueImage = async (issue: Issue) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please login again.");
        return;
      }

      if (!issue.image) {
        toast.error("No attachment found.");
        return;
      }

      const apiBase = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      const endpoint = `${apiBase}/tenant/issues/${issue.id}/image-download`;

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
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `issue-${issue.id}-attachment`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (error: any) {
      toast.error(error?.message || "Failed to download attachment.");
    }
  };

  useEffect(() => {
    void fetchIssues();
  }, []);

  const isLineManagerView =
    checkRole("Line Manager") &&
    checkPermission("view team issues") &&
    !checkPermission("manage issues");
  const hasCrossUserVisibility =
    checkPermission("view team issues") ||
    checkPermission("view all issues") ||
    checkPermission("manage issues");
  const showReportedByColumn = hasCrossUserVisibility && !(isLineManagerView && viewTab === "mine");

  useEffect(() => {
    setPage(1);
  }, [viewTab, search, statusFilter, rowsPerPage]);

  const scopedIssues = useMemo(() => {
    if (!isLineManagerView) return issues;
    const me = Number(user?.id ?? 0);
    if (!me) return issues;
    return issues.filter((issue) => {
      const reporterId = Number(issue.reporter?.id ?? issue.reported_by ?? 0);
      if (!reporterId) return viewTab === "team";
      return viewTab === "mine" ? reporterId === me : reporterId !== me;
    });
  }, [issues, isLineManagerView, user?.id, viewTab]);

  const filteredIssues = useMemo(() => {
    const key = search.trim().toLowerCase();
    return scopedIssues.filter((issue) => {
      const matchesStatus = statusFilter === "All" ? true : issue.status === statusFilter;
      const matchesSearch = key
        ? `${issue.title} ${issue.description || ""} ${issue.priority} ${issue.status} ${issue.asset?.asset_name || ""} ${issue.reporter?.name || ""} ${issue.assignee?.name || ""}`
            .toLowerCase()
            .includes(key)
        : true;
      return matchesStatus && matchesSearch;
    });
  }, [scopedIssues, search, statusFilter]);

  const paginatedIssues = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredIssues.slice(start, start + rowsPerPage);
  }, [filteredIssues, page, rowsPerPage]);

  const getReporterName = (issue: Issue): string =>
    issue.reporter?.name ||
    `${issue.reporter?.first_name || ""} ${issue.reporter?.last_name || ""}`.trim() ||
    "-";

  const statusCount = useMemo(() => {
    const acc: Record<string, number> = { Open: 0, "In Progress": 0, Resolved: 0, Closed: 0 };
    scopedIssues.forEach((issue) => {
      acc[issue.status] = (acc[issue.status] || 0) + 1;
    });
    return acc;
  }, [scopedIssues]);

  const getStatusBadgeClass = (status: string): string => {
    switch (status) {
      case "Open":
        return "bg-[#22C55E]/15 text-[#22C55E]";
      case "In Progress":
        return "bg-[#F59E0B]/15 text-[#F59E0B]";
      case "Resolved":
        return "bg-[#3B82F6]/15 text-[#3B82F6]";
      case "Closed":
        return "bg-[#6B7280]/15 text-[#6B7280]";
      default:
        return "bg-primary/10 text-primary";
    }
  };

  return (
    <div className="app__slide-wrapper text-black dark:text-white">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb flex items-center mb-0">
            <li className="breadcrumb-item"><Link href="/">Home</Link></li>
            <li className="breadcrumb-item active">Issues</li>
          </ol>
        </nav>
      </div>

      <div className="grid grid-cols-12 gap-4 mb-4">
        <div className="card__wrapper col-span-12 md:col-span-3"><p className="text-xs text-black dark:text-white">Open</p><h4>{statusCount.Open}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-3"><p className="text-xs text-black dark:text-white">In Progress</p><h4>{statusCount["In Progress"]}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-3"><p className="text-xs text-black dark:text-white">Resolved</p><h4>{statusCount.Resolved}</h4></div>
        <div className="card__wrapper col-span-12 md:col-span-3"><p className="text-xs text-black dark:text-white">Closed</p><h4>{statusCount.Closed}</h4></div>
      </div>

      <div className="card__wrapper">
        <div className="mb-3 flex items-center justify-between">
          <h5 className="card__heading-title">Issue Tickets</h5>
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>Create issue</button>
        </div>
        {isLineManagerView ? (
          <div className="mb-3 inline-flex rounded-lg border border-gray-200 p-1">
            <button
              type="button"
              onClick={() => setViewTab("mine")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${viewTab === "mine" ? "bg-primary text-white" : "text-black hover:bg-gray-100"}`}
            >
              Mine
            </button>
            <button
              type="button"
              onClick={() => setViewTab("team")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${viewTab === "team" ? "bg-primary text-white" : "text-black hover:bg-gray-100"}`}
            >
              Team
            </button>
          </div>
        ) : null}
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
            searchPlaceholder="Search by title, priority, status..."
            endAdornment={
              <select className="form-control" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
                <option>All</option>
                <option>Open</option>
                <option>In Progress</option>
                <option>Resolved</option>
                <option>Closed</option>
              </select>
            }
          />
        </div>
        <div className="table-responsive">
          <table className="table mb-[20px] hover multiple_tables w-full">
            <thead><tr><th>Title</th><th>Description</th><th>Asset</th>{showReportedByColumn ? <th>Reported By</th> : null}<th>Priority</th><th>Status</th><th>Attachment</th><th>Reported</th><th>Action</th></tr></thead>
            <tbody>
              {paginatedIssues.map((issue) => (
                <tr key={issue.id}>
                  <td>{cleanIssueTitle(issue.title)}</td>
                  <td className="max-w-[240px] truncate">{issue.description || "-"}</td>
                  <td>{cleanAssetName(issue.asset?.asset_name) || issue.asset?.asset_id || issue.asset?.asset_code || "-"}</td>
                  {showReportedByColumn ? <td>{getReporterName(issue)}</td> : null}
                  <td>{issue.priority}</td>
                  <td>
                    <span className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium ${getStatusBadgeClass(issue.status)}`}>
                      {issue.status}
                    </span>
                  </td>
                  <td>
                    {issue.image ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => void handleDownloadIssueImage(issue)}
                      >
                        Yes
                      </button>
                    ) : (
                      "No"
                    )}
                  </td>
                  <td>{new Date(issue.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="flex items-center justify-start gap-2">
                      <button
                        type="button"
                        className="table__icon edit"
                        title="View issue"
                        aria-label="View issue"
                        onClick={() => setSelected(issue)}
                      >
                        <i className="fa-regular fa-eye" />
                      </button>
                      {canDeleteIssue ? (
                        <button
                          type="button"
                          className="table__icon edit text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                          title="Delete issue"
                          aria-label="Delete issue"
                          onClick={() => {
                            setDeleteIssueId(issue.id);
                            setDeleteIssueDetail(
                              `Remove "${cleanIssueTitle(issue.title)}" from the issue list? Super Admins and Tenant Admins only.`,
                            );
                            setModalDeleteOpen(true);
                          }}
                        >
                          <i className="fa-regular fa-trash-can" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {!paginatedIssues.length && <tr><td colSpan={showReportedByColumn ? 9 : 8}>No issues found.</td></tr>}
            </tbody>
          </table>
        </div>
        <Box className="table-search-box mt-[30px]" sx={{ p: 2 }}>
          <Box>
            {`Showing ${filteredIssues.length ? (page - 1) * rowsPerPage + 1 : 0} to ${Math.min(page * rowsPerPage, filteredIssues.length)} of ${filteredIssues.length} entries`}
          </Box>
          <Pagination
            count={Math.max(1, Math.ceil(filteredIssues.length / rowsPerPage))}
            page={page}
            onChange={(_, val) => setPage(val)}
            variant="outlined"
            shape="rounded"
            className="manaz-pagination-button"
          />
        </Box>
      </div>

      <CreateIssueModal open={createOpen} onClose={() => setCreateOpen(false)} onSaved={fetchIssues} />
      <IssueDetailModal issue={selected} onClose={() => setSelected(null)} onSaved={fetchIssues} />
      {modalDeleteOpen ? (
        <DeleteModal
          open={modalDeleteOpen}
          setOpen={setModalDeleteOpen}
          handleDeleteFunc={confirmDeleteIssue}
          deleteId={deleteIssueId}
          detail={deleteIssueDetail}
        />
      ) : null}
    </div>
  );
};

export default IssuesMainArea;
