import Wrapper from "@/components/layouts/DefaultWrapper";
import PoliciesMainArea from "@/components/pagesUI/company/policies/PoliciesMainArea";
import MetaData from "@/hooks/useMetaData";
import React from "react";

const PoliciesPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <PoliciesMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default PoliciesPage;

