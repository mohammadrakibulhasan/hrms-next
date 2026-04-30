"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";
import { PERMISSIONS } from "@/lib/accessControl";

type Policy = {
  id: number;
  title: string;
  policy_url: string;
  description?: string | null;
  is_active: boolean;
  created_at: string;
};

const getPolicyStatusClasses = (isActive: boolean) =>
  isActive
    ? "border border-green-500/30 bg-green-500/15 text-green-700 dark:text-green-300"
    : "border border-gray-500/30 bg-gray-500/15 text-gray-700 dark:text-gray-300";

const PoliciesMainArea = () => {
  const { checkPermission } = usePermission();
  const canManagePolicies = checkPermission(PERMISSIONS.MANAGE_POLICIES);

  const [rows, setRows] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Policy | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Policy | null>(null);
  const [form, setForm] = useState({ title: "", policy_url: "", description: "", is_active: true });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await apiService.get("/tenant/policies");
      setRows(Array.isArray(res?.data) ? res.data : []);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load policies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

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
    } catch (error: any) {
      toast.error(error?.message || "Failed to save policy");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (row: Policy) => {
    setEditing(row);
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

  const removePolicy = async (row: Policy) => {
    try {
      await apiService.delete(`/tenant/policies/${row.id}`);
      toast.success("Policy deleted");
      setDeleteTarget(null);
      await load();
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete policy");
    }
  };

  const sortedRows = useMemo(() => [...rows].sort((a, b) => (a.title > b.title ? 1 : -1)), [rows]);
  const canSubmit = form.title.trim().length > 0 && form.policy_url.trim().length > 0;

  return (
    <div className="app__slide-wrapper">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb flex items-center mb-0">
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

      <div className="card__wrapper mb-4">
        <h5 className="card__heading-title mb-3">Policies</h5>
        <p className="text-sm text-black dark:text-white !opacity-80 mb-0">
          Open policy links here. Users with manage policy permission can add or update policy links (for example Google Docs URLs).
        </p>
      </div>

      <div className="card__wrapper table-responsive">
        <table className="table mb-0 w-full">
          <thead>
            <tr>
              <th className="text-black dark:text-white !opacity-80">Title</th>
              <th className="text-black dark:text-white !opacity-80">Description</th>
              <th className="text-black dark:text-white !opacity-80">Status</th>
              <th className="text-black dark:text-white !opacity-80">Last Updated</th>
              <th className="text-black dark:text-white !opacity-80">Open</th>
              {canManagePolicies ? <th className="text-black dark:text-white !opacity-80">Manage</th> : null}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="text-black dark:text-white !opacity-80" colSpan={canManagePolicies ? 6 : 5}>Loading policies...</td>
              </tr>
            ) : null}
            {!loading && sortedRows.length === 0 ? (
              <tr>
                <td className="text-black dark:text-white !opacity-80" colSpan={canManagePolicies ? 6 : 5}>No policies available.</td>
              </tr>
            ) : null}
            {!loading &&
              sortedRows.map((row) => (
                <tr key={row.id}>
                  <td className="text-black dark:text-white !opacity-80">{row.title}</td>
                  <td className="text-black dark:text-white !opacity-80">{row.description || "-"}</td>
                  <td className="text-black dark:text-white !opacity-80">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold !opacity-100 ${getPolicyStatusClasses(
                        row.is_active
                      )}`}
                    >
                      {row.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="text-black dark:text-white !opacity-80">{new Date(row.created_at).toLocaleDateString()}</td>
                  <td className="text-black dark:text-white !opacity-80">
                    <a href={row.policy_url} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary">
                      Open Link
                    </a>
                  </td>
                  {canManagePolicies ? (
                    <td className="flex gap-2">
                      <button className="btn btn-sm btn-outline-primary" onClick={() => startEdit(row)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleteTarget(row)}>
                        Delete
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {canManagePolicies && modalOpen ? (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-3 sm:p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-4 py-3 sm:px-5">
              <h6 className="mb-0 text-base font-semibold !text-black !opacity-80">{editing ? "Edit Policy" : "Create Policy"}</h6>
            </div>
            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-12 md:col-span-6">
                  <label className="form-label !text-black !opacity-80">Title</label>
                  <input
                    className="form-control !text-black placeholder:!text-black placeholder:!opacity-80"
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Policy name"
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <label className="form-label !text-black !opacity-80">Status</label>
                  <select
                    className="form-control !text-black"
                    value={form.is_active ? "active" : "inactive"}
                    onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.value === "active" }))}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="col-span-12">
                  <label className="form-label !text-black !opacity-80">Policy URL</label>
                  <input
                    className="form-control !text-black placeholder:!text-black placeholder:!opacity-80"
                    value={form.policy_url}
                    onChange={(e) => setForm((prev) => ({ ...prev, policy_url: e.target.value }))}
                    placeholder="https://docs.google.com/..."
                  />
                </div>
                <div className="col-span-12">
                  <label className="form-label !text-black !opacity-80">Description (optional)</label>
                  <textarea
                    className="form-control !text-black placeholder:!text-black placeholder:!opacity-80"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
              <button type="button" className="btn btn-outline-secondary" onClick={resetForm} disabled={submitting}>
                Cancel
              </button>
              <button className="btn btn-primary" disabled={submitting || !canSubmit} onClick={() => void savePolicy()}>
                {submitting ? "Saving..." : editing ? "Update Policy" : "Create Policy"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {canManagePolicies && deleteTarget ? (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/55 p-3 sm:p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl">
            <div className="border-b px-4 py-3 sm:px-5">
              <h6 className="mb-0 text-base font-semibold !text-black !opacity-80">Delete Policy?</h6>
            </div>
            <div className="px-4 py-4 sm:px-5">
              <p className="mb-0 text-sm !text-black !opacity-80">
                Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
              <button type="button" className="btn btn-outline-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={() => void removePolicy(deleteTarget)}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default PoliciesMainArea;

