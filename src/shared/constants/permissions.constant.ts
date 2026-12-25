
export const PERMISSIONS = {
    // Dashboard
    DASHBOARD_VIEW: 'dashboard:view',

    // User & Role Management
    USER_READ: 'user:read',
    USER_MANAGE_ROLES: 'user:manage_roles',

    // Product Management
    PRODUCT_READ: 'product:read',
    PRODUCT_CREATE: 'product:create',
    PRODUCT_UPDATE: 'product:update',
    PRODUCT_DELETE: 'product:delete',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const APP_PERMISSIONS: readonly Permission[] = Object.values(PERMISSIONS);

export interface AppMenuItem {
    id: string;
    label: string;
    path: string;
    icon: string;
    requiredPermission: Permission;
}

export const APP_MENUS: readonly AppMenuItem[] = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: 'LayoutDashboard',
        requiredPermission: PERMISSIONS.DASHBOARD_VIEW,
    },
    {
        id: 'products',
        label: 'Products',
        path: '/products',
        icon: 'Package',
        requiredPermission: PERMISSIONS.PRODUCT_READ,
    },
    {
        id: 'manage-employees',
        label: 'Manage Employees',
        path: '/admin/employees',
        icon: 'Users',
        requiredPermission: PERMISSIONS.USER_MANAGE_ROLES,
    },
] as const

/**
 * Pure helper to verify if a user's active permission set grants a target capability.
 */
export const hasPermission = (
    userPermissions: readonly string[] | undefined,
    requiredPermission: Permission
): boolean => {
    if (!userPermissions || userPermissions.length === 0) {
        return false;
    }
    return userPermissions.includes(requiredPermission);
};