import Link from "next/link";
import React from "react";

interface TBreadcrumb {
  breadTitle: string;
  subTitle: string;
}

const Breadcrumb = ({ breadTitle, subTitle }: TBreadcrumb) => {
  return (
    <>
      <div className="breadcrumb__area min-w-0">
        <div className="breadcrumb__wrapper mb-[25px] min-w-0">
          <nav className="min-w-0">
            <ol className="breadcrumb mb-0 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <li className="breadcrumb-item">
                <Link href="/">{subTitle}</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                {breadTitle}
              </li>
            </ol>
          </nav>
        </div>
      </div>
    </>
  );
};

export default Breadcrumb;
