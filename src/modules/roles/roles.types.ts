import { Types } from "mongoose";


export interface CreateRoleInput {
  name: string;
  level: number;
  permissions: Types.ObjectId[];
}

export interface UpdateRoleInput {
  level?: number;
  permissions?: Types.ObjectId[];
}

export interface PermissionResponse {
  id: string;
  key: string;
  module: string;
  description: string;
}

export interface RoleResponse {
  id: string;
  name: string;
  level: number;
  isSystem: boolean;
  isFullOperational: boolean;
  permissions: PermissionResponse[];
  createdAt?: Date;
}