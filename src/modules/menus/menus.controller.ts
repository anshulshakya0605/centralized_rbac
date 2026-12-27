// src/modules/menus/menus.controller.ts
import { Request, Response } from 'express';
import { CreateMenuRequestDto, UpdateMenuRequestDto } from './menus.dto';
import * as menusService from './menus.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { HTTP_STATUS } from '../../shared/constants/httpStatus.constant';
import { RBAC_MESSAGES } from '../../shared/constants/messages.constant';

export const getMenus = asyncHandler(async (req: Request, res: Response) => {
  const menus = await menusService.listMenus();
  return sendSuccess(res, HTTP_STATUS.OK, RBAC_MESSAGES.MENUS_FETCHED, menus, String(req.id));
});

export const createMenu = asyncHandler(
  async (req: Request<{}, {}, CreateMenuRequestDto>, res: Response) => {
    const menu = await menusService.createMenu(req.body);
    return sendSuccess(res, HTTP_STATUS.CREATED, RBAC_MESSAGES.MENU_CREATED, menu, String(req.id));
  }
);

export const updateMenu = asyncHandler(
  async (req: Request<{ id: string }, {}, UpdateMenuRequestDto>, res: Response) => {
    const menu = await menusService.updateMenu(req.params.id, req.body);
    return sendSuccess(res, HTTP_STATUS.OK, RBAC_MESSAGES.MENU_UPDATED, menu, String(req.id));
  }
);