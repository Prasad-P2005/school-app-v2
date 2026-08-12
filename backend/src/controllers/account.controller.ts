import type { Request, Response } from 'express';
import { and, eq, isNotNull } from 'drizzle-orm';
import { fromNodeHeaders } from 'better-auth/node';

import { auth } from '../auth/auth.js';
import { db } from '../db/index.js';
import { account } from '../db/schema/index.js';
import { UnauthorizedError, ValidationError } from '../errors/app-error.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/response.js';

function toAppError(error: unknown): ValidationError {
  const apiError = error as {
    statusCode?: number;
    message?: string;
    body?: { code?: string; message?: string };
  };

  const message = apiError?.body?.message ?? apiError?.message ?? 'Could not update password.';
  return new ValidationError(message, apiError?.body ? [{ code: apiError.body.code }] : []);
}

async function findCredentialAccount(userId: string) {
  const [credential] = await db
    .select({ id: account.id, password: account.password })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, 'credential'), isNotNull(account.password)))
    .limit(1);

  return credential;
}

export const getPasswordStatus = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');

  const credential = await findCredentialAccount(req.user.id);
  sendSuccess(res, 'Password status fetched', { hasPassword: Boolean(credential) });
});

export const setPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');

  try {
    await auth.api.setPassword({
      body: { newPassword: req.body.newPassword as string },
      headers: fromNodeHeaders(req.headers),
    });
  } catch (error) {
    throw toAppError(error);
  }

  sendSuccess(res, 'Password set', { hasPassword: true });
});

export const changePassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');

  try {
    await auth.api.changePassword({
      body: {
        currentPassword: req.body.currentPassword as string,
        newPassword: req.body.newPassword as string,
        revokeOtherSessions: false,
      },
      headers: fromNodeHeaders(req.headers),
    });
  } catch (error) {
    throw toAppError(error);
  }

  sendSuccess(res, 'Password changed', { hasPassword: true });
});
