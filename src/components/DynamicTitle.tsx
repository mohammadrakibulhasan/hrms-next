"use client";
import { useEffect } from 'react';
import usePageTitle from '@/hooks/usePageTitle';

interface DynamicTitleProps {
  children: React.ReactNode;
}

const DynamicTitle: React.FC<DynamicTitleProps> = ({ children }) => {
  const title = usePageTitle();

  useEffect(() => {
    document.title = title;
  }, [title]);

  return <>{children}</>;
};

export default DynamicTitle;
