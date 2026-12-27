import { Types } from "mongoose";

export interface CreateMenuInput {
  title: string;
  path: string;
  icon: string;
  order: number;
  requiredPermission: string;
  parentId: Types.ObjectId | null;
  isActive: boolean;
}

export interface UpdateMenuInput {
  title?: string;
  path?: string;
  icon?: string;
  order?: number;
  requiredPermission?: string;
  parentId?: Types.ObjectId | null;
  isActive?: boolean;
}

export interface MenuResponse {
  id: string;
  title: string;
  path: string;
  icon: string;
  order: number;
  requiredPermission: string;
  parentId: string | null;
  isActive: boolean;
}