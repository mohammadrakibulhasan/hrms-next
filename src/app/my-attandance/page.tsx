import Wrapper from '@/components/layouts/DefaultWrapper';
import MyAttandanceMainArea from '@/components/pagesUI/dashboard/employee-dashboard/AttendanceLeaves';
import MetaData from '@/hooks/useMetaData';
import React from 'react';

const MyAttandancePage = () => {
  return (
    <>
      <MetaData pageTitle="Holidays">
        <Wrapper>
          <MyAttandanceMainArea />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default MyAttandancePage;
