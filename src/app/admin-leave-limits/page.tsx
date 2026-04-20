"use client";

import React from "react";
import Wrapper from "@/components/layouts/DefaultWrapper";
import MetaData from "@/hooks/useMetaData";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import LeaveLimitsAdminMainArea from "@/components/pagesUI/hrm/leave-limits-admin/LeaveLimitsAdminMainArea";

export default function AdminLeaveLimitsPage() {
  return (
    <ProtectedRoute>
      <MetaData>
        <Wrapper>
          <LeaveLimitsAdminMainArea />
        </Wrapper>
      </MetaData>
    </ProtectedRoute>
  );
}
