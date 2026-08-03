import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * Global API rate limiter. Applied to all routes as a broad abuse guard.
 *
 * Keyed by **user id** when the request is authenticated, falling back to the
 * client IP for anonymous traffic. Keying on IP alone is wrong for this app in
 * two directions: a whole school sits behind one NAT address, so one busy
 * student would throttle every classmate; and a signed-in client that opens
 * several screens legitimately spends several requests each time.
 *
 * This runs AFTER `authMiddleware` in `app.ts` for that reason — the session has
 * to be resolved before there is a user id to key on.
 */
export const rateLimitMiddleware = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? `user:${req.user.id}` : `ip:${req.ip ?? 'unknown'}`),
  // Same envelope as every other error the API returns, so the client can read
  // the message instead of falling back to "something went wrong".
  message: { success: false, message: 'Too many requests. Please slow down and try again.', errors: [] },
});

/**
 * Strict, dedicated limiter for the authentication endpoints (`/api/auth/*`):
 * login, signup, password reset, etc. Much tighter than the global limiter to
 * blunt credential-stuffing / brute-force attacks. Must be mounted BEFORE the
 * Better Auth handler so auth traffic is actually throttled.
 *
 * Stays keyed on IP: these requests are unauthenticated by definition, and the
 * attack this blunts is exactly someone trying many identities from one source.
 */
export const authRateLimitMiddleware = rateLimit({
  windowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts, please try again later.', errors: [] },
});
