import type { Request, Response } from 'express';

import { ValidationError } from '../errors/app-error.js';
import { cloudinaryStorageService } from '../storage/storage-service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/response.js';

/**
 * Generic media upload to Cloudinary. Accepts images, videos and audio via a
 * `multipart/form-data` `file` field and returns the Cloudinary public URL.
 */
export const uploadMedia = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.file) throw new ValidationError('File is required');
  const file = await cloudinaryStorageService.upload(req.file, 'student-app/uploads');
  sendSuccess(res, 'File uploaded', file, 201);
});

