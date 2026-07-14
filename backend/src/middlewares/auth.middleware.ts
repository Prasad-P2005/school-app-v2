import type { NextFunction, Request, Response } from 'express';
import { fromNodeHeaders } from 'better-auth/node';

import { auth, isAdminEmail } from '../auth/auth.js';
import { ROLES } from '../constants/roles.js';
import { asyncHandler } from '../utils/async-handler.js';

/**
 * Global authentication middleware backed by Better Auth.
 *
 * If an `Authorization` (Bearer) or `Cookie` header is present, the Better Auth
 * session is resolved and attached to `req.user` with a role derived from the
 * `ADMIN_EMAILS` allowlist (admins → `ADMIN`, everyone else → `STUDENT`).
 * Requests without auth headers are left anonymous (`req.user` undefined) so
 * public routes and the Better Auth handler itself continue to work. This
 * replaces the legacy JWT middleware.
 */
export const authMiddleware = asyncHandler(async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  const hasAuthHeader = Boolean(req.header('authorization') || req.header('cookie'));
  if (!hasAuthHeader) {
    next();
    return;
  }

  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (session) {
    const role = isAdminEmail(session.user.email) ? ROLES.ADMIN : ROLES.STUDENT;
    req.user = { id: session.user.id, email: session.user.email, role };
  }
  next();
});
