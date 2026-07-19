import { apiService } from './apiService';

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

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  password: string;
  password_confirmation: string;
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
  /** Department official start time (e.g. "09:00:00") for late check-in */
  in_time?: string | null;
  out_time?: string | null;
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
  effective_in_time?: string | null;
  effective_out_time?: string | null;
  department?: Department;
  managed_department_ids?: number[];
  managed_departments?: { id: number; name: string }[];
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
      console.error('Login failed:', error);
      throw error;
    }
  },

  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    try {
      const response = await apiService.post('/tenant/auth/forgot-password', { email });
      return response;
    } catch (error: any) {
      console.error('Forgot password request failed:', error);
      throw error;
    }
  },

  async resetPassword(data: ResetPasswordRequest): Promise<any> {
    try {
      const response = await apiService.post('/tenant/auth/reset-password', data);
      return response;
    } catch (error: any) {
      console.error('Reset password failed:', error);
      throw error;
    }
  },

  async changePassword(data: ChangePasswordRequest): Promise<any> {
    try {
      const response = await apiService.post('/tenant/auth/change-password', data);
      return response;
    } catch (error: any) {
      console.error('Change password failed:', error);
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiService.post('/tenant/auth/logout', {});
    } catch (error: any) {
      console.error('Logout failed:', error);
      // Still continue with local logout even if API call fails
    }
  },

  async refreshToken(): Promise<LoginResponse> {
    try {
      const response = await apiService.post('/tenant/auth/refresh', {});
      return response;
    } catch (error: any) {
      console.error('Token refresh failed:', error);
      throw error;
    }
  },

  async validateToken(token: string): Promise<boolean> {
    try {
      await apiService.get('/tenant/auth/validate');
      return true;
    } catch (error: any) {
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
      console.error('Failed to fetch user info:', error);
      throw error;
    }
  },
};
