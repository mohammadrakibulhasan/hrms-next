import Wrapper from '@/components/layouts/DefaultWrapper';
import MyattendanceMainArea from '@/components/pagesUI/dashboard/employee-dashboard/AttendanceLeaves';
import MetaData from '@/hooks/useMetaData';
import React from 'react';

const MyattendancePage = () => {
  return (
    <>
      <MetaData pageTitle="Holidays">
        <Wrapper>
          <MyattendanceMainArea />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default MyattendancePage;
