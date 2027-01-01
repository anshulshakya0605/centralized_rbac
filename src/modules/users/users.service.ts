import { Types } from "mongoose";
import { UserSummaryDto } from "./users.types";
import { CreateUserDto, ListUsersQueryDto, TempPromoteDto, UpdateUserDto } from "./users.dto";
import { buildPaginationMeta, getPaginationOptions } from "../../utils/pagination";
import * as usersRepo from './users.repository.js'
import { SYSTEM_ROLES } from "../../shared/constants/roles.constant";
import { AUTH_MESSAGES, RBAC_MESSAGES, USER_MESSAGES } from "../../shared/constants/messages.constant";
import { AppError } from "../../utils/app.error";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.constant";

interface PopulatedBasicRole {
    _id: Types.ObjectId;
    name: string;
}

const mapUserToSummary = (u: any): UserSummaryDto => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: (u.role as PopulatedBasicRole)?.name || 'UNKNOWN',
    baseRole: (u.baseRole as PopulatedBasicRole)?.name || 'UNKNOWN',
    isRootAdmin: u.isRootAdmin,
    isTempPromoted: u.isTempPromoted,
    tempRoleExpiresAt: u.tempRoleExpiresAt,
    isActive: u.isActive,
    createdAt: u.createdAt,
});

export const listUsers = async (query: ListUsersQueryDto, canReadAllUsers = true) => {
    const effectiveRole = canReadAllUsers ? query.role : SYSTEM_ROLES.CLIENT;
    const { page, limit, skip } = getPaginationOptions(query.page, query.limit);

    let roleId: string | undefined;
    if (effectiveRole) {
        const roleDoc = await usersRepo.findRoleByName(effectiveRole);
        if (!roleDoc) {
            return { items: [], meta: buildPaginationMeta(0, page, limit) };
        }
        roleId = roleDoc._id.toString();
    }

    const { users, total } = await usersRepo.findPaginatedUsers(
        {
            search: query.search,
            roleId,
            isTempPromoted:
                query.isTempPromoted !== undefined ? query.isTempPromoted === 'true' : undefined,
        },
        skip,
        limit
    );

    return {
        items: users.map(mapUserToSummary),
        meta: buildPaginationMeta(total, page, limit),
    };
};

export const createUser = async (dto: CreateUserDto, actorId: string): Promise<UserSummaryDto> => {
    // 🔒 Koi bhi API se naya SUPER_ADMIN nahi bana sakta!
    if (dto.roleName === SYSTEM_ROLES.SUPER_ADMIN) {
        throw new AppError(HTTP_STATUS.FORBIDDEN, RBAC_MESSAGES.SYSTEM_ROLE_PROTECTED,);
    }

    const existing = await usersRepo.findUserByEmail(dto.email);
    if (existing) {
        throw new AppError(HTTP_STATUS.CONFLICT, AUTH_MESSAGES.EMAIL_EXISTS);
    }

    const targetRole = await usersRepo.findRoleByName(dto.roleName);
    if (!targetRole) {
        throw new AppError(HTTP_STATUS.NOT_FOUND, RBAC_MESSAGES.ROLE_NOT_FOUND);
    }

    const created = await usersRepo.createUser({
        name: dto.name,
        email: dto.email,
        password: dto.password,
        roleId: targetRole._id,
    });

    await usersRepo.createAuditLog({
        action: 'USER_CREATED',
        actorId,
        targetUserId: created!._id.toString(),
        metadata: { assignedRole: targetRole.name },
    });

    return mapUserToSummary(created);
};

// update user
export const updateUser = async(
    targetUserId: string,
    data: UpdateUserDto,
    actorId: string
): Promise<UserSummaryDto> => {
    const targetUser = await usersRepo.findUserByIdWithRoles(targetUserId)
    if (!targetUser) {
        throw new AppError(
            HTTP_STATUS.NOT_FOUND,
            USER_MESSAGES.NOT_FOUND
        )
    }
     // no one can change root admin
     if (targetUser.isRootAdmin) {
        throw new AppError(
            HTTP_STATUS.FORBIDDEN,
            USER_MESSAGES.ROOT_ADMIN_PROTECTED
        )
     }

     if (data.email && data.email !== targetUser.email) {
        const existingEmail = await usersRepo.findUserByEmailExcludingId(data.email, targetUserId)
        if (existingEmail) {
            throw new AppError(
                HTTP_STATUS.CONFLICT,
                AUTH_MESSAGES.EMAIL_EXISTS
            )
        }
        targetUser.email = data.email
     }
     
     if (data.roleName) {
        if (data.roleName === SYSTEM_ROLES.SUPER_ADMIN) {
            throw new AppError(
                HTTP_STATUS.FORBIDDEN,
                RBAC_MESSAGES.SYSTEM_ROLE_PROTECTED
            )
        }

        if (targetUser.isTempPromoted) {
            throw new AppError(
                HTTP_STATUS.BAD_REQUEST,
                USER_MESSAGES.CANNOT_CHANGE_ROLE_WHILE_TEMP
            )
        }

        const newRole = await usersRepo.findRoleByName(data.roleName);
        if (!newRole) {
            throw new AppError(
                HTTP_STATUS.NOT_FOUND,
                RBAC_MESSAGES.ROLE_NOT_FOUND
            )
        }
        targetUser.role = newRole._id
        targetUser.baseRole = newRole._id;
     }

     if (data.name !== undefined) targetUser.name = data.name;
     if(data.isActive !== undefined) targetUser.isActive = data.isActive;
     if(data.password) targetUser.password = data.password;

     await targetUser.save();
     
     await usersRepo.createAuditLog({
        action: 'USER_UPDATE',
        actorId,
        targetUserId,
        metadata: {updateFields: Object.keys(data).filter((k) => k !== 'password')}
     })

     const refreshed = await usersRepo.findUserByIdWithRoles(targetUserId);
     return mapUserToSummary(refreshed);
     
}

