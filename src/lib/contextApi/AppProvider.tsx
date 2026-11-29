'use client';

import React, { createContext, useCallback, useMemo, useState, useEffect } from 'react';
import { AppContextType } from '@/interface/common.interface';

export const AppContext = createContext<AppContextType | undefined>(undefined);

const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [scrollDirection, setScrollDirection] = useState('up');
  const [sideMenuOpen, setSideMenuOpen] = useState<boolean>(false);
  const [isCollapse, setIsCollapse] = useState<boolean>(false);
  const [theme, setTheme] = useState('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.classList.toggle('light', theme === 'light');
    root.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);

    if (theme === 'dark') {
      root.classList.remove('dark');
      root.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  }, [theme, mounted]);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    localStorage.setItem('theme', 'light');
  }, []);

  const sidebarHandle = useCallback(() => {
    setIsCollapse((prev) => !prev);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1199px)').matches) {
      setIsCollapse(false);
    }
  }, []);

  const contextValue = useMemo<AppContextType>(() => ({
    scrollDirection,
    setScrollDirection,
    sideMenuOpen,
    setSideMenuOpen,
    sidebarHandle,
    closeMobileSidebar,
    isCollapse,
    setIsCollapse,
    theme,
    setTheme,
    toggleTheme,
  }), [scrollDirection, sideMenuOpen, sidebarHandle, closeMobileSidebar, isCollapse, theme, toggleTheme]);

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
};

export default AppProvider;
