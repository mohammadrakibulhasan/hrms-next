"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { isWorkFromHomeCategoryName } from "@/lib/teamLeavesDashboard";
import { isHalfDayCategoryName } from "@/lib/leaveBalance";

export interface IUserLeaveCategoryLimitRow {
  leave_category_id: number;
  name: string;
  year: number;
  category_days_per_year: number;
  user_override_days_per_year: number | null;
  effective_days_per_year: number;
}

interface EmployeeLeaveLimitsSectionProps {
  employeeId: number;
  year: number;
}

function parseOverrideInput(raw: string): number | null {
  const t = raw.trim();
  if (t === "") return null;
  const n = parseInt(t, 10);
  if (Number.isNaN(n) || n < 0 || n > 365) return null;
  return n;
}

const EmployeeLeaveLimitsSection = ({ employeeId, year }: EmployeeLeaveLimitsSectionProps) => {
  const { checkRole } = useAuth();
  const isTenantAdmin = checkRole("Tenant Admin");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState<IUserLeaveCategoryLimitRow[]>([]);
  const [draft, setDraft] = useState<Record<number, string>>({});

  const visibleRows = useMemo(
    () =>
      rows.filter(
        (r) => !isWorkFromHomeCategoryName(r.name) && !isHalfDayCategoryName(r.name),
      ),
    [rows],
  );

  const load = useCallback(async () => {
    if (!employeeId || !isTenantAdmin) return;
    setLoading(true);
    try {
      const res = await apiService.get(`/tenant/users/${employeeId}/leave-category-limits?year=${year}`);
      const list: IUserLeaveCategoryLimitRow[] = res?.success ? res.data : [];
      setRows(Array.isArray(list) ? list : []);
      const nextDraft: Record<number, string> = {};
      for (const r of list) {
        nextDraft[r.leave_category_id] =
          r.user_override_days_per_year != null ? String(r.user_override_days_per_year) : "";
      }
      setDraft(nextDraft);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load leave limits");
    } finally {
      setLoading(false);
    }
  }, [employeeId, isTenantAdmin, year]);

  useEffect(() => {
    load();
  }, [load]);

  const effectivePreview = (row: IUserLeaveCategoryLimitRow): number => {
    const parsed = parseOverrideInput(draft[row.leave_category_id] ?? "");
    return parsed !== null ? parsed : row.category_days_per_year;
  };

  const handleSave = async () => {
    if (!employeeId) return;
    for (const r of visibleRows) {
      const raw = (draft[r.leave_category_id] ?? "").trim();
      if (raw !== "" && parseOverrideInput(raw) === null) {
        toast.error(`Invalid override for ${r.name} (enter 0–365 or leave blank for default).`);
        return;
      }
    }
    setSaving(true);
    try {
      const limits = visibleRows.map((r) => ({
        leave_category_id: r.leave_category_id,
        days_per_year: parseOverrideInput(draft[r.leave_category_id] ?? ""),
      }));

      const res = await apiService.put(`/tenant/users/${employeeId}/leave-category-limits`, {
        year,
        limits,
      });
      if (res?.success) {
        toast.success(res.message || "Leave limits saved");
        await load();
      } else {
        toast.error(res?.message || "Save failed");
      }
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (!isTenantAdmin) {
    return null;
  }

  return (
    <div className="col-span-12 min-w-0">
      <div className="card__wrapper h-full min-w-0 overflow-hidden">
        <div className="employee__profile-single-box relative min-w-0">
          <div className="card__title-wrap flex flex-wrap items-start justify-between gap-3 mb-[15px]">
            <div>
              <h5 className="card__heading-title break-words pr-2">Leave limits (per category)</h5>
              <p className="text-sm text-body dark:text-body-dark mt-1 max-w-3xl">
                Tenant Admin only. Override the company default days per year for this employee. Leave blank to use the
                leave category default. Half-day leave draws from the casual leave pool only—overrides for that pool are
                edited on &quot;Casual Leave&quot;, not on Half Day (hidden here). Currently editing year {year}.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm shrink-0"
              disabled={saving || loading}
              onClick={() => void handleSave()}
            >
              {saving ? "Saving…" : "Save limits"}
            </button>
          </div>

          {loading ? (
            <p className="text-body dark:text-body-dark py-4">Loading…</p>
          ) : visibleRows.length === 0 ? (
            <p className="text-body dark:text-body-dark py-4">No active leave categories.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-white/10 text-left">
                    <th className="py-2 pr-4 font-semibold text-gray-900 dark:text-gray-100">Category</th>
                    <th className="py-2 pr-4 font-semibold text-gray-900 dark:text-gray-100">Company default</th>
                    <th className="py-2 pr-4 font-semibold text-gray-900 dark:text-gray-100">Override (days/year)</th>
                    <th className="py-2 font-semibold text-gray-900 dark:text-gray-100">Effective</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => (
                    <tr key={row.leave_category_id} className="border-b border-gray-100 dark:border-white/5">
                      <td className="py-2.5 pr-4 text-gray-900 dark:text-gray-100">{row.name}</td>
                      <td className="py-2.5 pr-4 text-body dark:text-body-dark">{row.category_days_per_year}</td>
                      <td className="py-2.5 pr-4">
                        <input
                          type="number"
                          min={0}
                          max={365}
                          className="w-[120px] rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-gray-900 dark:border-white/15 dark:bg-white/5 dark:text-gray-100"
                          placeholder="Default"
                          value={draft[row.leave_category_id] ?? ""}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, [row.leave_category_id]: e.target.value }))
                          }
                          aria-label={`Override days for ${row.name}`}
                        />
                      </td>
                      <td className="py-2.5 font-medium text-gray-900 dark:text-gray-100">
                        {effectivePreview(row)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeLeaveLimitsSection;
