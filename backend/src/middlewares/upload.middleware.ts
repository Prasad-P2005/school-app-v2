import type { Request } from 'express';
import multer from 'multer';

import { env } from '../config/env.js';

// Only media uploads are supported (they are streamed to Cloudinary). Anything
// outside these families (e.g. executables, archives, arbitrary documents) is
// rejected before it is buffered into memory.
const ALLOWED_MIME_PREFIXES = ['image/', 'video/', 'audio/'] as const;

export function isAllowedUploadMimetype(mimetype: string): boolean {
  return ALLOWED_MIME_PREFIXES.some((prefix) => mimetype.startsWith(prefix));
}

function fileFilter(
  _req: Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback,
): void {
  if (isAllowedUploadMimetype(file.mimetype)) {
    callback(null, true);
    return;
  }
  // Rejected with a clear, mapped error (handled in error.middleware.ts as 400).
  callback(new Error(`Unsupported file type: ${file.mimetype}. Only image, video and audio uploads are allowed.`));
}

/**
 * Multer middleware using in-memory storage so file buffers can be streamed
 * directly to Cloudinary (no local disk writes). Only images, videos and audio
 * are accepted, up to `UPLOAD_MAX_FILE_SIZE_MB` (default 25 MB).
 */
export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.UPLOAD_MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter,
});
