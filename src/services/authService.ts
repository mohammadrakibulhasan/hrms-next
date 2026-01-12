import { apiService } from './apiService';
import { mockAuthService } from './mockAuthService';

export interface LoginResponse {
  user: {
    id: string;
    name: string;
    email: string;
  };
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Permission {
  id: number;
  name: string;
}

export interface Role {
  id: number;
  name: string;
  permissions: Permission[];
}

export interface Department {
  id: number;
  name: string;
}

export interface UserInfo {
  id: number;
  name: string;
  email: string;
  employee_id?: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  type?: string;
  phone?: string;
  avatar_url?: string | null;
  status: 'active' | 'inactive';
  department?: Department;
  roles: Role[];
  role?: string; // keeping for backward compatibility if needed, though 'roles' is the new standard
  email_verified_at?: string;
}

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await apiService.post('/tenant/auth/login', credentials);
      return response;
    } catch (error: any) {
      if (error.message === 'API_BLOCKED') {
        return await mockAuthService.login(credentials);
      }
      console.error('Login failed:', error);
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiService.post('/tenant/auth/logout', {});
    } catch (error: any) {
      if (error.message === 'API_BLOCKED') {
        await mockAuthService.logout();
        return;
      }
      console.error('Logout failed:', error);
      // Still continue with local logout even if API call fails
    }
  },

  async refreshToken(): Promise<LoginResponse> {
    try {
      const response = await apiService.post('/tenant/auth/refresh', {});
      return response;
    } catch (error: any) {
      if (error.message === 'API_BLOCKED') {
        return await mockAuthService.login({ email: 'mock@example.com', password: 'mock' });
      }
      console.error('Token refresh failed:', error);
      throw error;
    }
  },

  async validateToken(token: string): Promise<boolean> {
    try {
      await apiService.get('/tenant/auth/validate');
      return true;
    } catch (error: any) {
      if (error.message === 'API_BLOCKED') {
        return true; // Mock validation
      }
      console.error('Token validation failed:', error);
      return false;
    }
  },

  async getUserInfo(): Promise<UserInfo> {
    try {
      const response = await apiService.get('/tenant/user');
      console.log('Fetched user info:', response);
      return response;
    } catch (error: any) {
      // if (error.message === 'API_BLOCKED') {
      //   console.log('Failed to fetch user info, using mock user info:', error);
      //   // Return mock user info
      //   return {
      //     id: '1',
      //     name: 'Admin User1',
      //     email: 'admin@example.com',
      //     role: 'Administrator',
      //     department: 'IT',
      //     avatar: '/assets/images/avatar/avatar.png'
      //   };
      // }
      console.error('Failed to fetch user info:', error);
      throw error;
    }
  },
};
