// src/middleware/rateLimit.middleware.ts
import {rateLimit} from 'express-rate-limit';
import { env } from '../config/env';
import { HTTP_STATUS } from '../shared/constants/httpStatus.constant';
import { COMMON_MESSAGES } from '../shared/constants/messages.constant';


const createLimiter = (max: number) =>
  rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
        success: false,
        message: COMMON_MESSAGES.TOO_MANY_REQUESTS,
        requestId: String(req.id),
        timestamp: new Date().toISOString(),
      });
    },
  });

export const globalLimiter = createLimiter(env.RATE_LIMIT_MAX_REQUESTS);
export const authLimiter = createLimiter(env.AUTH_RATE_LIMIT_MAX);