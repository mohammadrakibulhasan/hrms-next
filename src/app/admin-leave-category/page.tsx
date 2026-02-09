import Wrapper from '@/components/layouts/DefaultWrapper';
import AdminLeaveCategoryMainArea from '@/components/pagesUI/hrm/admin-leave-category/AdminLeaveCategoryMainArea';
import MetaData from '@/hooks/useMetaData';
import React from 'react';

const AdminLeaveCategoryPage = () => {
  return (
    <>
      <MetaData pageTitle="Leave Categories">
        <Wrapper>
          <AdminLeaveCategoryMainArea />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default AdminLeaveCategoryPage;
