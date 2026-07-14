import type { NextFunction, Request, Response } from 'express';

import { UnauthorizedError } from '../errors/app-error.js';

/**
 * Requires that the global `authMiddleware` has attached an authenticated
 * `req.user`. Used by routes that need any signed-in user (students and admins
 * alike). Role-specific access is enforced separately via `authorizeRoles`.
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }
  next();
}