const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://test.localhost:81/api';

class ApiService {
  private baseURL: string;
  private useMock: boolean;

  constructor() {
    this.baseURL = API_BASE_URL;
    // Don't automatically use mock - let the API fail first, then fallback
    this.useMock = false;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    // If using mock or API is blocked, return mock response
    if (this.useMock) {
      throw new Error('API_BLOCKED');
    }

    const url = `${this.baseURL}${endpoint}`;

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      mode: 'cors',
      credentials: 'omit',
      // Add these to help with CORS issues
      cache: 'no-cache',
      redirect: 'follow',
    };

    try {
      // console.log('Making request to:', url);
      // console.log('Request config:', config);

      const response = await fetch(url, config);

      if (!response.ok) {
        if (response.status === 401) {
          if (typeof window !== "undefined") {
            localStorage.removeItem("token");
            window.location.href = "/auth/sign-in";
          }
        }
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('API request failed:', error);

      // Check for CORS or network errors
      if (
        error instanceof TypeError &&
        (error.message.includes('Failed to fetch') ||
          error.message.includes('NetworkError') ||
          error.message.includes('CORS'))
      ) {
        console.log('CORS/Network error detected, switching to mock mode');
        this.useMock = true;
        throw new Error('API_BLOCKED');
      }

      throw error;
    }
  }

  async post(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async get(endpoint: string) {
    return this.request(endpoint, {
      method: 'GET',
    });
  }

  async put(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint: string) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  isUsingMock() {
    return this.useMock;
  }
}

export const apiService = new ApiService();
