// src/modules/roles/roles.controller.ts
import { Request, Response } from 'express';
import { CreateRoleRequestDto, UpdateRoleRequestDto } from './roles.dto';
import * as rolesService from './roles.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { HTTP_STATUS } from '../../shared/constants/httpStatus.constant';
import { sendSuccess } from '../../utils/response';
import { AUTH_MESSAGES, RBAC_MESSAGES } from '../../shared/constants/messages.constant';
import { AppError } from '../../utils/app.error';

export const getPermissions = asyncHandler(async (req: Request, res: Response) => {
  const permissions = await rolesService.listPermissions();
  return sendSuccess(res, HTTP_STATUS.OK, RBAC_MESSAGES.PERMISSIONS_FETCHED, permissions, String(req.id));
});

export const getRoles = asyncHandler(async (req: Request, res: Response) => {
  const roles = await rolesService.listRoles();
  return sendSuccess(res, HTTP_STATUS.OK, RBAC_MESSAGES.ROLES_FETCHED, roles, String(req.id));
});

export const createRole = asyncHandler(
  async (req: Request<{}, {}, CreateRoleRequestDto>, res: Response) => {
    if (!req.user) throw new AppError(HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.UNAUTHORIZED);
    const role = await rolesService.createCustomRole(req.body, req.user.userId);
    return sendSuccess(res, HTTP_STATUS.CREATED, RBAC_MESSAGES.ROLE_CREATED, role, String(req.id));
  }
);

export const updateRole = asyncHandler(
  async (req: Request<{ id: string }, {}, UpdateRoleRequestDto>, res: Response) => {
    if (!req.user) throw new AppError(HTTP_STATUS.UNAUTHORIZED, AUTH_MESSAGES.UNAUTHORIZED, );
    const role = await rolesService.updateRole(req.params.id, req.body, req.user.userId);
    return sendSuccess(res, HTTP_STATUS.OK, RBAC_MESSAGES.ROLE_UPDATED, role, String(req.id));
  }
);