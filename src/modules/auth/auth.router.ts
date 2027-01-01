import { Router } from "express";
import { authLimiter } from "../../middlewares/rateLimit.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { loginSchema, registerSchema, updateProfileSchema } from "./auth.dto";
import * as authController from './auth.controller.js'
import { authenticate } from "../../middlewares/auth.middleware";


const router = Router();

router.post('/register', 
    authLimiter,
    validate({body:registerSchema}),
    authController.register
)

router.post('/login',
    authLimiter,
    validate({body: loginSchema}),
    authController.login
)

router.patch('/me',
    authLimiter,
    authenticate,
    validate({body: updateProfileSchema}),
    authController.updateProfile
)

router.get('/me', 
    authLimiter,
    authenticate,
    authController.me
)

export default router;