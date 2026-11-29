"use client";
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { authService, LoginResponse, UserInfo } from '@/services/authService';
import { toast } from 'sonner';
import { hasPermission, hasRole } from '@/lib/accessControl';
import {
  clearAuthSession,
  getAuthToken,
  setAuthToken,
  syncAuthCookieFromStorage,
} from '@/lib/authSession';

type User = UserInfo;

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  isAuthActionPending: boolean;
  isLoggingOut: boolean;
  refreshUserInfo: () => Promise<void>;
  checkPermission: (permissionName: string) => boolean;
  checkRole: (roleName: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthActionPending, setIsAuthActionPending] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const fetchUserInfo = async () => {
    try {
      const userInfo = await authService.getUserInfo();
      const userData = (userInfo as { user?: UserInfo }).user || userInfo;
      setUser(userData as User);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error: unknown) {
      const err = error as { response?: { status?: number } };
      if (err.response?.status === 401) {
        clearAuthSession();
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      syncAuthCookieFromStorage();
      const storedUser = localStorage.getItem('user');
      const storedToken = getAuthToken();

      if (storedUser && storedToken) {
        try {
          const userData = JSON.parse(storedUser) as User;
          // Render immediately with cached user; revalidate in background.
          setUser(userData);
          setIsLoading(false);
          void fetchUserInfo();
        } catch {
          clearAuthSession();
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    void initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsAuthActionPending(true);
    try {
      const response: LoginResponse = await authService.login({ email, password });
      setAuthToken(response.token);
      await fetchUserInfo();
      toast.success('Login successful!');
      return true;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Login failed';
      toast.error(message);
      return false;
    } finally {
      setIsAuthActionPending(false);
    }
  };

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      await authService.logout();
    } catch {
      /* proceed with local logout */
    } finally {
      setUser(null);
      clearAuthSession();
      toast.success('Logged out successfully');
      window.location.href = '/auth/sign-in';
    }
  };

  const refreshUserInfo = async () => {
    await fetchUserInfo();
  };

  const checkPermission = useCallback(
    (permissionName: string): boolean => hasPermission(user, permissionName),
    [user]
  );

  const checkRole = useCallback(
    (roleName: string): boolean => hasRole(user, roleName),
    [user]
  );

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      login,
      logout,
      isLoading,
      isAuthActionPending,
      isLoggingOut,
      refreshUserInfo,
      checkPermission,
      checkRole,
    }),
    // login/logout/refreshUserInfo only use setters and stable services
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, isLoading, isAuthActionPending, isLoggingOut, checkPermission, checkRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
