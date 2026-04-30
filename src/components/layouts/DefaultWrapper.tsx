'use client';
import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import BackToTop from '@/common/BackToTop/BackToTop';
import Preloader from '@/common/Preloader/Preloader';
import DashboardFooter from './footer/FooterOne';
import DashboardHeader from './header/DashboardHeader';
import DashBoardSidebar from './sidebar/DashBoardSidebar';
import useGlobalContext from '@/hooks/use-context';
import { useAuth } from '@/contexts/AuthContext';
import { getRequirementForPath, hasAccess } from '@/lib/accessControl';

interface WrapperProps {
  children: React.ReactNode;
}

const Wrapper: React.FC<WrapperProps> = ({ children }) => {
  const { theme } = useGlobalContext();
  const pathName = usePathname();
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadingTimeout = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(loadingTimeout);
  }, []);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      router.replace('/auth/sign-in');
    }
  }, [user, isAuthLoading, router]);

  const requirement = getRequirementForPath(pathName);
  const canAccessCurrentPage = hasAccess(user, requirement);

  useEffect(() => {
    if (isAuthLoading || !user) return;
    if (pathName !== "/" || canAccessCurrentPage) return;

    const roleNames = new Set(
      [ ...(user.roles?.map((r) => (r.name || "").toLowerCase()) ?? []), (user.role || "").toLowerCase() ].filter(Boolean)
    );

    if (roleNames.has("finance") || roleNames.has("finance head")) {
      router.replace("/sde/all-expenses");
      return;
    }

    if (roleNames.has("admin")) {
      router.replace("/issues");
      return;
    }
  }, [user, isAuthLoading, pathName, canAccessCurrentPage, router]);

  const renderHeader = () => {
    switch (pathName) {
      default:
        return <DashboardHeader />;
    }
  };

  const renderFooter = () => {
    switch (pathName) {
      default:
        return <DashboardFooter />;
    }
  };

  return (
    <>
      <div
        className={`page__full-wrapper ${theme === 'dark' ? 'dark' : 'light'}`}
      >
        <DashBoardSidebar />
        <div className="page__body-wrapper">
          {isLoading || isAuthLoading ? (
            <Preloader />
          ) : !user ? (
            <Preloader />
          ) : !canAccessCurrentPage ? (
            <div className="mx-auto my-12 w-full max-w-3xl rounded-xl border border-borderLightest bg-card p-6 text-center dark:border-white/10 dark:bg-card-dark">
              <h2 className="text-xl font-semibold text-title dark:text-title-dark">Access denied</h2>
              <p className="mt-2 text-sm text-muted">
                You do not have permission to view this page.
              </p>
            </div>
          ) : (
            <>
              <BackToTop />
              {renderHeader()}
              <div className="page__body-main flex min-h-0 min-w-0 flex-1 flex-col">
                {children}
              </div>
              {renderFooter()}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Wrapper;
