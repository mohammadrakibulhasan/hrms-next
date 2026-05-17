'use client';

import React, { createContext, useCallback, useState, useEffect } from 'react';
import { AppContextType } from '@/interface/common.interface';

export const AppContext = createContext<AppContextType | undefined>(undefined);
const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [scrollDirection, setScrollDirection] = useState('up');
  const [sideMenuOpen, setSideMenuOpen] = useState<boolean>(false);
  const [isCollapse, setIsCollapse] = useState<boolean>(false);

  const [theme, setTheme] = useState(() => {
    // Check for saved theme in localStorage
    const savedTheme = localStorage.getItem('theme');

    // Use saved theme if available, otherwise check browser preference, else default to 'light'
    if (savedTheme) {
      return savedTheme;
    }

    // Browser's preferred color scheme
    const prefersDarkMode = window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches;
    return prefersDarkMode ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;

    // Ensure only the current theme's class is applied
    root.classList.toggle('light', theme === 'light');
    root.classList.toggle('dark', theme === 'dark');

    // Save the theme in localStorage
    localStorage.setItem('theme', theme);
    
    // Force light mode by overriding dark mode
    if (theme === 'dark') {
      root.classList.remove('dark');
      root.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    // setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
    // Original toggleTheme functionality (commented out to force light mode)
    // setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
    
    // Force light mode - override any theme changes
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    localStorage.setItem('theme', 'light');
  };

  //sidebar open
  const sidebarHandle = () => {
    setIsCollapse(!isCollapse);
  };

  const closeMobileSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1199px)').matches) {
      setIsCollapse(false);
    }
  }, []);

  //dark and white

  // Update localStorage whenever `dark` changes

  const contextValue: AppContextType = {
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
  };

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
};

export default AppProvider;
