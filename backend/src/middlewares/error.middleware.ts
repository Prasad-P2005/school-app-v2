import type { ErrorRequestHandler } from 'express';
import { MulterError } from 'multer';
import { logger } from '../config/logger.js';
import { AppError } from '../errors/app-error.js';
import { sendError } from '../utils/response.js';

const GENERIC_5XX_MESSAGE = 'Internal server error';

/**
 * Translates a multer error into an operational AppError so upload failures are
 * returned as clean 4xx/413 responses instead of a generic 500.
 */
function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  if (error instanceof MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return new AppError('Uploaded file exceeds the maximum allowed size', 413);
    }
    // Other multer errors (too many files, unexpected field, etc.) are client
    // input problems → 400.
    return new AppError(error.message, 400);
  }

  // fileFilter rejections surface as a plain Error with our message; treat any
  // non-AppError with a message that looks like an upload rejection as a 400.
  if (error instanceof Error && error.message.startsWith('Unsupported file type')) {
    return new AppError(error.message, 400);
  }

  return new AppError(GENERIC_5XX_MESSAGE);
}

export const errorMiddleware: ErrorRequestHandler = (error, req, res, _next) => {
  const appError = toAppError(error);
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
    // Never leak internal/library error details to the client on a 5xx — the
    // full message + stack stays in the logs above.
    sendError(res, GENERIC_5XX_MESSAGE, [], appError.statusCode);
    return;
  }

  logger.warn(logContext, appError.message);
  sendError(res, appError.message, appError.errors, appError.statusCode);
};
