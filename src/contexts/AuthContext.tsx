"use client";
import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { authService, LoginResponse, UserInfo } from '@/services/authService';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
  department?: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  refreshUserInfo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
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
  const fetchUserRef = useRef(false); // Prevent multiple fetches

  const fetchUserInfo = async () => {
    if (fetchUserRef.current) return; // Prevent duplicate calls
    
    fetchUserRef.current = true;
    try {
      const userInfo = await authService.getUserInfo();
      // console.log('AuthContext - API response:', userInfo);
      
      // Extract user data from the response if it's nested
      const userData = (userInfo as any).user || userInfo;
      // console.log('AuthContext - Setting user info:', userData);
      setUser(userData);
    } catch (error) {
      // console.error('Failed to fetch user info:', error);
      // If we have a token but can't fetch user info, clear the token
      localStorage.removeItem('token');
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    
    if (storedUser && storedToken) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        // Fetch fresh user info from API
        fetchUserInfo();
      } catch (error) {
        console.error('Failed to parse stored user data:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response: LoginResponse = await authService.login({ email, password });
      
      const userData = {
        id: response.user.id,
        name: response.user.name,
        email: response.user.email
      };
      
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', response.token);
      
      toast.success('Login successful!');
      return true;
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed');
      return false;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      toast.success('Logged out successfully');
    }
  };

  const refreshUserInfo = async () => {
    fetchUserRef.current = false; // Reset ref to allow manual refresh
    await fetchUserInfo();
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
    refreshUserInfo
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
