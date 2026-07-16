import type { Request } from 'express';
import { pinoHttp } from 'pino-http';
import { logger } from '../config/logger.js';
import { createRequestId } from '../utils/request-id.js';

export const requestLoggerMiddleware = pinoHttp({
  logger,
  // `requestIdMiddleware` runs first and sets `req.id` + the `x-request-id`
  // response header. Reuse that same id here so logs, the response header and
  // the error middleware all reference one consistent request id.
  genReqId: (req: Request) => req.id ?? req.headers['x-request-id']?.toString() ?? createRequestId(),
  customLogLevel: (_req, res, error) => {
    if (error) return 'error';
    if (res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  customSuccessMessage: (req, res, responseTime) =>
    `${req.method} ${req.url} → ${res.statusCode} ${responseTime}ms`,
  customErrorMessage: (req, res, error) =>
    `${req.method} ${req.url} → ${res.statusCode} ${error.message}`,
  // Keep each request log to a single tidy line: just the request id, no full
  // req/res object dumps or redundant responseTime field (it's in the message).
  customSuccessObject: (req) => ({ requestId: req.id }),
  customErrorObject: (req) => ({ requestId: req.id }),
});
