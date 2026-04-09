//@refresh
"use client";
import React from "react";

/** Layout wrapper; document title is set by DynamicTitle + usePageTitle (single source of truth). */
interface WrapperProps {
  children: React.ReactNode;
}

const MetaData: React.FC<WrapperProps> = ({ children }) => {
  return <>{children}</>;
};

export default MetaData;
