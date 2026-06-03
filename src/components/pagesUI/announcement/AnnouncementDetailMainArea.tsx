"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { apiService } from "@/services/apiService";
import { stripHtmlToPlain } from "@/lib/linkifyAnnouncement";
import { AnnouncementContentBody } from "@/components/common/AnnouncementContentBody";
import type { IAnnouncement } from "@/interface/table.interface";

type Props = { announcementId: string };

function unwrapAnnouncement(res: unknown): IAnnouncement | null {
  if (!res || typeof res !== "object") return null;
  const r = res as { data?: unknown };
  const inner = r.data;
  if (inner && typeof inner === "object" && !Array.isArray(inner)) {
    return inner as IAnnouncement;
  }
  return null;
}

const AnnouncementDetailMainArea = ({ announcementId }: Props) => {
  const [row, setRow] = useState<IAnnouncement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.get(`/user/announcements/${announcementId}`);
        const item = unwrapAnnouncement(response);
        if (mounted) setRow(item);
      } catch (e: unknown) {
        const msg =
          e && typeof e === "object" && "message" in e && typeof (e as Error).message === "string"
            ? (e as Error).message
            : "Could not load this announcement.";
        if (mounted) {
          setRow(null);
          setError(msg);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [announcementId]);

  const titlePlain = stripHtmlToPlain(row?.title || "Announcement");

  return (
    <div className="app__slide-wrapper min-w-0 w-full">
      <div className="breadcrumb__wrapper mb-[25px]">
        <nav>
          <ol className="breadcrumb mb-0 flex items-center">
            <li className="breadcrumb-item">
              <Link href="/">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link href="/announcement">Announcements</Link>
            </li>
            <li className="breadcrumb-item active min-w-0 truncate" aria-current="page">
              {loading ? "…" : titlePlain}
            </li>
          </ol>
        </nav>
      </div>

      <div className="card__wrapper rounded-2xl border border-borderLightest/70 bg-card p-5 shadow-sm dark:border-white/10 dark:bg-card-dark sm:p-6">
        {loading ? (
          <p className="mb-0 text-sm text-muted">Loading…</p>
        ) : error ? (
          <p className="mb-0 text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : !row ? (
          <p className="mb-0 text-sm text-muted">Announcement not found.</p>
        ) : (
          <>
            <h1 className="mb-4 text-xl font-semibold capitalize leading-snug text-heading dark:text-white sm:text-2xl">
              {titlePlain}
            </h1>
            <AnnouncementContentBody content={row.content || ""} />
          </>
        )}
      </div>
    </div>
  );
};

export default AnnouncementDetailMainArea;
