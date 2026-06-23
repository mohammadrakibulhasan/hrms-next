"use client";

import Wrapper from '@/components/layouts/DefaultWrapper';
import MetaData from '@/hooks/useMetaData';
import dynamic from 'next/dynamic';
import React, { Suspense } from 'react';

const AttendanceMainArea = dynamic(
  () => import('@/components/pagesUI/hrm/attendance/AttendanceMainArea'),
  {
    loading: () => (
      <div className="p-8 text-center text-body">Loading attendance…</div>
    ),
    ssr: false,
  },
);

const AdminattendancePage = () => {
  return (
    <MetaData>
      <Wrapper>
        <Suspense fallback={<div className="p-8 text-center text-body">Loading…</div>}>
          <AttendanceMainArea />
        </Suspense>
      </Wrapper>
    </MetaData>
  );
};

export default AdminattendancePage;
