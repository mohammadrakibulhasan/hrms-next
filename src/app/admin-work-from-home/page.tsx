"use client";

import Wrapper from "@/components/layouts/DefaultWrapper";
import MetaData from "@/hooks/useMetaData";
import dynamic from "next/dynamic";

const WorkFromHomeMainArea = dynamic(
  () => import("@/components/pagesUI/hrm/work-from-home/WorkFromHomeMainArea"),
  {
    loading: () => (
      <div className="p-8 text-center text-body">Loading work from home…</div>
    ),
    ssr: false,
  },
);

const AdminWorkFromHomePage = () => {
  return (
    <MetaData>
      <Wrapper>
        <WorkFromHomeMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default AdminWorkFromHomePage;
