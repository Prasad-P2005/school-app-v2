import pino from 'pino';
import { env } from './env.js';

const isDev = env.NODE_ENV !== 'production';

const loggerOptions: pino.LoggerOptions = {
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'password',
      '*.password',
      '*.token',
      'err.clientHeaders',
    ],
    censor: '[REDACTED]',
  },
};

// Development: colorized, human-readable output via `pino-pretty`, loaded lazily
// through a transport worker so it stays a dev-only runtime dependency.
// Production: default newline-delimited JSON so logs stay machine-parseable.
export const logger = isDev
  ? pino(
      loggerOptions,
      pino.transport({
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:HH:MM:ss.l',
          ignore: 'pid,hostname',
          singleLine: true,
        },
      }),
    )
  : pino(loggerOptions);
