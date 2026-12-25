import { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { AppError } from "../utils/app.error";
import { AUTH_MESSAGES } from "../shared/constants/messages.constant";
import { HTTP_STATUS } from "../shared/constants/httpStatus.constant";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../model/user.model";
import { AuditLog } from "../model/auditLog.model";


interface JwtPayload {
    userId: string;
}

interface PopulatedRole {
    _id: Types.ObjectId;
    name: string;
    isFullOperational: boolean;
    permissions: Array<{key: string}>
}

export const authenticate = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(
            new AppError(
                HTTP_STATUS.UNAUTHORIZED,
                AUTH_MESSAGES.UNAUTHORIZED,
            )
        )
    }


    const token = authHeader.split(' ')[1];
    const decode = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload

    const user = await User.findById(decode.userId).populate({
        path: 'role',
        populate: {path: 'permissions', select: 'key'}
    })

    if (!user || !user.isActive) {
    return next(
      new AppError(
          HTTP_STATUS.UNAUTHORIZED,
        user ? AUTH_MESSAGES.ACCOUNT_DISABLED : AUTH_MESSAGES.INVALID_TOKEN,
      )
    );
  }

  // auto expire: if temporary admin expired instant make the role back
  if (user.isTempPromoted && user.tempRoleExpiresAt && new Date() > user.tempRoleExpiresAt) {
   
    user.role = user.baseRole;
    user.isTempPromoted = false;
    user.tempRoleExpiresAt = null;
    user.promotedBy = null;
    await user.save();

    await user.populate({
      path: 'role',
      populate: { path: 'permissions', select: 'key' },
    });

    await AuditLog.create({
      action: 'AUTO_EXPIRE_ROLE',
      actorId: null,
      targetUserId: user._id,
      metadata: { reason: 'Temporary admin expiry time elapsed' },
    });
  }

  const activeRole = user.role as unknown as PopulatedRole;
  const permissions = activeRole.isFullOperational
    ? ['*']
    : activeRole.permissions.map((p) => p.key);

    req.user = {
    userId: user._id.toString(),
    email: user.email,
    roleId: activeRole._id.toString(),
    roleName: activeRole.name,
    isRootAdmin: user.isRootAdmin,
    isTempPromoted: user.isTempPromoted,
    isFullOperational: activeRole.isFullOperational,
    permissions,
  };

  next();

}