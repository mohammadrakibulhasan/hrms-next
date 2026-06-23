"use client";

import Wrapper from '@/components/layouts/DefaultWrapper';
import MetaData from '@/hooks/useMetaData';
import dynamic from 'next/dynamic';
import React, { Suspense } from 'react';

const AdminLeavesMainArea = dynamic(
  () => import('@/components/pagesUI/hrm/admin-leaves/AdminLeavesMainArea'),
  {
    loading: () => (
      <div className="p-8 text-center text-body">Loading leaves…</div>
    ),
    ssr: false,
  },
);

const AdminLeavesPage = () => {
  return (
    <MetaData>
      <Wrapper>
        <Suspense fallback={<div className="p-8 text-center text-body">Loading…</div>}>
          <AdminLeavesMainArea />
        </Suspense>
      </Wrapper>
    </MetaData>
  );
};

export default AdminLeavesPage;
