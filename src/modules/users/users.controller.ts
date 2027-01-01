import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { CreateUserDto, ListUsersQueryDto, TempPromoteDto, UpdateUserDto } from "./users.dto";

import * as usersService from './users.service.js'
import { sendSuccess, sendSuccessList } from "../../utils/response";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.constant";
import { AUTH_MESSAGES, USER_MESSAGES } from "../../shared/constants/messages.constant";
import { AppError } from "../../utils/app.error";


export const listUsers = asyncHandler(
  async (req: Request<{}, {}, {}, ListUsersQueryDto>, res: Response) => {
    const user = req.user;
    const canReadAllUsers = Boolean(
      user?.isFullOperational || 
      user?.permissions.includes('*') || 
      user?.permissions.includes('users:read')
    )
    
    const { items, meta } = await usersService.listUsers(req.query, canReadAllUsers);
    return sendSuccessList(
      res,
      HTTP_STATUS.OK,
      USER_MESSAGES.LIST_FETCHED,
      items,
      meta,
      String(req.id)
    );
  }
);

export const createUser = asyncHandler(
  async (req: Request<{}, {}, CreateUserDto>, res: Response) => {
    if (!req.user) throw new AppError(HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.UNAUTHORIZED, );

    const user = await usersService.createUser(req.body, req.user.userId);
    return sendSuccess(res, HTTP_STATUS.CREATED, USER_MESSAGES.CREATED, user, String(req.id));
  }
);

export const updateUser = asyncHandler(
  async (req: Request<{id: string}, {}, UpdateUserDto>, res: Response) => {
    if (!req.user) {
      throw new AppError(
        HTTP_STATUS.UNAUTHORIZED,
        AUTH_MESSAGES.UNAUTHORIZED,
      )
    }
    const updated = await usersService.updateUser(req.params.id, req.body, req.user?.userId);
    return sendSuccess(
      res, 
      HTTP_STATUS.OK,
      USER_MESSAGES.UPDATED,
      updated,
      String(req.id)
    )
  }
)

export const tempPromote = asyncHandler(
  async (req: Request<{ id: string }, {}, TempPromoteDto>, res: Response) => {
    if (!req.user) throw new AppError(HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.UNAUTHORIZED, );

    const updated = await usersService.tempPromoteEmployee(
      req.params.id,
      req.body,
      req.user.userId,
      req.user.isTempPromoted
    );
    return sendSuccess(res, HTTP_STATUS.OK, USER_MESSAGES.TEMP_PROMOTED, updated, String(req.id));
  }
);

export const revertRole = asyncHandler(
  async (req: Request<{ id: string }>, res: Response) => {
    if (!req.user) throw new AppError(HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.UNAUTHORIZED, );

    const updated = await usersService.revertTempPromotion(
      req.params.id,
      req.user.userId,
      req.user.isTempPromoted
    );
    return sendSuccess(res, HTTP_STATUS.OK, USER_MESSAGES.ROLE_REVERTED, updated, String(req.id));
  }
);

export const removeUser = asyncHandler(async (req: Request<{ id: string }>, res: Response) => {
  if (!req.user) throw new AppError(HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.UNAUTHORIZED, );

  await usersService.deleteUser(req.params.id, req.user.userId);
  return sendSuccess(res, HTTP_STATUS.OK, USER_MESSAGES.DELETED, undefined, String(req.id));
});