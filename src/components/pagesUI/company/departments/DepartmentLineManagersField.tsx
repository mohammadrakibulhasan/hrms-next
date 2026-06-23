"use client";

import React, { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import { apiService } from "@/services/apiService";
import { extractApiList } from "@/lib/apiResponse";
import { toast } from "sonner";

type ManagerOption = { value: number; label: string };

type Props = {
  open?: boolean;
  /** When editing a department, limit choices to Line Managers in this department. */
  departmentId?: number | string;
  value: number[];
  onChange: (ids: number[]) => void;
  /** Pre-selected / fallback labels for chips */
  initialManagers?: { id: number; name: string; email?: string }[];
};

function userLabel(u: Record<string, unknown>): string {
  const first = String(u.first_name ?? "").trim();
  const last = String(u.last_name ?? "").trim();
  const full = `${first} ${last}`.trim();
  return full || String(u.name ?? "").trim() || `User #${u.id}`;
}

const DepartmentLineManagersField = ({
  open = true,
  departmentId,
  value,
  onChange,
  initialManagers,
}: Props) => {
  const [options, setOptions] = useState<ManagerOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!initialManagers?.length) return;
    setOptions((prev) => {
      const map = new Map(prev.map((o) => [o.value, o]));
      initialManagers.forEach((m) => {
        map.set(Number(m.id), {
          value: Number(m.id),
          label: m.name?.trim() || `User #${m.id}`,
        });
      });
      return Array.from(map.values());
    });
  }, [initialManagers]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    void (async () => {
      setLoading(true);
      try {
        const deptParam =
          departmentId != null && departmentId !== ""
            ? `&department_id=${encodeURIComponent(String(departmentId))}`
            : "";
        const res = await apiService.get(
          `/tenant/users?role=Line%20Manager&per_page=500${deptParam}`,
        );
        if (cancelled) return;

        const users = extractApiList<Record<string, unknown>>(res);
        const opts: ManagerOption[] = users
          .filter((u) => u?.status !== "inactive" && Number(u.id) !== 1)
          .map((u) => ({
            value: Number(u.id),
            label: userLabel(u),
          }))
          .filter((o) => Number.isFinite(o.value) && o.value > 0);

        setOptions((prev) => {
          const map = new Map<number, ManagerOption>();
          [...prev, ...opts].forEach((o) => map.set(o.value, o));
          return Array.from(map.values()).sort((a, b) =>
            a.label.localeCompare(b.label),
          );
        });
      } catch (e: unknown) {
        if (!cancelled) {
          const msg =
            e instanceof Error ? e.message : "Failed to load line managers";
          toast.error(msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, departmentId]);

  const selected = useMemo(
    () => options.filter((o) => value.includes(o.value)),
    [options, value],
  );

  return (
    <div className="col-span-12">
      <label className="mb-1 block text-sm font-medium text-body dark:text-body-dark">
        Departmental line manager(s)
      </label>
      <Select
        isMulti
        isSearchable
        isClearable
        isLoading={loading}
        closeMenuOnSelect={false}
        options={options}
        value={selected}
        onChange={(opts) => onChange((opts ?? []).map((o) => o.value))}
        placeholder={loading ? "Loading…" : "Select line managers…"}
        classNamePrefix="dept-lm"
        noOptionsMessage={() =>
          loading ? "Loading…" : "No users with Line Manager role found"
        }
        menuPortalTarget={typeof document !== "undefined" ? document.body : null}
        menuPosition="fixed"
        styles={{
          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        }}
      />
      <p className="mt-1 text-xs text-muted">
        {departmentId != null && departmentId !== ""
          ? "Line Managers belonging to this department only."
          : "Only users with the Line Manager role are listed (not all employees)."}
      </p>
    </div>
  );
};

export default DepartmentLineManagersField;
