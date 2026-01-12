import { useAuth } from '@/contexts/AuthContext';

/**
 * Hook to check if the current user has specific permissions
 * @returns Object with checkPermission function and hasAnyPermission helper
 */
export const usePermission = () => {
    const { checkPermission } = useAuth();

    /**
     * Check if user has ANY of the provided permissions
     * @param permissions - Array of permission names to check
     * @returns true if user has at least one of the permissions
     */
    const hasAnyPermission = (permissions: string[]): boolean => {
        if (!permissions || permissions.length === 0) return true;
        return permissions.some(permission => checkPermission(permission));
    };

    /**
     * Check if user has ALL of the provided permissions
     * @param permissions - Array of permission names to check
     * @returns true if user has all of the permissions
     */
    const hasAllPermissions = (permissions: string[]): boolean => {
        if (!permissions || permissions.length === 0) return true;
        return permissions.every(permission => checkPermission(permission));
    };

    return {
        checkPermission,
        hasAnyPermission,
        hasAllPermissions,
    };
};
