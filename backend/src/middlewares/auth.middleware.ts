import type { NextFunction, Request, Response } from 'express';
import { fromNodeHeaders } from 'better-auth/node';

import { auth } from '../auth/auth.js';
import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { admins } from '../db/schema/index.js';
import { ROLES } from '../constants/roles.js';
import { asyncHandler } from '../utils/async-handler.js';

/**
 * Global authentication middleware backed by Better Auth.
 *
 * If an `Authorization` (Bearer) or `Cookie` header is present, the Better Auth
 * session is resolved and attached to `req.user` with a role derived from the
 * database `admins` allowlist (active row → `ADMIN`, everyone else → `STUDENT`).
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
    const email = session.user.email.trim().toLowerCase();
    const [admin] = await db.select({ email: admins.email }).from(admins).where(and(eq(admins.email, email), eq(admins.active, true))).limit(1);
    const role = admin ? ROLES.ADMIN : ROLES.STUDENT;
    req.user = { id: session.user.id, email: session.user.email, role };
  }
  next();
});
