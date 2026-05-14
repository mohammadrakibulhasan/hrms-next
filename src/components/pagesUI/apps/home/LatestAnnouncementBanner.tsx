"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { apiService } from "@/services/apiService";
import { AnnouncementContentBody } from "@/components/common/AnnouncementContentBody";
import { stripHtmlToPlain } from "@/lib/linkifyAnnouncement";
import { truncateWords } from "@/lib/truncateWords";
import type { IAnnouncement } from "@/interface/table.interface";

const LatestAnnouncementBanner = () => {
  const [rows, setRows] = useState<IAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailRow, setDetailRow] = useState<IAnnouncement | null>(null);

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
        <div className="mb-3 flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <h2 className="m-0 w-full min-w-0 text-nowrap text-base font-semibold tracking-tight text-title dark:text-title-dark sm:w-auto sm:flex-1 sm:truncate sm:text-lg">
            Featured Announcements
          </h2>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-primary/30 bg-primary/20 px-3 py-1 text-xs font-semibold tabular-nums text-primary dark:border-primary-dark/40 dark:bg-primary-dark/25 dark:text-primary-dark">
            Top {Math.min(3, featuredRows.length)}
          </span>
        </div>

        {loading ? (
          <p className="mb-0 text-sm text-muted">Loading latest announcement...</p>
        ) : !topThree.length ? (
          <p className="mb-0 text-sm text-muted">No active announcement right now.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3 lg:items-stretch">
              {topThree.map((item, idx) => {
                const titlePlain = stripHtmlToPlain(item.title || "Announcement");
                const inner = (
                  <>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        Featured #{idx + 1}
                      </span>
                    </div>
                    <h3 className="mb-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-heading dark:text-white sm:text-[15px]">
                      {titlePlain}
                    </h3>
                    <p className="mb-0 line-clamp-4 text-sm leading-relaxed text-body dark:text-body-dark">
                      {truncateWords(stripHtmlToPlain(item.content || ""), 38)}
                    </p>
                  </>
                );
                const interactiveCardClass =
                  "flex h-full min-h-[10.5rem] w-full flex-col rounded-xl border border-borderLightest/70 bg-card/80 p-4 text-left font-inherit transition-colors hover:border-primary/40 hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-white/10 dark:bg-card-dark/70 dark:hover:border-primary-dark/40 dark:hover:bg-card-dark";

                return (
                  <button
                    key={item.id ?? idx}
                    type="button"
                    className={interactiveCardClass}
                    onClick={() => setDetailRow(item)}
                    aria-label={`View announcement: ${titlePlain}`}
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex justify-end border-t border-borderLightest/70 pt-3 dark:border-white/10">
              <Link href="/announcement" className="btn btn-sm btn-outline-primary">
                View all
              </Link>
            </div>

            <Dialog
              open={!!detailRow}
              onClose={() => setDetailRow(null)}
              fullWidth
              maxWidth="md"
              scroll="paper"
              aria-labelledby="featured-announcement-detail-title"
            >
              <DialogTitle
                id="featured-announcement-detail-title"
                className="break-words pr-10 capitalize"
              >
                {detailRow?.title ? stripHtmlToPlain(detailRow.title) : "Announcement"}
              </DialogTitle>
              <DialogContent dividers className="min-w-0">
                {detailRow?.content ? (
                  <AnnouncementContentBody content={detailRow.content} />
                ) : (
                  <Box className="text-body dark:text-body-dark" sx={{ typography: "body1" }}>
                    —
                  </Box>
                )}
              </DialogContent>
              <DialogActions className="px-4 pb-3">
                <Button variant="contained" onClick={() => setDetailRow(null)} color="primary">
                  Close
                </Button>
              </DialogActions>
            </Dialog>
          </>
        )}
      </div>
    </div>
  );
};

export default LatestAnnouncementBanner;

