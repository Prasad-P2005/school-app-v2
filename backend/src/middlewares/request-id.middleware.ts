import type { NextFunction, Request, Response } from 'express';
import { createRequestId } from '../utils/request-id.js';

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const requestId = req.header('x-request-id') ?? createRequestId();
  req.id = requestId;
  res.setHeader('x-request-id', requestId);
  next();
}
