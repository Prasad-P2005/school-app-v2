import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '../errors/app-error.js';

interface ValidationSchemas {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
}

export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const errors: unknown[] = [];

    if (schemas.params) {
      // In Express 5 `req.params` is getter-only, so store validated data on a
      // dedicated field instead of writing it back.
      const result = schemas.params.safeParse(req.params);
      if (result.success) req.validatedParams = result.data;
      else errors.push(...result.error.issues);
    }

    if (schemas.query) {
      // In Express 5 `req.query` is getter-only, so store validated data on a
      // dedicated field instead of writing it back.
      const result = schemas.query.safeParse(req.query);
      if (result.success) req.validatedQuery = result.data;
      else errors.push(...result.error.issues);
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (result.success) req.body = result.data;
      else errors.push(...result.error.issues);
    }

    if (errors.length > 0) {
      throw new ValidationError('Validation failed', errors);
    }

    next();
  };
}
