import type { Request, Response } from 'express';

import { UnauthorizedError } from '../errors/app-error.js';
import { studentService } from '../services/student.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/response.js';

/**
 * Returns the authenticated admin's profile. Admins are Better Auth users whose
 * email is in `ADMIN_EMAILS`; their record lives in the same `user` table as
 * students, so we reuse the student service to fetch it.
 */
export const me = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const admin = await studentService.getMe(req.user.id);
  sendSuccess(res, 'Admin profile fetched', admin);
});
