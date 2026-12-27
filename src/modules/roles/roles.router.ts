// src/modules/roles/roles.router.ts
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { blockTempPromotedActor, requirePermission } from '../../middlewares/permission.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { createRoleSchema, roleIdParamSchema, updateRoleSchema } from './roles.dto';
import * as rolesController from './roles.controller';

const router = Router();
router.use(authenticate);

router.get('/permissions', requirePermission('roles:read'), rolesController.getPermissions);
router.get('/', requirePermission('roles:read'), rolesController.getRoles);

router.post(
  '/',
  blockTempPromotedActor,
  requirePermission('roles:manage'),
  validate({ body: createRoleSchema }),
  rolesController.createRole
);

router.patch(
  '/:id',
  blockTempPromotedActor,
  requirePermission('roles:manage'),
  validate({ params: roleIdParamSchema, body: updateRoleSchema }),
  rolesController.updateRole
);

export default router;