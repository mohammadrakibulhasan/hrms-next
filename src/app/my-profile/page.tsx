"use client";
import Wrapper from '@/components/layouts/DefaultWrapper';
import EmployeeProfileMainArea from '@/components/pagesUI/hrm/employee-profile/EmployeeProfileMainArea';
import MetaData from '@/hooks/useMetaData';
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';

const MyProfileDetailsPage = () => {
  const { user, isLoading } = useAuth();

  if (isLoading && !user) {
    return (
      <Wrapper>
        <div className="text-center p-20">
          <i className="fa-solid fa-spinner fa-spin text-3xl mb-4"></i>
          <p>Authenticating...</p>
        </div>
      </Wrapper>
    );
  }

  if (!isLoading && !user) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/auth/sign-in";
    return null;
  }


  return (
    <>
      <MetaData pageTitle="Employee Profile">
        <Wrapper>
          <EmployeeProfileMainArea id={user!.id} />
        </Wrapper>
      </MetaData>
    </>
  );
};

export default MyProfileDetailsPage;
