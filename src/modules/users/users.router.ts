import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { blockTempPromotedActor, requirePermission } from "../../middlewares/permission.middleware";
import { createUserSchema, listUsersQuerySchema, tempPromoteSchema, userIdParamSchema } from "./users.dto";
import { validate } from "../../middlewares/validate.middleware";
import * as usersController from './users.controller.js'

const router = Router();

// Sabhi user routes protected hain!
router.use(authenticate);

router.get(
  '/',
  requirePermission('users:read'),
  validate({ query: listUsersQuerySchema }),
  usersController.listUsers
);

router.post(
  '/',
  requirePermission('users:create'),
  validate({ body: createUserSchema }),
  usersController.createUser
);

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