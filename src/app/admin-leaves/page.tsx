import Wrapper from '@/components/layouts/DefaultWrapper';
import AdminLeavesMainArea from '@/components/pagesUI/hrm/admin-leaves/AdminLeavesMainArea';
import MetaData from '@/hooks/useMetaData';
import React, { Suspense } from 'react';

const AdminLeavesPage = () => {
  return (
    <>
      <MetaData pageTitle="Admin Leaves">
        <Wrapper>
          <Suspense fallback={<div className="p-8 text-center text-body">Loading…</div>}>
            <AdminLeavesMainArea />
          </Suspense>
        </Wrapper>
      </MetaData>
    </>
  );
};

export default AdminLeavesPage;
