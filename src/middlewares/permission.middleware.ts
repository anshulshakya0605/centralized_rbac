import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app.error";
import { HTTP_STATUS } from "../shared/constants/httpStatus.constant";
import { RBAC_MESSAGES, USER_MESSAGES } from "../shared/constants/messages.constant";


export const requirePermission = (requiredPermission: string) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      return next(
        new AppError(
            HTTP_STATUS.FORBIDDEN,
            RBAC_MESSAGES.FORBIDDEN, 
        )
    );
    }

    const hasAccess =
      user.isFullOperational ||
      user.permissions.includes('*') ||
      user.permissions.includes(requiredPermission);

    if (!hasAccess) {
      return next(
        new AppError(
            HTTP_STATUS.FORBIDDEN,
            RBAC_MESSAGES.FORBIDDEN, 
        )
    );
    }

    next();
  };
};

// This is created only so that employees can read the client table.
export const requireAnyPermission = (allowedPermissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = req.user
    if (!user) {
      throw new AppError(
        HTTP_STATUS.FORBIDDEN,
        RBAC_MESSAGES.FORBIDDEN
      )
    }

    const hasAccess = 
    user.isFullOperational ||
    user.permissions.includes('*') || 
    allowedPermissions.some((perm) => user.permissions.includes(perm))

    if (!hasAccess) {
      throw new AppError(
        HTTP_STATUS.FORBIDDEN,
        RBAC_MESSAGES.FORBIDDEN
      )
    }

    next()
  }
}

// 🔒 Guardrail: Udhaar ki power wala Temp Admin kisi aur ko promote/revert nahi kar sakta
export const blockTempPromotedActor = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.user?.isTempPromoted) {
    return next(
        new AppError(
            HTTP_STATUS.FORBIDDEN,
            USER_MESSAGES.TEMP_ADMIN_RESTRICTED, 
        )
    );
  }
  next();
};