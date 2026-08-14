import type { Request, Response } from 'express';

import { UnauthorizedError } from '../errors/app-error.js';
import { adminService } from '../services/admin.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/response.js';

/**
 * Returns the authenticated admin's profile. Admins are Better Auth users whose
 * email has an active row in the database-backed admins allowlist.
 */
export const me = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  sendSuccess(res, 'Admin profile fetched', { id: req.user.id, email: req.user.email, role: req.user.role });
});

/** Returns the full student roster for the admin app. */
export const listStudents = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const items = await adminService.listStudents();
  sendSuccess(res, 'Students fetched', { items });
});
