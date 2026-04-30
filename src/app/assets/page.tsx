import Wrapper from "@/components/layouts/DefaultWrapper";
import AssetsMainArea from "@/components/pagesUI/assets/AssetsMainArea";
import MetaData from "@/hooks/useMetaData";

const AssetsPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <AssetsMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default AssetsPage;
