"use client";

import React from "react";
import { useParams } from "next/navigation";
import Wrapper from "@/components/layouts/DefaultWrapper";
import EmployeeProfileMainArea from "@/components/pagesUI/hrm/employee-profile/EmployeeProfileMainArea";
import MetaData from "@/hooks/useMetaData";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function EmployeeProfilePage() {
  const params = useParams();
  const raw = params?.id;
  const idStr = Array.isArray(raw) ? raw[0] : raw;
  const id = Number(idStr);

  if (!Number.isFinite(id) || id <= 0) {
    return (
      <ProtectedRoute>
        <MetaData>
          <Wrapper>
            <div className="app__slide-wrapper p-8 text-center text-body dark:text-body-dark">
              Invalid employee profile link.
            </div>
          </Wrapper>
        </MetaData>
      </ProtectedRoute>
    );
  }

  // console.log("Employee Profile Page id", id);

  return (
    <ProtectedRoute>
      <MetaData>
        <Wrapper>
          <EmployeeProfileMainArea id={id} />
        </Wrapper>
      </MetaData>
    </ProtectedRoute>
  );
}
