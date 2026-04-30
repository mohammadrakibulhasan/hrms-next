"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { lockDocumentScroll } from "@/lib/bodyScrollLock";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/lib/accessControl";

type Issue = {
  id: number;
  title: string;
  /** Present after GET /issues/{id} — server-side edit permission (reporter / TL / manage). */
  can_update?: boolean;
  description?: string;
  asset_id?: number | null;
  asset?: { id: number; asset_name?: string; asset_id?: string | null; asset_code?: string | null } | null;
  reporter?: { id: number; name?: string | null; first_name?: string | null; last_name?: string | null } | null;
  status: string;
  priority: string;
  image?: string | null;
  status_note?: string | null;
  status_history?: {
    history?: Array<{
      from_status?: string | null;
      to_status: string;
      changed_by?: number | null;
      note?: string | null;
      changed_at?: string;
    }>;
  } | null;
  status_histories?: Array<{
    id: number;
    from_status?: string | null;
    to_status: string;
    note?: string | null;
    created_at: string;
    changer?: { id: number; name?: string | null; first_name?: string | null; last_name?: string | null } | null;
  }>;
};

type Props = {
  issue: Issue | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
};

type TimelineEntry = {
  id?: number;
  from_status?: string | null;
  to_status: string;
  note?: string | null;
  changed_by?: number | null;
  created_at?: string;
  changed_at?: string;
  changer?: { id: number; name?: string | null; first_name?: string | null; last_name?: string | null } | null;
};

type AssetOption = {
  id: number;
  asset_name?: string | null;
  asset_id?: string | null;
  asset_code?: string | null;
};

const cleanIssueTitle = (title?: string): string => (title || "").replace(/^\[[^\]]+\]\s*/, "").trim() || "-";
const cleanAssetName = (name?: string | null): string =>
  (name || "").replace(/\s*\(u\d+\s*seed\)\s*/i, " ").trim();

