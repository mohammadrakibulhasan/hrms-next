'use client';
import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import BackToTop from '@/common/BackToTop/BackToTop';
import Preloader from '@/common/Preloader/Preloader';
import DashboardFooter from './footer/FooterOne';
import DashboardHeader from './header/DashboardHeader';
import DashBoardSidebar from './sidebar/DashBoardSidebar';
import useGlobalContext from '@/hooks/use-context';

interface WrapperProps {
  children: React.ReactNode;
}

const Wrapper: React.FC<WrapperProps> = ({ children }) => {
  const { theme } = useGlobalContext();
  const pathName = usePathname();
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadingTimeout = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(loadingTimeout);
  }, []);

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
          {isLoading ? (
            <Preloader />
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
