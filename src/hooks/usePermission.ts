import { useAuth } from '@/contexts/AuthContext';
import { hasAccess } from '@/lib/accessControl';

/**
 * Hook to check if the current user has specific permissions
 * @returns Object with checkPermission function and hasAnyPermission helper
 */
export const usePermission = () => {
    const { user, checkPermission, checkRole } = useAuth();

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

    /**
     * Check if user has a specific role
     * @param role - Role name to check
     * @returns true if user has the role
     */
    const hasRole = (role: string): boolean => {
        return checkRole(role);
    };

    /**
     * Check if user has ANY of the provided roles
     * @param roles - Array of role names to check
     * @returns true if user has at least one of the roles
     */
    const hasAnyRole = (roles: string[]): boolean => {
        if (!roles || roles.length === 0) return true;
        return roles.some(role => checkRole(role));
    };

    /**
     * Check if user has ALL of the provided roles
     * @param roles - Array of role names to check
     * @returns true if user has all of the roles
     */
    const hasAllRoles = (roles: string[]): boolean => {
        if (!roles || roles.length === 0) return true;
        return roles.every(role => checkRole(role));
    };

    const canAccess = (requirement: {
        anyPermissions?: string[];
        allPermissions?: string[];
        anyRoles?: string[];
        allRoles?: string[];
    }): boolean => hasAccess(user, requirement);

    return {
        user,
        checkPermission,
        hasAnyPermission,
        hasAllPermissions,
        checkRole,
        hasRole,
        hasAnyRole,
        hasAllRoles,
        canAccess,
    };
};
