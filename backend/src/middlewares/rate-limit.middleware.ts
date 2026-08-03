import type { RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * Rate limiting is enforced in **production only**.
 *
 * Outside production both limiters below become pass-throughs: a dev/test run
 * hammers the API from one address (hot reload, seed scripts, a tester replaying
 * the same OTP flow a dozen times), and the auth limiter's default of 10
 * requests per 15 minutes locks the tester out of their own machine long before
 * it protects anything. Nothing about the limits themselves changed — they are
 * simply not mounted when `NODE_ENV` is `development` or `test`.
 *
 * Deliberately keyed off `NODE_ENV` and nothing else: there is no env switch to
 * turn this off in production, so a stray flag in a deployment can never leave
 * the auth endpoints unprotected.
 */
const enforced = env.NODE_ENV === 'production';

/** Stands in for a limiter when limiting is off. */
const passthrough: RequestHandler = (_req, _res, next) => {
  next();
};

if (!enforced) {
  // Loud on every boot, like the fixed-OTP banner: an unthrottled API is fine on
  // a laptop and a brute-force target anywhere else.
  // eslint-disable-next-line no-console
  console.warn(
    `[rate-limit] DISABLED (NODE_ENV=${env.NODE_ENV}): the API and the auth endpoints ` +
      `accept unlimited requests. Limits apply automatically when NODE_ENV=production.`,
  );
}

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
export const rateLimitMiddleware: RequestHandler = enforced
  ? rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: env.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => (req.user ? `user:${req.user.id}` : `ip:${req.ip ?? 'unknown'}`),
      // Same envelope as every other error the API returns, so the client can read
      // the message instead of falling back to "something went wrong".
      message: { success: false, message: 'Too many requests. Please slow down and try again.', errors: [] },
    })
  : passthrough;

/**
 * Strict, dedicated limiter for the authentication endpoints (`/api/auth/*`):
 * login, signup, password reset, etc. Much tighter than the global limiter to
 * blunt credential-stuffing / brute-force attacks. Must be mounted BEFORE the
 * Better Auth handler so auth traffic is actually throttled.
 *
 * Stays keyed on IP: these requests are unauthenticated by definition, and the
 * attack this blunts is exactly someone trying many identities from one source.
 */
export const authRateLimitMiddleware: RequestHandler = enforced
  ? rateLimit({
      windowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
      max: env.AUTH_RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, message: 'Too many authentication attempts, please try again later.', errors: [] },
    })
  : passthrough;
