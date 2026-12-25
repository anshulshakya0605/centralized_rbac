import { NextFunction, Request, Response } from "express";
import { HTTP_STATUS } from "../shared/constants/httpStatus.constant";
import { AUTH_MESSAGES, COMMON_MESSAGES } from "../shared/constants/messages.constant";
import { AppError } from "../utils/app.error";
import { ZodError } from "zod";
import { logger } from "../config/logger";
import { env } from "../config/env";



export const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message: string = COMMON_MESSAGES.INTERNAL_ERROR;
  let errorCode: string | undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorCode = err.errorCode;
  } else if (err instanceof ZodError) {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = err.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join(', ');
    errorCode = 'VALIDATION_ERROR';
  } else if (err?.name === 'CastError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = `Invalid ${err.path}: ${err.value}`;
    errorCode = 'INVALID_ID';
  } else if (err?.code === 11000) {
    statusCode = HTTP_STATUS.CONFLICT;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for ${field}`;
    errorCode = 'DUPLICATE_KEY';
  } else if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = AUTH_MESSAGES.INVALID_TOKEN;
    errorCode = 'INVALID_TOKEN';
  }

  logger.error({ err, requestId: String(req.id), statusCode }, message);

  res.status(statusCode).json({
    success: false,
    message,
    ...(errorCode && { errorCode }),
    requestId: String(req.id),
    timestamp: new Date().toISOString(),
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};