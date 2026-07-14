import type { ErrorRequestHandler } from 'express';
import { logger } from '../config/logger.js';
import { AppError } from '../errors/app-error.js';
import { sendError } from '../utils/response.js';

export const errorMiddleware: ErrorRequestHandler = (error, req, res, _next) => {
  const appError = error instanceof AppError ? error : new AppError('Internal server error');
  const logContext = {
    err: error,
    requestId: req.id,
    path: req.originalUrl,
    method: req.method,
    statusCode: appError.statusCode,
  };

  // 5xx are real failures (log with stack); 4xx are client errors (warn, less noisy).
  if (appError.statusCode >= 500) {
    logger.error(logContext, appError.message);
  } else {
    logger.warn(logContext, appError.message);
  }

  sendError(res, appError.message, appError.errors, appError.statusCode);
};
