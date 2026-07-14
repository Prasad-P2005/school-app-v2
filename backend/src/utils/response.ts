import type { Response } from 'express';

export function sendSuccess<T>(res: Response, message: string, data: T, statusCode = 200): Response {
  return res.status(statusCode).json({ success: true, message, data });
}

export function sendError(res: Response, message: string, errors: unknown[] = [], statusCode = 500): Response {
  return res.status(statusCode).json({ success: false, message, errors });
}
