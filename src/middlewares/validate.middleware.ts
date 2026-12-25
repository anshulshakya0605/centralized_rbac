import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";


interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export const validate = (schemas: ValidationSchemas) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (schemas.body) {
      req.body = await schemas.body.parseAsync(req.body);
    }
    if (schemas.params) {
      await schemas.params.parseAsync(req.params);
    }
    if (schemas.query) {
      await schemas.query.parseAsync(req.query);
    }
    next();
  };
};