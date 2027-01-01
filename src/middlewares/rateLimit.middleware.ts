// src/middleware/rateLimit.middleware.ts
import {ipKeyGenerator, rateLimit} from 'express-rate-limit';
import { env } from '../config/env';
import { HTTP_STATUS } from '../shared/constants/httpStatus.constant';
import { COMMON_MESSAGES } from '../shared/constants/messages.constant';
import { Request, Response } from 'express';
import { createHash } from 'crypto';


export const rateLimitHandler = (req: Request, res: Response) => {
  res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
    success: false,
    message: COMMON_MESSAGES.TOO_MANY_REQUESTS,
    requestId: String(req.id),
    timestamp: new Date().toISOString()
  })
}

// global limiter
export const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const authHeaders = req.headers.authorization;
    if (authHeaders?.startsWith('Bearer ')) {
      return createHash('sha256').update(authHeaders).digest('hex');
    }
    return ipKeyGenerator(req.ip ?? 'unknown');
  },
  handler: rateLimitHandler
})


// auth Limiter
export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return `${ipKeyGenerator(req.ip ?? 'unknown')}:${email}`
  },
  handler: rateLimitHandler
})


