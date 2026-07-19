import { getStorageBaseUrl } from "@/lib/apiConfig";

export const DEFAULT_AVATAR_SRC = "/assets/images/avatar/avatar.png";

export const isExternalStorageUrl = (src: string): boolean =>
  src.startsWith("http://") || src.startsWith("https://");

export const getImageUrl = (
  path: string | File | null | undefined,
): string | null => {
  if (!path || path instanceof File) return null;

  if (path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }

  const baseUrl = getStorageBaseUrl();

  if (path.startsWith("http://") || path.startsWith("https://")) {
    try {
      const parsed = new URL(path);
      if (parsed.pathname.startsWith("/storage/") && baseUrl) {
        const expectedOrigin = baseUrl.replace(/\/+$/, "");
        const actualOrigin = `${parsed.protocol}//${parsed.host}`;
        if (actualOrigin !== expectedOrigin) {
          return `${expectedOrigin}${parsed.pathname}${parsed.search}`;
        }
      }
    } catch {
      /* ignore malformed URLs */
    }
    return path;
  }

  if (!baseUrl) return null;

  const sanitizedPath = path.startsWith("/") ? path.substring(1) : path;

  if (sanitizedPath.startsWith("storage/")) {
    return `${baseUrl}/${sanitizedPath}`;
  }

  const tenantMatch = sanitizedPath.match(/^tenants\/([^/]+)\//);
  if (tenantMatch) {
    const tenantId = tenantMatch[1];
    return `${baseUrl}/storage/tenants/${tenantId}/${sanitizedPath}`;
  }

  return `${baseUrl}/storage/${sanitizedPath}`;
};

export const resolveAvatarSrc = (
  path: string | File | null | undefined,
): string => getImageUrl(path) || DEFAULT_AVATAR_SRC;
