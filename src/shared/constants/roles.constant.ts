export const SYSTEM_ROLES = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ADMIN: 'ADMIN',
    EMPLOYEE: 'EMPLOYEE',
    CLIENT: 'CLIENT'
}

export type SystemRoles = (typeof SYSTEM_ROLES)[keyof typeof SYSTEM_ROLES];