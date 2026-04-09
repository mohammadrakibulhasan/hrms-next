import Wrapper from "@/components/layouts/DefaultWrapper";
import WorkFromHomeMainArea from "@/components/pagesUI/hrm/work-from-home/WorkFromHomeMainArea";
import MetaData from "@/hooks/useMetaData";
import React from "react";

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
