"use client";
import Wrapper from '@/components/layouts/DefaultWrapper';
import EmployeeProfileMainArea from '@/components/pagesUI/hrm/employee-profile/EmployeeProfileMainArea';
import MetaData from '@/hooks/useMetaData';
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';

const MyProfileDetailsPage = () => {
  const { user, isLoading } = useAuth();

  if (!isLoading && !user) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/auth/sign-in";
    return null;
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <MetaData>
        <Wrapper>
          <EmployeeProfileMainArea id={user.id} />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default MyProfileDetailsPage;
