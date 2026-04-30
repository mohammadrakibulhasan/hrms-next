import Wrapper from "@/components/layouts/DefaultWrapper";
import IssuesMainArea from "@/components/pagesUI/issues/IssuesMainArea";
import MetaData from "@/hooks/useMetaData";

const IssuesPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <IssuesMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default IssuesPage;
