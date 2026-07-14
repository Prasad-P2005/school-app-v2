import type { NextFunction, Request, Response } from 'express';
import type { Role } from '../constants/roles.js';
import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';

export function authorizeRoles(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError('Insufficient permissions');
    }

    next();
  };
}
