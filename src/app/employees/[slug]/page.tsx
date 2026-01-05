import Wrapper from '@/components/layouts/DefaultWrapper';
import EmployeeProfileMainArea from '@/components/pagesUI/hrm/employee-profile/EmployeeProfileMainArea';
import MetaData from '@/hooks/useMetaData';
import React from 'react';

const EmplyeeProfileDetailsPage = ({ params }: { params: { slug: string } }) => {
  return (
    <>
      <MetaData pageTitle="Employee Profile">
        <Wrapper>
          <EmployeeProfileMainArea id={Number(params.slug)} />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default EmplyeeProfileDetailsPage;
