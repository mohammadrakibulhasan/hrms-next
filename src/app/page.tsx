//@refresh
import MetaData from '@/hooks/useMetaData';
import Wrapper from '@/components/layouts/DefaultWrapper';
import HomeMainArea from '@/components/pagesUI/apps/home/HomeMainArea';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

const Home = () => {
  return (
    <ProtectedRoute>
      <MetaData pageTitle="HRM Dashboard">
        <Wrapper>
          <HomeMainArea />
        </Wrapper>
      </MetaData>
    </ProtectedRoute>
  );
};

export default Home;
