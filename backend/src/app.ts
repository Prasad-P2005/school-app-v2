import { toNodeHandler } from 'better-auth/node';
import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { auth } from './auth/auth.js';
import { env } from './config/env.js';
import { authMiddleware } from './middlewares/auth.middleware.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { notFoundMiddleware } from './middlewares/not-found.middleware.js';
import { authRateLimitMiddleware, rateLimitMiddleware } from './middlewares/rate-limit.middleware.js';
import { requestIdMiddleware } from './middlewares/request-id.middleware.js';
import { requestLoggerMiddleware } from './middlewares/request-logger.middleware.js';
import routes from './routes/index.js';
import studentRoutes from './routes/student.routes.js';

function parseCorsOrigins(value: string): string[] {
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

/** emailOTP plugin routes that exist only because the plugin is on. See createApp. */
const DISABLED_AUTH_PATHS = new Set([
  '/api/auth/sign-in/email-otp',
  '/api/auth/email-otp/send-verification-otp',
]);

/**
 * Normalizes a request path before the DISABLED_AUTH_PATHS lookup so the block
 * can't be dodged by a trivially different spelling of the same path: collapses
 * duplicate slashes, lowercases, and strips a trailing slash. This is an exact-
 * match key normalization, not a prefix match — a path that merely starts with a
 * disabled path (e.g. `/api/auth/sign-in/email-otp-extra`) normalizes to itself
 * and still won't be in the Set.
 */
function normalizeAuthPath(path: string): string {
  const collapsed = path.replace(/\/{2,}/g, '/').toLowerCase();
  return collapsed.length > 1 && collapsed.endsWith('/') ? collapsed.slice(0, -1) : collapsed;
}

/** The single path whose failure responses are flattened. Nothing else is touched. */
const CHECK_VERIFICATION_OTP_PATH = '/api/auth/email-otp/check-verification-otp';

/**
 * Error codes that reveal whether an account exists, purely by being different
 * from `INVALID_OTP`:
 *  - USER_NOT_FOUND: thrown before the OTP is even looked at, so one unauthenticated
 *    POST with a garbage code tells an attacker whether an email is registered.
 *  - TOO_MANY_ATTEMPTS: only a registered email can ever reach the attempt ceiling.
 *  - OTP_EXPIRED: only a REGISTERED email can reach it. An unregistered one hits
 *    USER_NOT_FOUND first, because request-password-reset deletes the verification
 *    row for an unknown user rather than leaving one to expire — so seeing this
 *    code at all is a one-bit "this account exists" answer.
 * Deliberately a small allowlist rather than "rewrite every error": a 5xx (dead
 * database) or a VALIDATION_ERROR must still surface as itself, not be masked.
 */
const ENUMERATION_LEAKING_OTP_CODES = new Set(['USER_NOT_FOUND', 'TOO_MANY_ATTEMPTS', 'OTP_EXPIRED']);

/**
 * The one failure shape check-verification-otp is allowed to emit. Copied from what
 * Better Auth's `reset-password` already returns for a bad code (400 + this body),
 * so step 1 and step 3 of the reset flow leak the same amount: nothing.
 */
export const UNIFORM_OTP_FAILURE_STATUS = 400;
export const UNIFORM_OTP_FAILURE_BODY = { message: 'Invalid OTP', code: 'INVALID_OTP' };

/**
 * Rewrites the account-enumerating failures of check-verification-otp into the
 * uniform `INVALID_OTP` response. Success responses are returned untouched (their
 * body is never even read); so are 5xx, redirects and any error code not in the
 * allowlist above.
 *
 * Exported for tests.
 */
export async function uniformizeOtpCheckFailure(response: Response): Promise<Response> {
  // `response.ok` is not enough on its own — only 4xx/5xx carry an error body, and
  // rebuilding a 204/304 with a body would throw.
  if (response.status < 400) return response;

  const raw = await response.text();
  const headers = new Headers(response.headers);
  // The body length may change below, and Node sets it for us either way.
  headers.delete('content-length');

  let code: unknown;
  try {
    code = (JSON.parse(raw) as { code?: unknown }).code;
  } catch {
    code = undefined;
  }

  if (typeof code === 'string' && ENUMERATION_LEAKING_OTP_CODES.has(code)) {
    headers.set('content-type', 'application/json');
    return new Response(JSON.stringify(UNIFORM_OTP_FAILURE_BODY), {
      status: UNIFORM_OTP_FAILURE_STATUS,
      headers,
    });
  }

  // Not a leaking code: replay the original response verbatim (its body stream has
  // already been consumed, so it has to be rebuilt).
  return new Response(raw, { status: response.status, statusText: response.statusText, headers });
}

/**
 * Better Auth's request handler with the enumeration rewrite applied to exactly one
 * path. Everything else — including the rest of the reset flow — is passed straight
 * through, same object, untouched.
 */
async function handleAuthRequest(request: Request): Promise<Response> {
  const response = await auth.handler(request);
  if (normalizeAuthPath(new URL(request.url).pathname) !== CHECK_VERIFICATION_OTP_PATH) {
    return response;
  }
  return uniformizeOtpCheckFailure(response);
}

export function createApp() {
  const app = express();
  const corsOrigins = parseCorsOrigins(env.CORS_ORIGIN);
  const allowAnyCorsOrigin = corsOrigins.length === 0 || corsOrigins.includes('*');
  if (env.NODE_ENV === 'production' && allowAnyCorsOrigin) {
    throw new Error('CORS_ORIGIN must list explicit origins in production.');
  }

  // Trust the first proxy hop (TLS terminator / load balancer) so Secure cookies
  // are emitted and `req.ip`/`X-Forwarded-For` reflect the real client — needed
  // for correct rate limiting and cookie behaviour behind a proxy in production.
  if (env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      // Enforce HTTPS for a year (with subdomains) in production only; harmless
      // to omit locally where TLS isn't used.
      hsts: env.NODE_ENV === 'production' ? { maxAge: 31_536_000, includeSubDomains: true, preload: true } : false,
      // Pure JSON/media API: allow cross-origin consumption of responses (e.g. a
      // separate web/admin origin) rather than helmet's same-origin default.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(compression());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowAnyCorsOrigin || corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    }),
  );
  // Establish a single request id first so pino-http, the x-request-id response
  // header and the error middleware all agree on one id.
  app.use(requestIdMiddleware);
  app.use(requestLoggerMiddleware);
  // Strict brute-force guard on the auth endpoints, mounted BEFORE the Better
  // Auth handler so login/signup/password traffic is actually throttled.
  app.use('/api/auth', authRateLimitMiddleware);
  // The emailOTP plugin is enabled only for password reset, but it also mounts
  // passwordless sign-in routes. Those would let anyone with inbox access sign in
  // without a password, widening the auth surface beyond what was asked for, so
  // they are closed here rather than left exposed and unused.
  //
  // NOTE: this blocklist is defence in depth, NOT the security boundary. The plugin
  // also mounts /email-otp/verify-email, /email-otp/request-email-change,
  // /email-otp/change-email and the deprecated /forget-password/email-otp alias,
  // none of which are listed here. What actually keeps those inert is the
  // `type !== 'forget-password'` guard in createSendVerificationOTP (auth/auth.ts):
  // no OTP of any other type is ever delivered. Read that comment before touching
  // either place.
  app.use((req, res, next) => {
    if (DISABLED_AUTH_PATHS.has(normalizeAuthPath(req.path))) {
      res.status(404).json({ success: false, message: 'Not found', errors: [] });
      return;
    }
    next();
  });
  // Better Auth handler must run before JSON body parsing so it can read the raw request body.
  app.all('/api/auth/*splat', toNodeHandler(handleAuthRequest));

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  // Global Better Auth middleware: resolves sessions and sets `req.user` (with role
  // from the database `admins` allowlist) for all subsequent routes — students and admins.
  app.use(authMiddleware);
  // After `authMiddleware`, so the limiter can key on the user id rather than the
  // IP — a school shares one NAT address (see rate-limit.middleware.ts).
  app.use(rateLimitMiddleware);
  app.use('/api/student', studentRoutes);
  app.use('/api', routes);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}

export default createApp();
