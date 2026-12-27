// src/modules/menus/menus.router.ts
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { blockTempPromotedActor, requirePermission } from '../../middlewares/permission.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { createMenuSchema, menuIdParamSchema, updateMenuSchema } from './menus.dto';
import * as menusController from './menus.controller';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('menus:read'), menusController.getMenus);

router.post(
  '/',
  blockTempPromotedActor,
  requirePermission('menus:manage'),
  validate({ body: createMenuSchema }),
  menusController.createMenu
);

router.patch(
  '/:id',
  blockTempPromotedActor,
  requirePermission('menus:manage'),
  validate({ params: menuIdParamSchema, body: updateMenuSchema }),
  menusController.updateMenu
);

export default router;