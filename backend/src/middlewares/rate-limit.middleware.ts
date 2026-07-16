import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * Global API rate limiter. Applied to all routes as a broad abuse guard.
 */
export const rateLimitMiddleware = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict, dedicated limiter for the authentication endpoints (`/api/auth/*`):
 * login, signup, password reset, etc. Much tighter than the global limiter to
 * blunt credential-stuffing / brute-force attacks. Must be mounted BEFORE the
 * Better Auth handler so auth traffic is actually throttled.
 */
export const authRateLimitMiddleware = rateLimit({
  windowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts, please try again later.', errors: [] },
});
