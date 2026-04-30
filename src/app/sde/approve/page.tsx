import Wrapper from "@/components/layouts/DefaultWrapper";
import ApproveExpensesMainArea from "@/components/pagesUI/sde/ApproveExpensesMainArea";
import MetaData from "@/hooks/useMetaData";

const SdeApprovePage = () => {
  return (
    <MetaData>
      <Wrapper>
        <ApproveExpensesMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default SdeApprovePage;
