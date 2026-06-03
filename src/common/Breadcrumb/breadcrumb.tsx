"use client";

import React from "react";
import PageBreadcrumb, { type PageBreadcrumbProps } from "./PageBreadcrumb";

type TBreadcrumb = {
  breadTitle?: string;
  subTitle?: string;
  options?: PageBreadcrumbProps["options"];
};

const Breadcrumb = ({ breadTitle, subTitle = "Home", options }: TBreadcrumb) => {
  return (
    <div className="breadcrumb__area min-w-0">
      <PageBreadcrumb title={breadTitle} subTitle={subTitle} options={options} />
    </div>
  );
};

export default Breadcrumb;