// 🔥 1-CLICK TEMPORARY ADMIN PROMOTION (Only for EMPLOYEE!)
export const tempPromoteEmployee = async (
    targetUserId: string,
    dto: TempPromoteDto,
    actorId: string,
    isActorTempPromoted: boolean
): Promise<UserSummaryDto> => {
    if (isActorTempPromoted) {
        throw new AppError(HTTP_STATUS.FORBIDDEN, USER_MESSAGES.TEMP_ADMIN_RESTRICTED);
    }

    const targetUser = await usersRepo.findUserByIdWithRoles(targetUserId);
    if (!targetUser) {
        throw new AppError(HTTP_STATUS.NOT_FOUND, USER_MESSAGES.NOT_FOUND,);
    }

    if (targetUser.isRootAdmin) {
        throw new AppError(HTTP_STATUS.FORBIDDEN, USER_MESSAGES.ROOT_ADMIN_PROTECTED,);
    }

    const baseRole = targetUser.baseRole as unknown as PopulatedBasicRole;
    // 🔒 Sirf permanent EMPLOYEE hi Temp Admin ban sakta hai (CLIENT nahi!)
    if (baseRole.name !== SYSTEM_ROLES.EMPLOYEE) {
        throw new AppError(HTTP_STATUS.BAD_REQUEST, USER_MESSAGES.ONLY_EMPLOYEE_PROMOTABLE);
    }

    const adminRole = await usersRepo.findRoleByName(SYSTEM_ROLES.ADMIN);
    if (!adminRole) {
        throw new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, RBAC_MESSAGES.ROLE_NOT_FOUND);
    }

    const expiresAt = dto.expiresInHours
        ? new Date(Date.now() + dto.expiresInHours * 60 * 60 * 1000)
        : null;

    targetUser.role = adminRole._id;
    targetUser.isTempPromoted = true;
    targetUser.tempRoleExpiresAt = expiresAt;
    targetUser.promotedBy = new Types.ObjectId(actorId);
    await targetUser.save();

    await usersRepo.createAuditLog({
        action: 'TEMP_PROMOTE_TO_ADMIN',
        actorId,
        targetUserId,
        metadata: { expiresInHours: dto.expiresInHours ?? 'MANUAL_ONLY', expiresAt },
    });

    const updated = await usersRepo.findUserByIdWithRoles(targetUserId);
    return mapUserToSummary(updated);
};

// 🔄 MANUAL REVERT BACK TO EMPLOYEE
export const revertTempPromotion = async (
    targetUserId: string,
    actorId: string,
    isActorTempPromoted: boolean
): Promise<UserSummaryDto> => {
    if (isActorTempPromoted) {
        throw new AppError(HTTP_STATUS.FORBIDDEN, USER_MESSAGES.TEMP_ADMIN_RESTRICTED,);
    }

    const targetUser = await usersRepo.findUserByIdWithRoles(targetUserId);
    if (!targetUser) {
        throw new AppError(HTTP_STATUS.NOT_FOUND, USER_MESSAGES.NOT_FOUND,);
    }

    if (targetUser.isRootAdmin) {
        throw new AppError(HTTP_STATUS.FORBIDDEN, USER_MESSAGES.ROOT_ADMIN_PROTECTED,);
    }

    if (!targetUser.isTempPromoted) {
        throw new AppError(HTTP_STATUS.BAD_REQUEST, USER_MESSAGES.NOT_TEMP_PROMOTED,);
    }

    // Restore original baseRole (EMPLOYEE)
    const baseRole = targetUser.baseRole as unknown as PopulatedBasicRole;
    targetUser.role = baseRole._id;
    targetUser.isTempPromoted = false;
    targetUser.tempRoleExpiresAt = null;
    targetUser.promotedBy = null;
    await targetUser.save();

    await usersRepo.createAuditLog({
        action: 'REVERT_ROLE_TO_EMPLOYEE',
        actorId,
        targetUserId,
    });

    const updated = await usersRepo.findUserByIdWithRoles(targetUserId);
    return mapUserToSummary(updated);
};

// 🔒 DELETE USER (Protects Root SuperAdmin & Self-Delete)
export const deleteUser = async (targetUserId: string, actorId: string): Promise<void> => {
    const targetUser = await usersRepo.findUserByIdWithRoles(targetUserId);
    if (!targetUser) {
        throw new AppError(HTTP_STATUS.NOT_FOUND, USER_MESSAGES.NOT_FOUND,);
    }

    if (targetUser.isRootAdmin || targetUserId === actorId) {
        throw new AppError(HTTP_STATUS.FORBIDDEN, USER_MESSAGES.ROOT_ADMIN_PROTECTED,);
    }

    await usersRepo.deleteUserById(targetUserId);

    await usersRepo.createAuditLog({
        action: 'USER_DELETED',
        actorId,
        targetUserId,
        metadata: { deletedEmail: targetUser.email },
    });
};