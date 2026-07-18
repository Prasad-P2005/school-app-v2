import type { NextFunction, Request, Response } from 'express';

import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';
import { parentRepository } from '../repositories/parent.repository.js';
import { asyncHandler } from '../utils/async-handler.js';

/**
 * Blocks content routes until onboarding is complete (parent email verified).
 * Returns 403 so the client can route the student back into the wizard.
 */
export const requireVerified = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) throw new UnauthorizedError('Authentication required');
    const verified = await parentRepository.isVerified(req.user.id);
    if (!verified) throw new ForbiddenError('Complete onboarding to access content', [{ code: 'ONBOARDING_INCOMPLETE' }]);
    next();
  },
);
