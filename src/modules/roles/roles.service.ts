import { Types } from "mongoose";
import { PermissionResponse, RoleResponse, UpdateRoleInput } from "./roles.types";
import { AppError } from "../../utils/app.error";
import { RBAC_MESSAGES } from "../../shared/constants/messages.constant";
import { HTTP_STATUS } from "../../shared/constants/httpStatus.constant";
import * as roleRepository from './roles.repository'
import { CreateRoleRequestDto, UpdateRoleRequestDto } from "./roles.dto";
import { SYSTEM_ROLES } from "../../shared/constants/roles.constant";


const toPermissionResponse = (p: any): PermissionResponse => ({
  id: p._id.toString(),
  key: p.key,
  module: p.module,
  description: p.description,
});

const toRoleResponse = (r: any): RoleResponse => ({
  id: r._id.toString(),
  name: r.name,
  level: r.level,
  isSystem: r.isSystem,
  isFullOperational: r.isFullOperational,
  permissions: (r.permissions || []).map(toPermissionResponse),
  createdAt: r.createdAt,
});

// Verify that the permissions sent actually exist in the database.
const validatePermissionIdsExist = async (rawIds: string[]): Promise<Types.ObjectId[]> => {
  const uniqueIds = Array.from(new Set(rawIds));
  const found = await roleRepository.findPermissionsByIds(uniqueIds);
  if (found.length !== uniqueIds.length) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, RBAC_MESSAGES.INVALID_PERMISSION_IDS);
  }
  return uniqueIds.map((id) => new Types.ObjectId(id));
};

export const listPermissions = async (): Promise<PermissionResponse[]> => {
  const perms = await roleRepository.findAllPermissions();
  return perms.map(toPermissionResponse);
};

export const listRoles = async (): Promise<RoleResponse[]> => {
  const roles = await roleRepository.findAllRoles();
  return roles.map(toRoleResponse);
};

export const createCustomRole = async (
  dto: CreateRoleRequestDto,
  actorId: string
): Promise<RoleResponse> => {
  if (dto.name === SYSTEM_ROLES.SUPER_ADMIN || dto.name === SYSTEM_ROLES.ADMIN) {
    throw new AppError(HTTP_STATUS.FORBIDDEN, RBAC_MESSAGES.SYSTEM_ROLE_PROTECTED);
  }

  const existing = await roleRepository.findRoleByName(dto.name);
  if (existing) {
    throw new AppError(HTTP_STATUS.CONFLICT, RBAC_MESSAGES.ROLE_EXISTS);
  }

  const validPermissionIds = await validatePermissionIdsExist(dto.permissionIds);

  const created = await roleRepository.createRole({
    name: dto.name,
    level: dto.level,
    permissions: validPermissionIds,
  });

  await roleRepository.createRoleAudit('ROLE_CREATED', actorId, created._id.toString(), {
    roleName: created.name,
  });

  return toRoleResponse(created);
};

export const updateRole = async (
  roleId: string,
  dto: UpdateRoleRequestDto,
  actorId: string
): Promise<RoleResponse> => {
  const role = await roleRepository.findRoleById(roleId);
  if (!role) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, RBAC_MESSAGES.ROLE_NOT_FOUND);
  }

  // 🔒 SUPER_ADMIN aur ADMIN (full operational system roles) modify nahi honge
  if (role.name === SYSTEM_ROLES.SUPER_ADMIN || role.isFullOperational) {
    throw new AppError(HTTP_STATUS.FORBIDDEN, RBAC_MESSAGES.SYSTEM_ROLE_PROTECTED);
  }

  const updatePayload: UpdateRoleInput = {};
  if (dto.level !== undefined) updatePayload.level = dto.level;
  if (dto.permissionIds !== undefined) {
    updatePayload.permissions = await validatePermissionIdsExist(dto.permissionIds);
  }

  const updated = await roleRepository.updateRoleById(roleId, updatePayload);
  await roleRepository.createRoleAudit('ROLE_UPDATED', actorId, roleId, { roleName: role.name });

  return toRoleResponse(updated);
};