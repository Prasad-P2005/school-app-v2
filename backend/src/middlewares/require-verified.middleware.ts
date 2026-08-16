import type { NextFunction, Request, Response } from 'express';

import { ROLES } from '../constants/roles.js';
import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';
import { parentRepository } from '../repositories/parent.repository.js';
import { asyncHandler } from '../utils/async-handler.js';

/**
 * Blocks content routes until onboarding is complete (parent email verified).
 * Returns 403 so the client can route the student back into the wizard.
 *
 * An admin is exempt. The gate exists so a child's account is tied to a
 * verified parent, which is meaningless for a staff account: an admin has no
 * parent, so `parentDetails` never exists for them and this check could never
 * pass. Without the exemption an admin can sign into the students app but sees
 * a 403 on every screen — no content, and no route out of the wizard, because
 * the OTP step refuses to mail a code to an address that was never collected.
 * Admins are already trusted with the write side of this content; reading it as
 * a child does grants them nothing new.
 */
export const requireVerified = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) throw new UnauthorizedError('Authentication required');
    if (req.user.role === ROLES.ADMIN) {
      next();
      return;
    }
    const verified = await parentRepository.isVerified(req.user.id);
    if (!verified) throw new ForbiddenError('Complete onboarding to access content', [{ code: 'ONBOARDING_INCOMPLETE' }]);
    next();
  },
);
