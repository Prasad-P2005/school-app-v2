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
  // Better Auth handler must run before JSON body parsing so it can read the raw request body.
  app.all('/api/auth/*splat', toNodeHandler(auth));

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(rateLimitMiddleware);
  // Global Better Auth middleware: resolves sessions and sets `req.user` (with role
  // from the ADMIN_EMAILS allowlist) for all subsequent routes — students and admins.
  app.use(authMiddleware);
  app.use('/api/student', studentRoutes);
  app.use('/api', routes);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}

export default createApp();
