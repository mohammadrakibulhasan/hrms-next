import Wrapper from "@/components/layouts/DefaultWrapper";
import IssuesMainArea from "@/components/pagesUI/issues/IssuesMainArea";
import MetaData from "@/hooks/useMetaData";

const IssueDetailPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <IssuesMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default IssueDetailPage;
