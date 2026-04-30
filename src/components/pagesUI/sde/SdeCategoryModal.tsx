"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";

type CategoryForm = {
  name: string;
  limit_amount: string;
  is_active: boolean;
};

type CategoryRecord = {
  id: number;
  name: string;
  limit_amount?: string | null;
  is_active: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
  editCategory?: CategoryRecord | null;
};

const initialForm: CategoryForm = {
  name: "",
  limit_amount: "",
  is_active: true,
};

const SdeCategoryModal = ({ open, onClose, onSaved, editCategory }: Props) => {
  const [form, setForm] = useState<CategoryForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editCategory) {
      setForm({
        name: editCategory.name || "",
        limit_amount: editCategory.limit_amount ? String(editCategory.limit_amount) : "",
        is_active: Boolean(editCategory.is_active),
      });
      return;
    }
    setForm(initialForm);
  }, [open, editCategory]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        name: form.name,
        limit_amount: form.limit_amount || null,
        is_active: form.is_active,
      };
      if (editCategory?.id) {
        await apiService.put(`/tenant/sde/categories/${editCategory.id}`, payload);
        toast.success("Category updated");
      } else {
        await apiService.post("/tenant/sde/categories", payload);
        toast.success("Category created");
      }
      onClose();
      await onSaved();
    } catch (error: any) {
      toast.error(error?.message || "Failed to save category");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-gray-200 bg-white text-black shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h5 className="mb-1 text-lg font-semibold !text-black">{editCategory ? "Edit SDE Category" : "Create SDE Category"}</h5>
            <p className="text-xs !text-black">Maintain category name, limits and active state.</p>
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
        <form className="grid grid-cols-12 gap-4 px-5 py-5 text-black !opacity-100" onSubmit={submit}>
          <div className="col-span-12">
            <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="sde-cat-name">Category name <span>*</span></label></div>
            <div className="form__input">
              <input id="sde-cat-name" className="form-control !text-black placeholder:!text-black/70 !opacity-100" placeholder="Enter category name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
          </div>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="sde-cat-limit">Limit amount</label></div>
            <div className="form__input">
              <input id="sde-cat-limit" className="form-control !text-black placeholder:!text-black/70 !opacity-100" type="number" step="0.01" placeholder="Optional max amount" value={form.limit_amount} onChange={(e) => setForm({ ...form, limit_amount: e.target.value })} />
            </div>
          </div>
          <div className="col-span-12 md:col-span-6">
            <div className="form__input-title"><label className="!text-black !opacity-100" htmlFor="sde-cat-active">Status</label></div>
            <div className="form__input">
              <select id="sde-cat-active" className="form-control !text-black !opacity-100" value={form.is_active ? "1" : "0"} onChange={(e) => setForm({ ...form, is_active: e.target.value === "1" })}>
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </div>
          </div>
          <div className="col-span-12 flex justify-end gap-2 border-t border-gray-100 pt-3">
            <button className="btn btn-outline-secondary" type="button" onClick={onClose} disabled={submitting}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save Category"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SdeCategoryModal;
