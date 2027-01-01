import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { blockTempPromotedActor, requireAnyPermission, requirePermission } from "../../middlewares/permission.middleware";
import { createUserSchema, listUsersQuerySchema, tempPromoteSchema, updateUserSchema, userIdParamSchema } from "./users.dto";
import { validate } from "../../middlewares/validate.middleware";
import * as usersController from './users.controller.js'

const router = Router();

// Sabhi user routes protected hain!
router.use(authenticate);

router.get(
  '/',
  requireAnyPermission(['users:read', 'clients:read']),   // This is created only so that employees can read the client table.
  validate({ query: listUsersQuerySchema }),
  usersController.listUsers
);

router.post(
  '/',
  requirePermission('users:create'),
  validate({ body: createUserSchema }),
  usersController.createUser
);

router.patch('/:id',
  requirePermission('users:update'),
  validate({params: userIdParamSchema, body: updateUserSchema}),
  usersController.updateUser
)

router.patch(
  '/:id/temp-promote',
  blockTempPromotedActor,
  requirePermission('employee:promote'),
  validate({ params: userIdParamSchema, body: tempPromoteSchema }),
  usersController.tempPromote
);

router.patch(
  '/:id/revert-role',
  blockTempPromotedActor,
  requirePermission('employee:promote'),
  validate({ params: userIdParamSchema }),
  usersController.revertRole
);

router.delete(
  '/:id',
  requirePermission('users:delete'),
  validate({ params: userIdParamSchema }),
  usersController.removeUser
);

export default router;