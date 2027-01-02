import { boolean } from "zod";
import { connectDB, disconnectDB } from "../config/db";
import { logger } from "../config/logger";
import { Menu } from "../model/menu.model";
import { Permission } from "../model/permission.model";
import { Role } from "../model/role.model";
import { SYSTEM_ROLES } from "../shared/constants/roles.constant";
import { User } from "../model/user.model";
import { env } from "../config/env";


const INITIAL_PERMISSIONS = [
    { key: 'dashboard:view', module: 'dashboard', description: 'View main dashboard' },
    { key: 'users:read', module: 'users', description: 'View users and employees list' },
    { key: 'users:create', module: 'users', description: 'Create new employees or clients' },
    { key: 'users:delete', module: 'users', description: 'Delete or deactivate users' },
    { key: 'employee:promote', module: 'users', description: 'Temporarily promote/revert employee to Admin' },
    { key: 'clients:read', module: 'clients', description: 'View client accounts' },
    { key: 'roles:read', module: 'roles', description: 'View roles and permissions' },
    { key: 'roles:manage', module: 'roles', description: 'Create or update custom roles' },
    { key: 'menus:read', module: 'menus', description: 'View sidebar menu configurations' },
    { key: 'menus:manage', module: 'menus', description: 'Create or toggle sidebar menus' },
    { key: 'audit:read', module: 'audit', description: 'View RBAC delegation audit logs' },
    { key: 'users:update', module: 'users', description: 'Update user or employee details' },
]


const INITIAL_MENUS = [
    { title: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard', order: 1, requiredPermission: 'dashboard:view' },
    { title: 'Employees', path: '/employees', icon: 'Users', order: 2, requiredPermission: 'users:read' },
    { title: 'Clients', path: '/clients', icon: 'Briefcase', order: 3, requiredPermission: 'clients:read' },
    { title: 'Roles & Permissions', path: '/roles', icon: 'ShieldCheck', order: 4, requiredPermission: 'roles:read' },
    { title: 'Menu Manager', path: '/menus', icon: 'Menu', order: 5, requiredPermission: 'menus:manage' },
    { title: 'Audit Logs', path: '/audit-logs', icon: 'History', order: 6, requiredPermission: 'audit:read' },
];


const runSeed = async () => {
    await connectDB();
    logger.info('Starting Idempotent RBAC Seed...')

    // seed permissions
    const permMap = new Map<string, string>();
    for (const perm of INITIAL_PERMISSIONS) {
        const doc = await Permission.findOneAndUpdate(
            { key: perm.key },
            { $set: perm },
            { upsert: true, returnDocument: 'after' },
        );
        permMap.set(doc.key, doc._id.toString());
    };

    // seed menus
    for (const menu of INITIAL_MENUS) {
        await Menu.findOneAndUpdate(
            { path: menu.path },
            { $set: menu },
            { upsert: true, returnDocument: 'after' }
        )
    };

    // seed 4 core roles 
    const superAdminRole = await Role.findOneAndUpdate(
        { name: SYSTEM_ROLES.SUPER_ADMIN },
        { $set: { name: SYSTEM_ROLES.SUPER_ADMIN, level: 100, isSystem: true, isFullOperational: true, permissions: [] } },
        { upsert: true, returnDocument: 'after' }
    );


    await Role.findOneAndUpdate(
        { name: SYSTEM_ROLES.ADMIN },
        { $set: { name: SYSTEM_ROLES.ADMIN, level: 50, isSystem: true, isFullOperational: true, permissions: [] } },
        { upsert: true, returnDocument: 'after' }
    );

    await Role.findOneAndUpdate(
        { name: SYSTEM_ROLES.EMPLOYEE },
        {
            $set: {
                name: SYSTEM_ROLES.EMPLOYEE,
                level: 20,
                isSystem: true,
                isFullOperational: false,
                permissions: [permMap.get('dashboard:view'), permMap.get('clients:read')].filter(Boolean)
            }
        },
        {
            upsert: true,
            returnDocument: 'after',
        }
    );

    await Role.findOneAndUpdate(
        { name: SYSTEM_ROLES.CLIENT },
        {
            $set: {
                name: SYSTEM_ROLES.CLIENT,
                level: 10,
                isSystem: true,
                isFullOperational: false,
                permissions: [permMap.get('dashboard:view')].filter(Boolean)
            }
        },
        {
            upsert: true,
            returnDocument: 'after',
        }
    );

    const employeeRole = await Role.findOneAndUpdate(
        { name: SYSTEM_ROLES.EMPLOYEE },
        {
            $set: {
                name: SYSTEM_ROLES.EMPLOYEE,
                level: 20,
                isSystem: true,
                isFullOperational: false,
                permissions: [permMap.get('dashboard:view'), permMap.get('clients:read')].filter(Boolean)
            }
        },
        { upsert: true, returnDocument: 'after' }
    );

    const clientRole = await Role.findOneAndUpdate(
        { name: SYSTEM_ROLES.CLIENT },
        {
            $set: {
                name: SYSTEM_ROLES.CLIENT,
                level: 10,
                isSystem: true,
                isFullOperational: false,
                permissions: [permMap.get('dashboard:view')].filter(Boolean)
            }
        },
        { upsert: true, returnDocument: 'after' }
    );

    // Seed Immutable Root SuperAdmin User (Create only if not exists)
    const existingRoot = await User.findOne({ isRootAdmin: true });
    if (!existingRoot) {
        await User.create({
            name: env.SUPER_ADMIN_NAME,
            email: env.SUPER_ADMIN_EMAIL,
            password: env.SUPER_ADMIN_PASSWORD,
            role: superAdminRole._id,
            baseRole: superAdminRole._id,
            isRootAdmin: true,
            isTempPromoted: false,
        });
        logger.info(`Root SuperAdmin created: ${env.SUPER_ADMIN_EMAIL}`)
    } else {
        logger.info(`Root SuperAdmin already exists: ${existingRoot.email}`)
    }

    const demoAccounts = [
        {
            name: 'Amit Kumar Employee',
            email: 'amitkumar@gmail.com',
            password: 'Amitkumar@098',
            roleId: employeeRole._id,
        },
        {
            name: 'Rahul Sharma Client',
            email: 'rahulsharma@gmail.com',
            password: 'Rahulsharma@098',
            roleId: clientRole._id,
        },
    ];

    for (const acc of demoAccounts) {
        const exists = await User.findOne({ email: acc.email });
        if (!exists) {
            await User.create({
                name: acc.name,
                email: acc.email,
                password: acc.password,
                role: acc.roleId,
                baseRole: acc.roleId,
            });
            logger.info(`Demo account created: ${acc.email}`);
        }
    }

    logger.info('RBAC Seed completed successfully!')
    await disconnectDB();
    process.exit(0);
};

runSeed().catch(async (err) => {
    logger.fatal({ err }, 'Seed failed');
    await disconnectDB();
    process.exit(1);
})