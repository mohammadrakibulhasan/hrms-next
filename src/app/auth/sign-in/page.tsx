"use client";
import Link from 'next/link';
import React, { useEffect } from 'react';
import SignInCoverForm from '@/form/auth/SignIn/cover-form';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

const SignInCoverPage = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace('/');
    }
  }, [user, isLoading, router]);

  if (isLoading || user) {
    return null;
  }

  return (
    <div className="authentication-wrapper cover-authentication">
      <div className="authentication-inner grid grid-cols-12 gap-5 ps-3 pe-3">
        <div className="flex col-span-12 md:col-span-12 lg:col-span-12 items-center justify-center">
          <div className="card__wrapper no-height w-full max-w-md">
            <div className="authentication-top text-center mb-[20px]">
              <h4 className="mb-[15px]">Welcome to HRM</h4>
              <p className="mb-[15px]">
                Please sign-in to your account and start the adventure
              </p>
            </div>
            <SignInCoverForm />
            <div className="divider mb-2.5 text-center" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignInCoverPage;
