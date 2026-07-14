import multer from 'multer';

import { env } from '../config/env.js';

/**
 * Multer middleware using in-memory storage so file buffers can be streamed
 * directly to Cloudinary (no local disk writes). Supports images, videos and
 * audio up to `UPLOAD_MAX_FILE_SIZE_MB` (default 100 MB).
 */
export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.UPLOAD_MAX_FILE_SIZE_MB * 1024 * 1024 },
});

