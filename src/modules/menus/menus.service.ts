import { Types } from 'mongoose';
import * as menusRepo from './menus.repository';
import { MenuResponse, UpdateMenuInput } from './menus.types';
import { CreateMenuRequestDto, UpdateMenuRequestDto } from './menus.dto';
import { AppError } from '../../utils/app.error';
import { RBAC_MESSAGES } from '../../shared/constants/messages.constant';
import { HTTP_STATUS } from '../../shared/constants/httpStatus.constant';

const toMenuResponse = (m: any): MenuResponse => ({
  id: m._id.toString(),
  title: m.title,
  path: m.path,
  icon: m.icon,
  order: m.order,
  requiredPermission: m.requiredPermission,
  parentId: m.parentId ? m.parentId.toString() : null,
  isActive: m.isActive,
});

export const listMenus = async (): Promise<MenuResponse[]> => {
  const menus = await menusRepo.findAllMenus();
  return menus.map(toMenuResponse);
};

export const createMenu = async (dto: CreateMenuRequestDto): Promise<MenuResponse> => {
  const existingPath = await menusRepo.findMenuByPath(dto.path);
  if (existingPath) {
    throw new AppError(HTTP_STATUS.CONFLICT, RBAC_MESSAGES.MENU_EXISTS);
  }

  const validPerm = await menusRepo.findPermissionByKey(dto.requiredPermission);
  if (!validPerm) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, RBAC_MESSAGES.INVALID_PERMISSION_KEY);
  }

  const created = await menusRepo.createMenu({
    title: dto.title,
    path: dto.path,
    icon: dto.icon,
    order: dto.order,
    requiredPermission: dto.requiredPermission,
    parentId: dto.parentId ? new Types.ObjectId(dto.parentId) : null,
    isActive: dto.isActive ?? true,
  });

  return toMenuResponse(created);
};

export const updateMenu = async (id: string, dto: UpdateMenuRequestDto): Promise<MenuResponse> => {
  const existing = await menusRepo.findMenuById(id);
  if (!existing) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, RBAC_MESSAGES.MENU_NOT_FOUND);
  }

  if (dto.requiredPermission) {
    const validPerm = await menusRepo.findPermissionByKey(dto.requiredPermission);
    if (!validPerm) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, RBAC_MESSAGES.INVALID_PERMISSION_KEY);
    }
  }

  const payload: UpdateMenuInput = {
    ...(dto.title !== undefined && { title: dto.title }),
    ...(dto.path !== undefined && { path: dto.path }),
    ...(dto.icon !== undefined && { icon: dto.icon }),
    ...(dto.order !== undefined && { order: dto.order }),
    ...(dto.requiredPermission !== undefined && { requiredPermission: dto.requiredPermission }),
    ...(dto.isActive !== undefined && { isActive: dto.isActive }),
    ...(dto.parentId !== undefined && {
      parentId: dto.parentId ? new Types.ObjectId(dto.parentId) : null,
    }),
  };

  const updated = await menusRepo.updateMenuById(id, payload);
  return toMenuResponse(updated);
};