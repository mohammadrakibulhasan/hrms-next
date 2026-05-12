"use client";

import React, { useEffect, useMemo, useState } from "react";
import Select, { type SingleValue, type StylesConfig } from "react-select";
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

const ASSET_TYPE_OPTIONS = [
  { value: "IT", label: "IT" },
  { value: "Office", label: "Office" },
  { value: "Other", label: "Other" },
];

const STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Under Maintenance", label: "Under Maintenance" },
  { value: "Broken", label: "Broken" },
];

const modalSelectStyles: StylesConfig<{ value: string; label: string }, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 42,
    borderColor: state.isFocused ? "#86b7fe" : "#dee2e6",
    boxShadow: state.isFocused ? "0 0 0 0.25rem rgba(13, 110, 253, 0.25)" : "none",
    "&:hover": { borderColor: state.isFocused ? "#86b7fe" : "#dee2e6" },
  }),
  singleValue: (base) => ({ ...base, color: "#000" }),
  input: (base) => ({ ...base, color: "#000" }),
  placeholder: (base) => ({ ...base, color: "rgba(0,0,0,0.55)" }),
  menu: (base) => ({ ...base, zIndex: 1100 }),
  menuPortal: (base) => ({ ...base, zIndex: 1100 }),
  option: (base, state) => ({
    ...base,
    color: state.isSelected ? "#fff" : "#000",
    backgroundColor: state.isSelected ? "#0d6efd" : state.isFocused ? "#e9ecef" : "white",
  }),
};

const AssetFormModal = ({ open, onClose, onSaved, editAsset }: Props) => {
  const [form, setForm] = useState<AssetPayload>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [userOptions, setUserOptions] = useState<Array<{ id: number; name: string }>>([]);

  const assignOptions = useMemo(
    () => [
      { value: "", label: "Unassigned" },
      ...userOptions.map((u) => ({ value: String(u.id), label: u.name })),
    ],
    [userOptions]
  );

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
              <Select
                inputId="asset-type"
                instanceId="asset-type"
                classNamePrefix="asset-rs"
                isSearchable={false}
                menuPlacement="auto"
                menuPosition="fixed"
                menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                styles={modalSelectStyles}
                options={ASSET_TYPE_OPTIONS}
                value={ASSET_TYPE_OPTIONS.find((o) => o.value === form.asset_type) ?? ASSET_TYPE_OPTIONS[2]}
                onChange={(opt: SingleValue<(typeof ASSET_TYPE_OPTIONS)[number]>) => {
                  if (!opt) return;
                  setForm((prev) => ({
                    ...prev,
                    asset_type: opt.value,
                    other_asset_type: opt.value === "Other" ? prev.other_asset_type : "",
                  }));
                }}
              />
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
              <Select
                inputId="asset-assigned-to"
                instanceId="asset-assigned-to"
                classNamePrefix="asset-rs"
                isSearchable
                menuPlacement="top"
                menuPosition="fixed"
                menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                styles={modalSelectStyles}
                options={assignOptions}
                value={assignOptions.find((o) => o.value === form.assigned_to) ?? assignOptions[0]}
                onChange={(opt: SingleValue<(typeof assignOptions)[number]>) => {
                  if (!opt) return;
                  setForm({ ...form, assigned_to: opt.value });
                }}
              />
            </div>
          </div>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black opacity-100" htmlFor="asset-status">Status</label></div>
            <div className="form__input">
              <Select
                inputId="asset-status"
                instanceId="asset-status"
                classNamePrefix="asset-rs"
                isSearchable={false}
                menuPlacement="top"
                menuPosition="fixed"
                menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                styles={modalSelectStyles}
                options={STATUS_OPTIONS}
                value={STATUS_OPTIONS.find((o) => o.value === form.status) ?? STATUS_OPTIONS[0]}
                onChange={(opt: SingleValue<(typeof STATUS_OPTIONS)[number]>) => {
                  if (!opt) return;
                  setForm({ ...form, status: opt.value });
                }}
              />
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
