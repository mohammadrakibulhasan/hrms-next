"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, LoginResponse, UserInfo } from '@/services/authService';
import { toast } from 'sonner';

// Re-export UserInfo as User for internal consistency if desired, or just use UserInfo
type User = UserInfo;

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  /** True while login API + user hydration runs (global overlay). */
  isAuthActionPending: boolean;
  /** True after logout until full redirect (global overlay). */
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
      console.log('Fetching fresh user info...');
      const userInfo = await authService.getUserInfo();
      const userData = (userInfo as any).user || userInfo;
      console.log('Successfully fetched fresh user info');
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error: any) {
      console.error('Failed to fetch user info:', error);
      // Only clear roles/token if it's explicitly an unauthorized error (401)
      // 403 (Forbidden) means you are logged in but just don't have permission for this specific endpoint
      if (error.response?.status === 401) {
        console.warn('Unauthorized (401) detected in fetchUserInfo. Clearing session...');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      } else {
        console.log('Non-401 error in fetchUserInfo. Keeping existing session state.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      console.log('Initializing Auth Context...');
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');

      if (storedUser && storedToken) {
        try {
          console.log('Found stored credentials, restoring session...');
          const userData = JSON.parse(storedUser);
          setUser(userData);
          // We don't set isLoading(false) here yet, because we want to wait for fetchUserInfo
          // to confirm the token is still valid.
          await fetchUserInfo();
        } catch (error) {
          console.error('Failed to parse stored user data:', error);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          setIsLoading(false);
        }
      } else {
        console.log('No stored credentials found.');
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsAuthActionPending(true);
    try {
      const response: LoginResponse = await authService.login({ email, password });

      localStorage.setItem('token', response.token);
      await fetchUserInfo();

      toast.success('Login successful!');
      return true;
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed');
      return false;
    } finally {
      setIsAuthActionPending(false);
    }
  };

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      toast.success('Logged out successfully');
      window.location.href = "/auth/sign-in";
    }
  };

  const refreshUserInfo = async () => {
    await fetchUserInfo();
  };

  const checkPermission = (permissionName: string): boolean => {
    if (!user || !user.roles) return false;

    // Check if any of the user's roles has the permission
    return user.roles.some(role =>
      role.permissions && role.permissions.some(permission => permission.name === permissionName)
    );
  };

  const checkRole = (roleName: string): boolean => {
    if (!user) return false;

    // Check primary role if exists (for backward compatibility)
    if (user.role === roleName) return true;

    // Check roles array
    if (user.roles && user.roles.length > 0) {
      return user.roles.some(role => role.name === roleName);
    }

    return false;
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
    isAuthActionPending,
    isLoggingOut,
    refreshUserInfo,
    checkPermission,
    checkRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
