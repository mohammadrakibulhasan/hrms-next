"use client";
import { usePathname } from 'next/navigation';

const usePageTitle = () => {
  const pathname = usePathname();

  const getTitle = (path: string): string => {
    if (path === '/') return 'HRM Dashboard';
    if (path.includes('/auth/sign-in')) return 'Sign In - HRM';
    if (path.includes('/auth/sign-up')) return 'Sign Up - HRM';
    if (path.includes('/auth/forgot-password')) return 'Forgot Password - HRM';
    if (path.includes('/auth/reset-password')) return 'Reset Password - HRM';
    if (path.includes('/hrm/')) return 'HRM Management';
    if (path.includes('/employee')) return 'Employee Management';
    if (path.includes('/dashboard')) return 'Dashboard';
    return 'HRM System';
  };

  return getTitle(pathname);
};

export default usePageTitle;
