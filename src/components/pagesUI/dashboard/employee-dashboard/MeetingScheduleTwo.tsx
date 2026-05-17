"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { usePermission } from "@/hooks/usePermission";

type MeetingItem = {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  start_time?: string | null;
};

const MeetingScheduleTwo = () => {
  const { checkPermission } = usePermission();
  const canView = checkPermission("view own meetings");
  const [items, setItems] = useState<MeetingItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!canView) return;
    setLoading(true);
    apiService
      .get("/user/meetings?status=approved&upcoming=1")
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setItems(res.data.slice(0, 8));
        }
      })
      .finally(() => setLoading(false));
  }, [canView]);

  if (!canView) return null;

  const formatDate = (start: string, end: string) => {
    const s = new Date(start).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    if (end && end !== start) {
      const e = new Date(end).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return `${s} – ${e}`;
    }
    return s;
  };

  const formatTime = (t?: string | null) => {
    if (!t) return "—";
    const [h, m] = t.split(":");
    const d = new Date();
    d.setHours(Number(h), Number(m));
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  return (
    <div className="card__wrapper no-height">
      <div className="card__title-wrap mb-[20px] flex items-center justify-between">
        <h5 className="card__heading-title">Meeting Schedule</h5>
        <Link href="/my-meetings" className="text-sm text-sky-600 hover:underline">
          View all
        </Link>
      </div>
      <div className="common-scrollbar h-[177px] overflow-y-auto">
        <div className="table__wrapper meeting-table table-responsive">
          <table className="table mb-[20px] w-full">
            <thead>
              <tr className="table__title">
                <th>Meeting Title</th>
                <th>Meeting Date</th>
                <th>Meeting Time</th>
              </tr>
            </thead>
            <tbody className="table__body">
              {loading ? (
                <tr>
                  <td colSpan={3} className="py-4 text-center text-sm text-slate-500">
                    Loading…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-4 text-center text-sm text-slate-500">
                    No upcoming approved meetings.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id}>
                    <td>{row.title}</td>
                    <td>{formatDate(row.start_date, row.end_date)}</td>
                    <td>{formatTime(row.start_time)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MeetingScheduleTwo;
