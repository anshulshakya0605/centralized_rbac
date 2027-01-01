import { Types } from "mongoose";
import { Role } from "../../model/role.model";
import { User } from "../../model/user.model";
import { ListUsersFilter } from "./users.types";
import { AuditLog } from "../../model/auditLog.model";


const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const findRoleByName = async (name: string) => {
  return Role.findOne({ name: name.toUpperCase() }).lean().exec();
};

export const findUserByEmail = async (email: string) => {
  return User.findOne({ email }).lean().exec();
};

export const findUserByIdWithRoles = async (id: string) => {
  return User.findById(id)
    .populate('role', 'name level')
    .populate('baseRole', 'name level')
    .exec();
};

export const createUser = async (data: {
  name: string;
  email: string;
  password: string;
  roleId: Types.ObjectId;
}) => {
  const created = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.roleId,
    baseRole: data.roleId,
  });

  return findUserByIdWithRoles(created._id.toString());
};

export const findUserByEmailExcludingId = async(email: string, excludeId: string) => {
  return User.findOne({email, _id: { $ne: excludeId}}).lean().exec();
}

export const findPaginatedUsers = async (
  filter: ListUsersFilter,
  skip: number,
  limit: number
) => {
  const query: Record<string, unknown> = {};

  if (filter.search) {
    const safeRegex = new RegExp(escapeRegex(filter.search), 'i');
    query.$or = [{ name: safeRegex }, { email: safeRegex }];
  }
  if (filter.roleId) {
    query.role = filter.roleId;
  }
  if (filter.isTempPromoted !== undefined) {
    query.isTempPromoted = filter.isTempPromoted;
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .populate('role', 'name')
      .populate('baseRole', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec(),
    User.countDocuments(query).exec(),
  ]);

  return { users, total };
};

export const deleteUserById = async (id: string) => {
  return User.findByIdAndDelete(id).exec();
};

export const createAuditLog = async (data: {
  action: string;
  actorId: string;
  targetUserId: string;
  metadata?: Record<string, unknown>;
}) => {
  return AuditLog.create({
    action: data.action,
    actorId: new Types.ObjectId(data.actorId),
    targetUserId: new Types.ObjectId(data.targetUserId),
    metadata: data.metadata || {},
  });
};