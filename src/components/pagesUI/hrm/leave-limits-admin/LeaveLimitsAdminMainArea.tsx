"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import EmployeeLeaveLimitsSection from "@/components/pagesUI/hrm/employee-profile/EmployeeLeaveLimitsSection";
import { todayYmdDhaka } from "@/lib/utils/calendarDate";

function displayName(u: Record<string, unknown>): string {
  const fn = String(u.first_name ?? "").trim();
  const ln = String(u.last_name ?? "").trim();
  const joined = `${fn} ${ln}`.trim();
  if (joined) return joined;
  const n = String(u.name ?? "").trim();
  if (n) return n;
  return String(u.email ?? `User #${u.id}`);
}

const LeaveLimitsAdminMainArea = () => {
  const { checkRole } = useAuth();
  const isTenantAdmin = checkRole("Tenant Admin");

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const appliedYearDefault = useRef(false);

  useEffect(() => {
    if (!isTenantAdmin || appliedYearDefault.current) return;
    appliedYearDefault.current = true;
    setSelectedYear(Number(todayYmdDhaka().slice(0, 4)));
  }, [isTenantAdmin]);

  const loadUsers = useCallback(async () => {
    if (!isTenantAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await apiService.get("/tenant/users");
      const list = res?.data ?? (Array.isArray(res) ? res : []);
      const arr = Array.isArray(list) ? list : [];
      const active = arr.filter((u: any) => String(u?.status ?? "").toLowerCase() === "active");
      active.sort((a: any, b: any) =>
        displayName(a).localeCompare(displayName(b), undefined, { sensitivity: "base" }),
      );
      setUsers(active);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [isTenantAdmin]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const options = useMemo(
    () =>
      users.map((u) => ({
        id: Number(u.id),
        label: displayName(u),
        email: u.email as string | undefined,
      })),
    [users],
  );

  if (!isTenantAdmin) {
    return (
      <div className="app__slide-wrapper">
        <div className="mx-auto max-w-lg rounded-xl border border-amber-200/80 bg-amber-50/90 p-8 text-center text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
          <h2 className="text-lg font-semibold mb-2">Access restricted</h2>
          <p className="text-sm opacity-90">
            Per-user leave limits can only be managed by a Tenant Administrator.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app__slide-wrapper">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb flex items-center mb-0">
            <li className="breadcrumb-item">
              <Link href="/">Home</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Per-user leave limits
            </li>
          </ol>
        </nav>
      </div>

      <div className="grid grid-cols-12 gap-x-6 maxXs:gap-x-0">
        <div className="col-span-12">
          <div className="card__wrapper mb-6">
            <h5 className="card__heading-title mb-2">Per-user leave limits</h5>
            <p className="text-sm text-body dark:text-body-dark max-w-3xl mb-4">
              Choose an employee, then set optional annual day overrides per leave category. Blank override uses the
              company default from Leave categories. Open their{" "}
              <Link href="/employees" className="text-primary underline">
                Employees
              </Link>{" "}
              profile for full HR details.
            </p>

            {loading ? (
              <p className="text-body dark:text-body-dark">Loading employees…</p>
            ) : options.length === 0 ? (
              <p className="text-body dark:text-body-dark">No active employees found.</p>
            ) : (
              <div className="flex flex-wrap items-end gap-4">
                <div className="min-w-[240px] flex-1">
                  <label className="block text-sm font-medium mb-1 text-gray-900 dark:text-gray-100" htmlFor="leave-limit-user">
                    Employee
                  </label>
                  <select
                    id="leave-limit-user"
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-900 [color-scheme:light] dark:border-gray-300 dark:bg-white dark:text-gray-900"
                    value={selectedId ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setSelectedId(v === "" ? null : Number(v));
                    }}
                  >
                    <option className="bg-white text-gray-900" value="">
                      — Select employee —
                    </option>
                    {options.map((o) => (
                      <option key={o.id} className="bg-white text-gray-900" value={o.id}>
                        {o.label}
                        {o.email ? ` (${o.email})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-[140px] shrink-0">
                  <label className="block text-sm font-medium mb-1 text-gray-900 dark:text-gray-100" htmlFor="leave-limit-year">
                    Year
                  </label>
                  <input
                    id="leave-limit-year"
                    type="number"
                    min={1970}
                    max={2100}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-900 [color-scheme:light] dark:border-gray-300 dark:bg-white dark:text-gray-900"
                    value={selectedYear}
                    onChange={(e) => {
                      const y = Number(e.target.value);
                      setSelectedYear(Number.isFinite(y) && y >= 1970 && y <= 2100 ? y : 2026);
                    }}
                  />
                </div>
                {selectedId ? (
                  <Link
                    href={`/employee-profile/${selectedId}`}
                    className="btn btn-outline btn-sm shrink-0 mb-0.5"
                  >
                    Full profile
                  </Link>
                ) : null}
              </div>
            )}
          </div>

          {selectedId ? <EmployeeLeaveLimitsSection employeeId={selectedId} year={selectedYear} /> : null}
        </div>
      </div>
    </div>
  );
};

export default LeaveLimitsAdminMainArea;
