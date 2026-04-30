"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

type AssetPayload = {
  asset_name: string;
  asset_type: string;
  other_asset_type: string;
  asset_code: string;
  location: string;
  assigned_to: string;
  status: string;
};

type AssetRecord = AssetPayload & { id: number };

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
  editAsset?: AssetRecord | null;
};

const initialForm: AssetPayload = {
  asset_name: "",
  asset_type: "Other",
  other_asset_type: "",
  asset_code: "",
  location: "",
  assigned_to: "",
  status: "Active",
};

const AssetFormModal = ({ open, onClose, onSaved, editAsset }: Props) => {
  const [form, setForm] = useState<AssetPayload>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [userOptions, setUserOptions] = useState<Array<{ id: number; name: string }>>([]);

  useEffect(() => {
    if (!open) return;
    if (editAsset) {
      setForm({
        asset_name: editAsset.asset_name || "",
        asset_type: editAsset.asset_type || "Other",
        other_asset_type: editAsset.other_asset_type || "",
        asset_code: editAsset.asset_code || "",
        location: editAsset.location || "",
        assigned_to: editAsset.assigned_to || "",
        status: editAsset.status || "Active",
      });
      return;
    }
    setForm(initialForm);
  }, [open, editAsset]);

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
    const loadUsers = async () => {
      try {
        const res = await apiService.get("/tenant/users");
        const rows = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
            ? res.data
            : [];
        setUserOptions(
          rows.map((u: any) => ({
            id: Number(u.id),
            name: u.full_name || u.name || `${u.first_name || ""} ${u.last_name || ""}`.trim() || `User #${u.id}`,
          }))
        );
      } catch {
        setUserOptions([]);
      }
    };
    void loadUsers();
  }, [open]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        ...form,
        assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      };
      if (editAsset?.id) {
        await apiService.put(`/tenant/assets/${editAsset.id}`, payload);
        toast.success("Asset updated");
      } else {
        await apiService.post("/tenant/assets", payload);
        toast.success("Asset created");
      }
      onClose();
      await onSaved();
    } catch (error: any) {
      toast.error(error?.message || "Failed to save asset");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-gray-200 bg-white text-black shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h5 className="mb-1 text-lg font-semibold !text-black">{editAsset ? "Edit Asset" : "Create Asset"}</h5>
            <p className="text-xs !text-black">Use consistent format for asset registry records.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-black transition hover:bg-gray-100"
            aria-label="Close"
          >
            <i className="fa-regular fa-xmark text-base"></i>
          </button>
        </div>
        <form className="grid grid-cols-12 gap-x-4 gap-y-4 px-5 py-5" onSubmit={submit}>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black opacity-100" htmlFor="asset-name">Asset name <span>*</span></label></div>
            <div className="form__input">
              <input
                id="asset-name"
                className="form-control !text-black placeholder:!text-black/70 !opacity-100"
                placeholder="Enter asset name"
                value={form.asset_name}
                onChange={(e) => setForm({ ...form, asset_name: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="col-span-12 md:col-span-3">
            <div className="form__input-title"><label className="!text-black opacity-100" htmlFor="asset-type">Type</label></div>
            <div className="form__input">
              <select
                id="asset-type"
                className="form-control !text-black !opacity-100"
                value={form.asset_type}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    asset_type: e.target.value,
                    other_asset_type: e.target.value === "Other" ? prev.other_asset_type : "",
                  }))
                }
              >
                <option>IT</option><option>Office</option><option>Other</option>
              </select>
            </div>
          </div>
          {form.asset_type === "Other" ? (
            <div className="col-span-12 md:col-span-3">
              <div className="form__input-title"><label className="!text-black opacity-100" htmlFor="other-asset-type">Other type <span>*</span></label></div>
              <div className="form__input">
                <input
                  id="other-asset-type"
                  className="form-control !text-black placeholder:!text-black/70 !opacity-100"
                  placeholder="Enter other asset type"
                  value={form.other_asset_type}
                  onChange={(e) => setForm({ ...form, other_asset_type: e.target.value })}
                  required
                />
              </div>
            </div>
          ) : null}
          <div className="col-span-12 md:col-span-3">
            <div className="form__input-title"><label className="!text-black opacity-100" htmlFor="asset-code">Asset code</label></div>
            <div className="form__input">
              <input
                id="asset-code"
                className="form-control !text-black placeholder:!text-black/70 !opacity-100"
                placeholder="Optional code"
                value={form.asset_code}
                onChange={(e) => setForm({ ...form, asset_code: e.target.value })}
              />
            </div>
          </div>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black opacity-100" htmlFor="asset-location">Location</label></div>
            <div className="form__input">
              <input
                id="asset-location"
                className="form-control !text-black placeholder:!text-black/70 !opacity-100"
                placeholder="Enter asset location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black opacity-100" htmlFor="asset-assigned-to">Assign to</label></div>
            <div className="form__input">
              <select
                id="asset-assigned-to"
                className="form-control !text-black !opacity-100"
                value={form.assigned_to}
                onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
              >
                <option value="">Unassigned</option>
                {userOptions.map((user) => (
                  <option key={user.id} value={String(user.id)}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black opacity-100" htmlFor="asset-status">Status</label></div>
            <div className="form__input">
              <select
                id="asset-status"
                className="form-control !text-black !opacity-100"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option>Active</option><option>Under Maintenance</option><option>Broken</option>
              </select>
            </div>
          </div>
          <div className="col-span-12 flex justify-end gap-2 border-t border-gray-100 pt-3">
            <button className="btn btn-outline-secondary" type="button" onClick={onClose} disabled={submitting}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save Asset"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssetFormModal;
