import { Types } from "mongoose";
import jwt from 'jsonwebtoken'
import { env } from "../../config/env";
import { AuthSessionPayload, LoginResponse } from "./auth.types";
import * as authRepository from './auth.repository.js'
import { LoginDto, RegisterDto, updateProfileDto } from "./auth.dto";
import { AUTH_MESSAGES, RBAC_MESSAGES, USER_MESSAGES } from "../../shared/constants/messages.constant";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.constant";
import { AppError } from "../../utils/app.error";
import { SYSTEM_ROLES } from "../../shared/constants/roles.constant";
import bcrypt from 'bcryptjs'

interface PopulatedRole {
    _id: Types.ObjectId;
    name: string;
    isFullOperational: boolean;
    permissions: Array<{ key: string }>;
}

const signAccessToken = (userId: string): string => {
    return jwt.sign({ userId }, env.JWT_ACCESS_SECRET, {
        expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
};

// Server-Driven Menu & Permission Builder
const buildAuthSession = async (userDoc: any): Promise<AuthSessionPayload> => {
    const activeRole = userDoc.role as unknown as PopulatedRole;
    const permissions = activeRole.isFullOperational
        ? ['*']
        : activeRole.permissions.map((p) => p.key);

    const allMenus = await authRepository.findAllActiveMenus();

    const allowedMenus = allMenus
        .filter((menu) => activeRole.isFullOperational || permissions.includes(menu.requiredPermission))
        .map((menu) => ({
            id: menu._id.toString(),
            title: menu.title,
            path: menu.path,
            icon: menu.icon,
            order: menu.order,
            parentId: menu.parentId ? menu.parentId.toString() : null,
        }));

    return {
        user: {
            id: userDoc._id.toString(),
            name: userDoc.name,
            email: userDoc.email,
            role: activeRole.name,
            isRootAdmin: userDoc.isRootAdmin,
            isTempPromoted: userDoc.isTempPromoted,
            tempRoleExpiresAt: userDoc.tempRoleExpiresAt,
        },
        permissions,
        menus: allowedMenus,
    };
};


export const registerUser = async (dto: RegisterDto): Promise<LoginResponse> => {
    const existingUser = await authRepository.findUserByEmailWithRole(dto.email);

    if (existingUser) {
        throw new AppError(
            HTTP_STATUS.CONFLICT,
            AUTH_MESSAGES.EMAIL_EXISTS,
        );
    }

    const clientRole = await authRepository.findRoleByName(SYSTEM_ROLES.CLIENT);

    if (!clientRole) {
        throw new AppError(
            HTTP_STATUS.INTERNAL_SERVER_ERROR,
            RBAC_MESSAGES.ROLE_NOT_FOUND,
        );
    }

    const newUser = await authRepository.createClientUser({
        name: dto.name,
        email: dto.email,
        password: dto.password,
        roleId: clientRole._id,
    });

    if (!newUser) {
        throw new AppError(
            HTTP_STATUS.INTERNAL_SERVER_ERROR,
            AUTH_MESSAGES.INVALID_CREDENTIALS,
        );
    }

    const session = await buildAuthSession(newUser);
    const token = signAccessToken(session.user.id);

    return { token, ...session };
};

export const loginUser = async (dto: LoginDto): Promise<LoginResponse> => {

    const user = await authRepository.findUserByEmailWithRole(dto.email, true);

    if (!user) {
        throw new AppError(
            HTTP_STATUS.NOT_FOUND,
            USER_MESSAGES.NOT_FOUND,
        );
    }

    if (!(await bcrypt.compare(dto.password, user.password))) {
        throw new AppError(
            HTTP_STATUS.UNAUTHORIZED,
            AUTH_MESSAGES.INVALID_CREDENTIALS,
        );
    }

    if (!user.isActive) {
        throw new AppError(
            HTTP_STATUS.UNAUTHORIZED,
            AUTH_MESSAGES.ACCOUNT_DISABLED,
        );
    }


    // Also, check at login whether the temporary admin account has expired!
    if (user.isTempPromoted && user.tempRoleExpiresAt && new Date() > user.tempRoleExpiresAt) {
        user.role = user.baseRole;
        user.isTempPromoted = false;
        user.tempRoleExpiresAt = null;
        user.promotedBy = null;
        await user.save();
        await user.populate({ path: 'role', populate: { path: 'permissions', select: 'key' } });
        await authRepository.logAutoExpireAudit(user._id);
    }

    const session = await buildAuthSession(user);
    const token = signAccessToken(session.user.id);

    return { token, ...session };

}

export const updateMyProfile = async(userId: string, data: updateProfileDto): Promise<AuthSessionPayload> => {
    const user = await authRepository.findUserByIdWithRole(userId);
    if (!user) {
        throw new AppError(
            HTTP_STATUS.UNAUTHORIZED,
            AUTH_MESSAGES.INVALID_TOKEN
        )
    }

    // protected super admin
    if (user.isRootAdmin) {
        throw new AppError(
            HTTP_STATUS.FORBIDDEN,
            USER_MESSAGES.ROOT_ADMIN_PROTECTED
        )
    }

    if (data.email && data.email !== user.email) {
        const existingEmail = await authRepository.findUserByEmailExcludingId(data.email, userId);
        if (existingEmail) {
            throw new AppError(
                HTTP_STATUS.CONFLICT,
                AUTH_MESSAGES.EMAIL_EXISTS
            )
        }
        user.email = data.email;
    }

    if (data.name) user.name = data.name
    if(data.password) user.password = data.password

    await user.save();
    await user.populate({path: 'role', populate: { path: 'permissions', select: 'key'}})

    return buildAuthSession(user);
}

export const getMe = async (userId: string): Promise<AuthSessionPayload> => {
    const user = await authRepository.findUserByIdWithRole(userId);
    if (!user) {
        throw new AppError(
            HTTP_STATUS.UNAUTHORIZED,
            AUTH_MESSAGES.INVALID_TOKEN,
        );
    }
    return buildAuthSession(user);
};