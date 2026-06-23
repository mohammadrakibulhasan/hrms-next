import { getApiBaseUrl, requireApiBaseUrl } from "@/lib/apiConfig";
import { clearAuthSession, getAuthToken } from "@/lib/authSession";

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = getApiBaseUrl();
  }

  private resolveUrl(endpoint: string): string {
    const base = this.baseURL || requireApiBaseUrl();
    return `${base}${endpoint}`;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = this.resolveUrl(endpoint);

    const token = getAuthToken();

    const defaultHeaders: Record<string, string> = {
      Accept: "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    };

    const isFormData = options.body instanceof FormData;
    if (!isFormData) {
      defaultHeaders["Content-Type"] = "application/json";
    }

    const headers = isFormData
      ? { ...defaultHeaders }
      : { ...defaultHeaders, ...options.headers };

    const config: RequestInit = {
      ...options,
      headers,
      mode: "cors",
      credentials: "omit",
      cache: "no-cache",
      redirect: "follow",
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        if (response.status === 401) {
          if (typeof window !== "undefined") {
            clearAuthSession();
            window.location.href = "/auth/sign-in";
          }
        }

        const errorText = await response.text();
        let errorData: unknown;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = errorText;
        }

        const message =
          typeof errorData === "object" &&
          errorData !== null &&
          "message" in errorData &&
          typeof (errorData as { message: unknown }).message === "string"
            ? (errorData as { message: string }).message
            : `HTTP ${response.status}: ${errorText}`;

        if (response.status === 403 && typeof window !== "undefined") {
          const { toast } = require("sonner");
          toast.error(
            message || "You do not have permission to perform this action.",
          );
        }

        const customError = new Error(message) as Error & {
          response?: { data: unknown; status: number; statusText: string };
        };
        customError.response = {
          data: errorData,
          status: response.status,
          statusText: response.statusText,
        };
        throw customError;
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  /** Download a binary file (receipt, attachment, etc.). */
  async downloadBlob(
    endpoint: string,
    filename: string,
    accept = "application/octet-stream",
  ): Promise<void> {
    const token = getAuthToken();
    if (!token) {
      throw new Error("Please sign in again.");
    }

    const url = this.resolveUrl(endpoint);
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Accept: accept,
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error("Download failed.");
    }

    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }

  async post(endpoint: string, data: unknown, options: RequestInit = {}) {
    const isFormData = data instanceof FormData;
    return this.request(endpoint, {
      ...options,
      method: "POST",
      body: isFormData ? data : JSON.stringify(data),
    });
  }

  async get(endpoint: string, options: RequestInit = {}) {
    return this.request(endpoint, {
      ...options,
      method: "GET",
    });
  }

  async put(endpoint: string, data: unknown, options: RequestInit = {}) {
    const isFormData = data instanceof FormData;
    return this.request(endpoint, {
      ...options,
      method: "PUT",
      body: isFormData ? data : JSON.stringify(data),
    });
  }

  async delete(endpoint: string) {
    return this.request(endpoint, {
      method: "DELETE",
    });
  }
}

export const apiService = new ApiService();
