export const getImageUrl = (path: string | File | null | undefined) => {
    if (!path || path instanceof File) return null;
    // If it's already a full URL or base64, return it
    if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) {
        return path;
    }

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://nh.riseo-hrms.hellonotionhive.com/api';
    // Standard Laravel storage path resolution
    // Remove /api and any trailing slash from the backend URL
    const baseUrl = backendUrl.replace(/\/api\/?$/, '').replace(/\/+$/, '');

    // Ensure we don't have double slashes if path starts with one
    const sanitizedPath = path.startsWith('/') ? path.substring(1) : path;

    return `${baseUrl}/storage/${sanitizedPath}`;
};
