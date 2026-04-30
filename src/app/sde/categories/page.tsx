import Wrapper from "@/components/layouts/DefaultWrapper";
import SdeCategoriesMainArea from "@/components/pagesUI/sde/SdeCategoriesMainArea";
import MetaData from "@/hooks/useMetaData";

const SdeCategoriesPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <SdeCategoriesMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default SdeCategoriesPage;
