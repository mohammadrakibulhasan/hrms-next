"use client";
import { usePathname } from "next/navigation";
import { getPageLabel } from "@/lib/pageLabels";

/** Browser tab titles aligned with sidebar navigation (see sidebar-data.ts). */
export function getPageTitle(pathname: string | null): string {
  return getPageLabel(pathname);
}

const usePageTitle = () => {
  const pathname = usePathname();
  return getPageTitle(pathname);
};

export default usePageTitle;