const IssueDetailModal = ({ issue, onClose, onSaved }: Props) => {
  const { checkPermission, checkRole } = usePermission();
  // Permission checks are sometimes out of sync with role checks depending on seed/state.
  // Treat admin-style roles as "manage capable" for UI purposes.
  const canManageIssues =
    checkPermission(PERMISSIONS.MANAGE_ISSUES) ||
    checkRole("Tenant Admin") ||
    checkRole("Super Admin") ||
    checkRole("Admin");
  const isLineManager = checkRole("Line Manager");
  const [status, setStatus] = useState(issue?.status ?? "Open");
  const [priority, setPriority] = useState(issue?.priority ?? "Medium");
  const [descriptionInput, setDescriptionInput] = useState(issue?.description ?? "");
  const [assetId, setAssetId] = useState<string>(issue?.asset?.id != null ? String(issue.asset.id) : "");
  const [assetOptions, setAssetOptions] = useState<AssetOption[]>([]);
  const [statusNote, setStatusNote] = useState("");
  const [issueDetails, setIssueDetails] = useState<Issue | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!issue) return;
    setStatus(issue.status);
    setPriority(issue.priority);
    setDescriptionInput(issue.description || "");
    setAssetId(issue.asset?.id != null ? String(issue.asset.id) : "");
    setStatusNote(issue.status_note ?? "");
  }, [issue]);

  useEffect(() => {
    if (!issue?.id) return;
    setIssueDetails(null);
    const loadDetails = async () => {
      try {
        setLoadingDetails(true);
        const res = await apiService.get(`/tenant/issues/${issue.id}`);
        setIssueDetails(res?.data ?? issue);
      } catch (error: any) {
        toast.error(error?.message || "Failed to load issue details");
      } finally {
        setLoadingDetails(false);
      }
    };
    void loadDetails();
  }, [issue]);

  useEffect(() => {
    if (!issue) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiService.get("/tenant/issues/asset-options");
        const list = Array.isArray(res?.data) ? (res.data as AssetOption[]) : [];
        if (!cancelled) setAssetOptions(list);
      } catch {
        if (!cancelled) setAssetOptions([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [issue]);

  useEffect(() => {
    if (!issueDetails) return;
    setStatusNote(issueDetails.status_note ?? "");
  }, [issueDetails]);

  useEffect(() => {
    if (!issue) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [issue, onClose]);

  useEffect(() => {
    if (!issue) return;
    return lockDocumentScroll();
  }, [issue]);

  if (!issue) return null;
  const current = issueDetails ?? issue;
  const timeline: TimelineEntry[] = (current.status_history?.history ?? current.status_histories ?? []) as TimelineEntry[];
  const isOpen = current.status === "Open";
  const isClosed = current.status === "Closed";
  const canEditStatusNote = canManageIssues;
  // Employees can save changes only while the issue is Open.
  const canEditIssue = !isLineManager && (canManageIssues || isOpen);
  const formDisabled = saving || !canEditIssue;
  const statusDisabled = formDisabled || !canManageIssues;

  const update = async () => {
    try {
      setSaving(true);
      const payload: Record<string, unknown> = {
        status,
        priority,
        description: descriptionInput,
        asset_id: assetId === "" ? null : Number(assetId),
      };
      if (canManageIssues) {
        payload.status_note = statusNote;
      }
      await apiService.put(`/tenant/issues/${issue.id}`, payload);
      toast.success("Issue updated");
      onClose();
      await onSaved();
    } catch (error: any) {
      toast.error(error?.message || "Failed to update issue");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-black !opacity-100 shadow-2xl">
        <div className="flex shrink-0 items-start justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h5 className="mb-1 text-lg font-semibold !text-black">{cleanIssueTitle(current.title)}</h5>
            <p className="text-xs !text-black">Ticket #{current.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 !text-black transition hover:bg-gray-100"
            aria-label="Close"
          >
            <i className="fa-regular fa-xmark text-base"></i>
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {!canEditIssue ? (
            <div
              className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm !text-black"
            >
              {isLineManager && !canManageIssues ? (
                <>
                  Line Manager can only view issue details. Only IT/Admin can update this ticket.
                </>
              ) : !isOpen ? (
                <>
                  This ticket is not <strong>Open</strong>. Employees can edit only while status is <strong>Open</strong>.
                </>
              ) : (
                <>
                  You can view this ticket. You are not allowed to update this ticket.
                </>
              )}
            </div>
          ) : null}
          <div className="grid grid-cols-12 gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
            <div className="col-span-12 md:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-wide !text-black">Reporter</p>
              <p className="text-sm !text-black">{current.reporter?.name || `${current.reporter?.first_name || ""} ${current.reporter?.last_name || ""}`.trim() || "-"}</p>
            </div>
            <div className="col-span-12 md:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-wide !text-black">Asset</p>
              <p className="text-sm !text-black">{cleanAssetName(current.asset?.asset_name) || current.asset?.asset_id || current.asset?.asset_code || "-"}</p>
            </div>
          </div>
          <div>
            <div className="form__input-title"><label className="!text-black" htmlFor="issue-asset">Asset</label></div>
            <div className="form__input">
              <select id="issue-asset" className="form-control !text-black" value={assetId} onChange={(e) => setAssetId(e.target.value)} disabled={formDisabled}>
                <option value="">None / not linked</option>
                {assetOptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {cleanAssetName(a.asset_name) || a.asset_id || a.asset_code || `Asset #${a.id}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <div className="form__input-title"><label className="!text-black" htmlFor="issue-description">Description</label></div>
            <div className="form__input">
              <textarea
                id="issue-description"
                className="form-control !text-black placeholder:!text-black placeholder:!opacity-100"
                rows={3}
                value={descriptionInput}
                onChange={(e) => setDescriptionInput(e.target.value)}
                disabled={formDisabled}
              />
            </div>
          </div>
          <div>
            <div className="form__input-title"><label className="!text-black" htmlFor="issue-status">Status</label></div>
            <div className="form__input">
              <select id="issue-status" className="form-control !text-black" value={status} onChange={(e) => setStatus(e.target.value)} disabled={statusDisabled}>
                <option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
              </select>
            </div>
            {!canManageIssues ? (
              <p className="mt-1 text-xs !text-black">Only IT/Admin can change status.</p>
            ) : null}
          </div>
          <div>
            <div className="form__input-title"><label className="!text-black" htmlFor="issue-priority">Priority</label></div>
            <div className="form__input">
              <select id="issue-priority" className="form-control !text-black" value={priority} onChange={(e) => setPriority(e.target.value)} disabled={formDisabled}>
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </div>
          </div>
          <div>
            <div className="form__input-title"><label className="!text-black" htmlFor="issue-status-note">Status note</label></div>
            <div className="form__input">
              <textarea
                id="issue-status-note"
                className="form-control !text-black placeholder:!text-black placeholder:!opacity-100"
                rows={2}
                placeholder="Optional note for this status change"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                disabled={!canEditStatusNote || formDisabled}
              />
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold !text-black">Status Timeline</p>
              {loadingDetails ? <span className="text-xs !text-black">Loading...</span> : null}
            </div>
            <div className="max-h-40 space-y-2 overflow-y-auto pr-1 sm:max-h-52">
              {timeline.map((item, idx) => (
                <div key={item.id ?? idx} className="rounded-md border border-gray-200 bg-white px-3 py-2">
                  <p className="text-xs font-medium !text-black">
                    {item.from_status || "Created"}{" -> "}{item.to_status}
                  </p>
                  <p className="text-[11px] !text-black">
                    by {item.changer?.name || `${item.changer?.first_name || ""} ${item.changer?.last_name || ""}`.trim() || (item.changed_by ? `User #${item.changed_by}` : "System")} on {new Date(item.created_at || item.changed_at || "").toLocaleString()}
                  </p>
                  {item.note ? <p className="mt-1 text-xs !text-black">{item.note}</p> : null}
                </div>
              ))}
              {!timeline.length ? <p className="text-xs !text-black">No status history yet.</p> : null}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 justify-end gap-2 border-t border-gray-100 bg-white px-5 py-3">
          <button className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          {canEditIssue ? (
            <button className="btn btn-primary" onClick={update} disabled={formDisabled}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default IssueDetailModal;
