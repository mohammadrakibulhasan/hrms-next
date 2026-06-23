import { getStorageBaseUrl } from "@/lib/apiConfig";

export const getImageUrl = (path: string | File | null | undefined) => {
  if (!path || path instanceof File) return null;
  if (
    path.startsWith("http") ||
    path.startsWith("data:") ||
    path.startsWith("blob:")
  ) {
    return path;
  }

  const baseUrl = getStorageBaseUrl();
  if (!baseUrl) return null;

  const sanitizedPath = path.startsWith("/") ? path.substring(1) : path;
  return `${baseUrl}/storage/${sanitizedPath}`;
};
