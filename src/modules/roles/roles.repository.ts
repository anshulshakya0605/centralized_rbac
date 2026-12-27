import { Types } from "mongoose";
import { AuditLog } from "../../model/auditLog.model";
import { Permission } from "../../model/permission.model";
import { Role } from "../../model/role.model";
import { CreateRoleInput, UpdateRoleInput } from "./roles.types";


export const findAllPermissions = async () => {
  return Permission.find().sort({ module: 1, key: 1 }).lean().exec();
};

export const findPermissionsByIds = async (ids: string[]) => {
  return Permission.find({ _id: { $in: ids } }).lean().exec();
};

export const findAllRoles = async () => {
  return Role.find().populate('permissions', 'key module description').sort({ level: -1 }).lean().exec();
};

export const findRoleByName = async (name: string) => {
  return Role.findOne({ name: name.toUpperCase() }).lean().exec();
};

export const findRoleById = async (id: string) => {
  return Role.findById(id).populate('permissions', 'key module description').exec();
};

export const createRole = async (input: CreateRoleInput) => {
  const created = await Role.create({
    name: input.name,
    level: input.level,
    isSystem: false,
    isFullOperational: false,
    permissions: input.permissions,
  })
  return created.populate('permissions', 'key module description');
}

export const updateRoleById = async(id: string, input: UpdateRoleInput) => {
    return await Role.findByIdAndUpdate(
        id,
    { $set: input },
    { returnDocument: 'after' }
    ).populate('permissions', 'key module description').lean().exec();
}

export const createRoleAudit = async (action: string, actorId: string, roleId: string, metadata: Record<string, unknown>) => {
  return AuditLog.create({
    action,
    actorId: new Types.ObjectId(actorId),
    targetUserId: new Types.ObjectId(actorId),
    metadata: { roleId, ...metadata },
  });
};