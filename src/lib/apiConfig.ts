/**
 * API base URL for client and build-time code.
 * Set NEXT_PUBLIC_BACKEND_URL in .env (see .env.example).
 */
export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();
  if (raw) {
    return raw.replace(/\/+$/, "");
  }

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:81/api";
  }

  return "";
}

/** Storage origin (Laravel /storage) without /api suffix. */
export function getStorageBaseUrl(): string {
  const api = getApiBaseUrl();
  if (!api) return "";
  return api.replace(/\/api\/?$/, "").replace(/\/+$/, "");
}

export function requireApiBaseUrl(): string {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error(
      "NEXT_PUBLIC_BACKEND_URL is not configured. Copy .env.example to .env and set your API URL.",
    );
  }
  return base;
}
