import Wrapper from "@/components/layouts/DefaultWrapper";
import ReviewExpensesMainArea from "@/components/pagesUI/sde/ReviewExpensesMainArea";
import MetaData from "@/hooks/useMetaData";

const SdeReviewPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <ReviewExpensesMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default SdeReviewPage;
