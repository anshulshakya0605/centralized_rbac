// src/shared/utils/asyncHandler.ts
import { Request, Response, NextFunction } from 'express';

type AsyncController = (
  req: Request<any, any, any, any>,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

export const asyncHandler = (fn: AsyncController) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};