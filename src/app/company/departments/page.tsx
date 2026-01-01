import Wrapper from '@/components/layouts/DefaultWrapper';
import DepartmentsMainArea from '@/components/pagesUI/company/departments/DepartmentsMainArea';
import MetaData from '@/hooks/useMetaData';
import React from 'react';

const DepartmentsPage = () => {
  return (
    <>
      <MetaData pageTitle="Departments">
        <Wrapper>
          <DepartmentsMainArea />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default DepartmentsPage;
