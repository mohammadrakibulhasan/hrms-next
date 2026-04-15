import Wrapper from '@/components/layouts/DefaultWrapper';
import AttendanceMainArea from '@/components/pagesUI/hrm/attendance/AttendanceMainArea';
import MetaData from '@/hooks/useMetaData';
import React, { Suspense } from 'react';

const AdminattendancePage = () => {
  return (
    <>
      <MetaData>
        <Wrapper>
          <Suspense fallback={<div className="p-8 text-center text-body">Loading…</div>}>
            <AttendanceMainArea />
          </Suspense>
        </Wrapper>
      </MetaData>
    </>
  );
};

export default AdminattendancePage;
