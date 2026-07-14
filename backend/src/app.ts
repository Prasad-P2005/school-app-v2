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
import { rateLimitMiddleware } from './middlewares/rate-limit.middleware.js';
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

  app.use(helmet());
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
  app.use(requestLoggerMiddleware);
  // Better Auth handler must run before JSON body parsing so it can read the raw request body.
  app.all('/api/auth/*splat', toNodeHandler(auth));

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestIdMiddleware);
  app.use(rateLimitMiddleware);
  // Global Better Auth middleware: resolves sessions and sets `req.user` (with role
  // from the ADMIN_EMAILS allowlist) for all subsequent routes — students and admins.
  app.use(authMiddleware);
  app.use('/api/student', studentRoutes);
  app.use('/uploads', express.static(env.UPLOAD_DIR));
  app.use('/api', routes);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}

export default createApp();
