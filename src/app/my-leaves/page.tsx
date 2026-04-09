import Wrapper from '@/components/layouts/DefaultWrapper';
import LeavesEmployeeMainArea from '@/components/pagesUI/hrm/leaves-employee/LeavesEmployeeMainArea';
import MetaData from '@/hooks/useMetaData';
import React, { Suspense } from 'react';

const MyLeavePage = () => {
  return (
    <>
      <MetaData>
        <Wrapper>
          <Suspense fallback={<div className="p-8 text-center text-body">Loading…</div>}>
            <LeavesEmployeeMainArea />
          </Suspense>
        </Wrapper>
      </MetaData>
    </>
  );
};

export default MyLeavePage;
