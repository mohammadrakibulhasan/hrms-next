"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

function GlobalAuthBlockingOverlay() {
  const { isLoading, isAuthActionPending, isLoggingOut } = useAuth();

  const show = isLoading || isAuthActionPending || isLoggingOut;
  if (!show) return null;

  const message = isLoggingOut
    ? "Signing out…"
    : isAuthActionPending
      ? "Signing in…"
      : "Loading workspace…";

  return (
    <div
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-slate-900/45 backdrop-blur-[3px] dark:bg-black/55"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={message}
    >
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-2xl border border-borderLightest bg-card px-10 py-9 shadow-2xl dark:border-borderLightest-dark dark:bg-card-dark">
        <div
          className="h-11 w-11 shrink-0 animate-spin rounded-full border-[3px] border-primary/30 border-t-primary"
          aria-hidden
        />
        <p className="text-center text-base font-medium text-title dark:text-title-dark">{message}</p>
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">Please wait</p>
      </div>
    </div>
  );
}

function GlobalRouteProgressBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const prevKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const q = searchParams?.toString();
    const key = q ? `${pathname}?${q}` : pathname;

    if (prevKeyRef.current === null) {
      prevKeyRef.current = key;
      return;
    }

    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key;
      setVisible(true);
      const t = window.setTimeout(() => setVisible(false), 700);
      return () => window.clearTimeout(t);
    }
  }, [pathname, searchParams]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed left-0 right-0 top-0 z-[10050] h-[3px] overflow-hidden bg-primary/15 dark:bg-primary/25"
      aria-hidden
    >
      <div className="hrms-nav-progress-inner h-full w-full bg-primary shadow-[0_0_12px_rgba(99,102,241,0.55)] dark:shadow-[0_0_12px_rgba(165,180,252,0.45)]" />
    </div>
  );
}

/**
 * Full-screen feedback for session restore, login, logout; top bar on in-app route changes.
 * `useSearchParams` is wrapped in Suspense per Next.js App Router requirements.
 */
export default function GlobalLoadingIndicators() {
  return (
    <>
      <GlobalAuthBlockingOverlay />
      <Suspense fallback={null}>
        <GlobalRouteProgressBarInner />
      </Suspense>
    </>
  );
}
