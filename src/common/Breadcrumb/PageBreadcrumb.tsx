"use client";

import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";
import { getPageLabel, type PageLabelOptions } from "@/lib/pageLabels";

export type PageBreadcrumbProps = {
  title?: string;
  subTitle?: string;
  wrapperClassName?: string;
  options?: PageLabelOptions;
  actions?: React.ReactNode;
  olClassName?: string;
};

export function PageBreadcrumb({
  title,
  subTitle = "Home",
  wrapperClassName = "mb-[25px]",
  options,
  actions,
  olClassName = "breadcrumb mb-0 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1",
}: PageBreadcrumbProps) {
  const pathname = usePathname();
  const label = title ?? getPageLabel(pathname, options);

  return (
    <div className={`breadcrumb__wrapper min-w-0 ${wrapperClassName}`}>
      <nav className="min-w-0">
        <ol className={olClassName}>
          <li className="breadcrumb-item">
            <Link href="/">{subTitle}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {label}
          </li>
        </ol>
      </nav>
      {actions}
    </div>
  );
}

export default PageBreadcrumb;
