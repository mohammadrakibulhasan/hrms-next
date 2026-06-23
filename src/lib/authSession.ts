import { AUTH_TOKEN_COOKIE } from "@/lib/authConstants";

export { AUTH_TOKEN_COOKIE };

const MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

function cookieFlags(): string {
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  return `; Path=/; SameSite=Lax; Max-Age=${MAX_AGE_SEC}${secure}`;
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
  document.cookie = `${AUTH_TOKEN_COOKIE}=${encodeURIComponent(token)}${cookieFlags()}`;
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.cookie = `${AUTH_TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

/** Restore middleware cookie when token exists only in localStorage (legacy sessions). */
export function syncAuthCookieFromStorage(): void {
  const token = getAuthToken();
  if (!token) return;
  setAuthToken(token);
}
