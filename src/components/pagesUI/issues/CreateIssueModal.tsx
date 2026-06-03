"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";
import { lockDocumentScroll } from "@/lib/bodyScrollLock";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
};

type AssetOption = {
  id: number;
  asset_name: string;
  asset_id?: string | null;
  asset_code?: string | null;
};

function reporterDisplayName(user: ReturnType<typeof useAuth>["user"]): string {
  if (!user) return "—";
  const fn = user.first_name?.trim();
  const ln = user.last_name?.trim();
  if (fn || ln) return [fn, ln].filter(Boolean).join(" ");
  if (typeof user.name === "string" && user.name.trim()) return user.name.trim();
  return "—";
}

const CreateIssueModal = ({ open, onClose, onSaved }: Props) => {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [assetId, setAssetId] = useState<string>("");
  const [assetOptions, setAssetOptions] = useState<AssetOption[]>([]);
  const [assetsLoading, setAssetsLoading] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const reporterLabel = useMemo(() => reporterDisplayName(user), [user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        setAssetsLoading(true);
        const res = await apiService.get("/tenant/issues/asset-options");
        const raw = res?.data;
        const list = Array.isArray(raw) ? raw : [];
        if (!cancelled) setAssetOptions(list);
      } catch {
        if (!cancelled) setAssetOptions([]);
      } finally {
        if (!cancelled) setAssetsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    return lockDocumentScroll();
  }, [open]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (image && image.size > 512 * 1024) {
      toast.error("Image must be 512KB or smaller.");
      return;
    }
    try {
      setSubmitting(true);
      const payload: {
        title: string;
        description: string;
        priority: string;
        asset_id?: number;
      } = { title, description, priority };
      if (assetId !== "") {
        payload.asset_id = Number(assetId);
      }
      const created = await apiService.post("/tenant/issues", payload);
      const issueId = created?.data?.id;
      if (image && issueId) {
        const fd = new FormData();
        fd.append("image", image);
        await apiService.post(`/tenant/issues/${issueId}/image`, fd);
      }
      toast.success("Issue created");
      onClose();
      await onSaved();
      setTitle("");
      setDescription("");
      setPriority("Medium");
      setAssetId("");
      setImage(null);
    } catch (error: any) {
      toast.error(error?.message || "Failed to create issue");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto overflow-hidden rounded-xl border border-gray-200 bg-white text-black !opacity-100 shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h5 className="mb-1 text-lg font-semibold !text-black">Create issue</h5>
            <p className="text-xs !text-black">Provide clear details so Admin/IT can resolve faster.</p>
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
        <form onSubmit={submit} className="space-y-4 px-5 py-5 text-black !opacity-100">
          <div>
            <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="issue-title">Title <span>*</span></label></div>
            <div className="form__input">
              <input id="issue-title" className="form-control !text-black placeholder:!text-black placeholder:!opacity-100 !opacity-100" placeholder="Short issue summary" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
          </div>
          <div>
            <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="issue-description">Description <span>*</span></label></div>
            <div className="form__input">
              <textarea id="issue-description" className="form-control !text-black placeholder:!text-black placeholder:!opacity-100 !opacity-100" rows={4} placeholder="Explain what happened and where." value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-6">
              <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="issue-asset">Related asset <span className="!text-black font-normal">(optional)</span></label></div>
              <div className="form__input">
                <select
                  id="issue-asset"
                  className="form-control !text-black !opacity-100"
                  value={assetId}
                  onChange={(e) => setAssetId(e.target.value)}
                  disabled={assetsLoading}
                >
                  <option value="">{assetsLoading ? "Loading assets…" : "None / not linked"}</option>
                  {assetOptions.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.asset_name}
                      {(a.asset_id || a.asset_code) ? ` (${a.asset_id || a.asset_code})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-span-12 md:col-span-3">
              <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="issue-priority">Priority</label></div>
              <div className="form__input">
                <select id="issue-priority" className="form-control !text-black !opacity-100" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
              </div>
            </div>
            <div className="col-span-12 md:col-span-3">
              <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="issue-status">Status</label></div>
              <div className="form__input">
                <input
                  id="issue-status"
                  readOnly
                  className="form-control cursor-not-allowed bg-gray-50 !text-black !opacity-100"
                  value="Open"
                  aria-describedby="issue-status-help"
                />
              </div>
            </div>
          </div>

          <div>
            <div className="form__input-title"><label className="!text-black !opacity-100">Reported by</label></div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm !text-black">
              {reporterLabel}
              {user?.employee_id ? <span className="!text-black"> · Employee ID {user.employee_id}</span> : null}
            </div>
            <p className="mt-1 text-[11px] !text-black">Set automatically to the signed-in user.</p>
          </div>

          <div>
            <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="issue-image">Attachment</label></div>
            <div className="form__input space-y-2">
              <label
                htmlFor="issue-image"
                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-300 bg-gradient-to-br from-white to-gray-50 px-4 py-3.5 shadow-sm transition hover:-translate-y-[1px] hover:border-primary/60 hover:shadow-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                  <i className="fa-regular fa-cloud-arrow-up text-base"></i>
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-sm font-semibold !text-black">
                    {image ? image.name : "Upload image attachment"}
                  </span>
                  <span className="block text-xs !text-black">
                    PNG/JPG up to 512KB
                  </span>
                </span>
                <span className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary transition group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                  Browse
                </span>
              </label>
              <input
                id="issue-image"
                className="hidden"
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />
              {image && (
                <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-3 py-2.5">
                  <p className="min-w-0 flex-1 break-all text-xs !text-black">
                    Selected: {image.name} ({Math.max(1, Math.round(image.size / 1024))} KB)
                  </p>
                  <button
                    type="button"
                    onClick={() => setImage(null)}
                    className="ml-3 rounded-md border border-danger/30 bg-danger/10 px-2 py-1 text-xs font-semibold text-danger transition hover:bg-danger hover:text-white"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-3">
            <button className="btn btn-outline-secondary" type="button" onClick={onClose} disabled={submitting}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit Issue"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateIssueModal;
