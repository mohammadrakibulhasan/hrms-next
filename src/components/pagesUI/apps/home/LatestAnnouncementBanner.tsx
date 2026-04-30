"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiService } from "@/services/apiService";
import { stripHtmlToPlain } from "@/lib/linkifyAnnouncement";
import { truncateWords } from "@/lib/truncateWords";
import type { IAnnouncement } from "@/interface/table.interface";

const LatestAnnouncementBanner = () => {
  const [rows, setRows] = useState<IAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const response = await apiService.get("/user/announcements");
        const data = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];
        if (mounted) setRows(data);
      } catch (error) {
        if (mounted) setRows([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const featuredRows = useMemo(
    () => rows.filter((item) => Boolean(item?.is_featured)),
    [rows]
  );
  const topThree = useMemo(() => featuredRows.slice(0, 3), [featuredRows]);

  if (!loading && topThree.length === 0) {
    return null;
  }

  return (
    <div className="col-span-12 min-w-0">
      <div className="card__wrapper overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/[0.14] via-card/95 to-card/90 p-4 shadow-lg dark:border-primary/30 dark:from-primary-dark/20 dark:via-card-dark/95 dark:to-card-dark/95 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="m-0 text-base font-semibold text-title dark:text-title-dark sm:text-lg">
            Featured Announcements
          </h2>
          <span className="rounded-full border border-primary/30 bg-primary/20 px-2.5 py-1 text-xs font-semibold text-primary dark:border-primary-dark/40 dark:bg-primary-dark/25 dark:text-primary-dark">
            Top {Math.min(3, featuredRows.length)}
          </span>
        </div>

        {loading ? (
          <p className="mb-0 text-sm text-muted">Loading latest announcement...</p>
        ) : !topThree.length ? (
          <p className="mb-0 text-sm text-muted">No active announcement right now.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
              {topThree.map((item, idx) => (
                <article
                  key={item.id ?? idx}
                  className="rounded-xl border border-borderLightest/70 bg-card/80 p-4 dark:border-white/10 dark:bg-card-dark/70"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      Featured #{idx + 1}
                    </span>
                  </div>
                  <h3 className="mb-2 text-sm font-semibold leading-snug text-heading dark:text-white sm:text-[15px]">
                    {stripHtmlToPlain(item.title || "Announcement")}
                  </h3>
                  <p className="mb-0 text-sm leading-relaxed text-body dark:text-body-dark">
                    {truncateWords(stripHtmlToPlain(item.content || ""), 38)}
                  </p>
                </article>
              ))}
            </div>
            <div className="mt-4 flex justify-end border-t border-borderLightest/70 pt-3 dark:border-white/10">
              <Link href="/announcement" className="btn btn-sm btn-outline-primary">
                View all
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LatestAnnouncementBanner;

