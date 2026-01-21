const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://nh.riseo-hrms.hellonotionhive.com/api';

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    const defaultHeaders: Record<string, string> = {
      'Accept': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };

    // Only add JSON content type if body is not FormData and not explicitly set
    const isFormData = options.body instanceof FormData;
    if (!isFormData) {
      defaultHeaders['Content-Type'] = 'application/json';
    }

    // When sending FormData, don't include Content-Type in headers at all
    // The browser will automatically set it with the correct boundary
    const headers = isFormData
      ? { ...defaultHeaders }
      : { ...defaultHeaders, ...options.headers };

    const config: RequestInit = {
      ...options,
      headers,
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache',
      redirect: 'follow',
    };

    try {
      // console.log('Making request to:', url);
      // console.log('Request config:', config);

      const response = await fetch(url, config);

      if (!response.ok) {
        console.warn(`API Error: ${response.status} ${response.statusText} at ${endpoint}`);

        if (response.status === 401) {
          if (typeof window !== "undefined") {
            console.log('401 Unauthorized detected. Clearing token and redirecting to login...');
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/auth/sign-in";
          }
        }

        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = errorText;
        }

        const message = typeof errorData === "object" && errorData.message
          ? errorData.message
          : `HTTP ${response.status}: ${errorText}`;

        if (response.status === 403 && typeof window !== 'undefined') {
          // Import toast dynamically to avoid circular dependency if any
          const { toast } = require('sonner');
          toast.error(message || "You do not have permission to perform this action.");
        }

        const customError: any = new Error(message);
        customError.response = {
          data: errorData,
          status: response.status,
          statusText: response.statusText,
        };
        throw customError;
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async post(endpoint: string, data: any, options: RequestInit = {}) {
    const isFormData = data instanceof FormData;
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: isFormData ? data : JSON.stringify(data),
    });
  }

  async get(endpoint: string, options: RequestInit = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'GET',
    });
  }

  async put(endpoint: string, data: any, options: RequestInit = {}) {
    const isFormData = data instanceof FormData;
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: isFormData ? data : JSON.stringify(data),
    });
  }

  async delete(endpoint: string) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
