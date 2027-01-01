// src/shared/constants/messages.ts
export const AUTH_MESSAGES = {
  REGISTER_SUCCESS: 'Account registered successfully',
  LOGIN_SUCCESS: 'Logged in successfully',
  ME_FETCHED: 'User profile and permissions fetched successfully',
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_EXISTS: 'An account with this email already exists',
  UNAUTHORIZED: 'Authentication required. Please log in',
  INVALID_TOKEN: 'Session expired or invalid token',
  ACCOUNT_DISABLED: 'Your account has been deactivated. Contact administrator',
  PROFILE_UPDATED: 'Profile updated successfully',
} as const;

export const USER_MESSAGES = {
  CREATED: 'User created successfully',
  LIST_FETCHED: 'Users fetched successfully',
  TEMP_PROMOTED: 'Employee temporarily promoted to Admin successfully',
  ROLE_REVERTED: 'User reverted back to permanent Employee role',
  DELETED: 'User deleted successfully',
  NOT_FOUND: 'User not found',
  ROOT_ADMIN_PROTECTED: 'Root SuperAdmin account cannot be modified or deleted',
  ONLY_EMPLOYEE_PROMOTABLE: 'Only permanent Employees can be temporarily promoted to Admin',
  TEMP_ADMIN_RESTRICTED: 'Temporary Admins cannot promote, demote, or modify role delegations',
  NOT_TEMP_PROMOTED: 'This user is not currently on a temporary promotion',
  UPDATED: 'User details updated successfully',
  CANNOT_CHANGE_ROLE_WHILE_TEMP: 'Revert temporary promotion before changing permanent role',
} as const;

export const RBAC_MESSAGES = {
  ROLE_CREATED: 'Role created successfully',
  ROLE_UPDATED: 'Role permissions updated successfully',
  ROLES_FETCHED: 'Roles fetched successfully',
  PERMISSIONS_FETCHED: 'Permissions fetched successfully',
  MENU_CREATED: 'Menu item created successfully',
  MENUS_FETCHED: 'Menus fetched successfully',
  ROLE_EXISTS: 'A role with this name already exists',
  ROLE_NOT_FOUND: 'Role not found',
  SYSTEM_ROLE_PROTECTED: 'System SuperAdmin role cannot be modified or deleted',
  FORBIDDEN: 'You do not have permission to perform this action',
  MENU_UPDATED: 'Menu item updated successfully',
  MENU_EXISTS: 'A menu item with this path already exists',
  MENU_NOT_FOUND: 'Menu item not found',
  INVALID_PERMISSION_IDS: 'One or more permission IDs do not exist',
  INVALID_PERMISSION_KEY: 'Specified requiredPermission key does not exist',
} as const;

export const COMMON_MESSAGES = {
  VALIDATION_FAILED: 'Request validation failed',
  TOO_MANY_REQUESTS: 'Too many requests. Please try again later',
  INTERNAL_ERROR: 'Something went wrong. Please try again later',
  ROUTE_NOT_FOUND: 'Requested API endpoint does not exist',
} as const;

