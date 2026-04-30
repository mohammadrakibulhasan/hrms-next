import Wrapper from "@/components/layouts/DefaultWrapper";
import MyExpensesMainArea from "@/components/pagesUI/sde/MyExpensesMainArea";
import MetaData from "@/hooks/useMetaData";

const SdeAllExpensesPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <MyExpensesMainArea />
      </Wrapper>
    </MetaData>
  );
};

export default SdeAllExpensesPage;
