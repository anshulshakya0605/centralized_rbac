import { Types } from "mongoose";
import { AuditLog } from "../../model/auditLog.model";
import { Menu } from "../../model/menu.model";
import { User } from "../../model/user.model";
import { Role } from "../../model/role.model";


export const findUserByEmailWithRole = async (email: string, includePassword = false) => {
  const query = User.findOne({ email }).populate({
    path: 'role',
    populate: { path: 'permissions', select: 'key' },
  });

  if (includePassword) {
    query.select('+password');
  }

  return query.exec();
};

export const findUserByIdWithRole = async (userId: string) => {
  return User.findById(userId).populate({
    path: 'role',
    populate: { path: 'permissions', select: 'key' },
  });
};

export const findRoleByName = async (name: string) => {
  return Role.findOne({ name }).lean();
};

export const createClientUser = async (data: {
  name: string;
  email: string;
  password: string;
  roleId: Types.ObjectId;
}) => {
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.roleId,
    baseRole: data.roleId,
  });

  return findUserByIdWithRole(user._id.toString());
};

export const findUserByEmailExcludingId = async (email: string, excludeId: string) => {
  return User.findOne({ email, _id: { $ne: excludeId } }).lean().exec();
} 

export const findAllActiveMenus = async () => {
  return Menu.find({ isActive: true }).sort({ order: 1 }).lean();
};

export const logAutoExpireAudit = async (userId: Types.ObjectId) => {
  return AuditLog.create({
    action: 'AUTO_EXPIRE_ROLE',
    actorId: null,
    targetUserId: userId,
    metadata: { reason: 'Temporary admin expired at login check' },
  });
};