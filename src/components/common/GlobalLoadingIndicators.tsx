"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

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
 * Top bar on in-app route changes.
 * `useSearchParams` is wrapped in Suspense per Next.js App Router requirements.
 */
export default function GlobalLoadingIndicators() {
  return (
    <Suspense fallback={null}>
      <GlobalRouteProgressBarInner />
    </Suspense>
  );
}
