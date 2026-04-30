import Wrapper from "@/components/layouts/DefaultWrapper";
import PaymentsMainArea from "@/components/pagesUI/sde/PaymentsMainArea";
import MetaData from "@/hooks/useMetaData";

const SdePaymentsPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <PaymentsMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default SdePaymentsPage;
