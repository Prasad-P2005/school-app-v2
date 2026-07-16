import type { NextFunction, Request, Response } from 'express';
import type { Role } from '../constants/roles.js';
import { ForbiddenError } from '../errors/app-error.js';
import { requireAuth } from './require-auth.middleware.js';

/**
 * Requires an authenticated user with one of the given roles. Delegates the
 * "is there a signed-in user?" check to `requireAuth` so both middlewares share
 * one convention for the unauthenticated case (401), then enforces the role (403).
 */
export function authorizeRoles(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    requireAuth(req, res, () => {
      // requireAuth guarantees req.user is set once it calls next().
      if (!roles.includes(req.user!.role)) {
        throw new ForbiddenError('Insufficient permissions');
      }
      next();
    });
  };
}
