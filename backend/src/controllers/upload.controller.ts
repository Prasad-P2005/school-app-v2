import type { Request, Response } from 'express';

import { cloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { ValidationError } from '../errors/app-error.js';
import { cloudinaryStorageService } from '../storage/storage-service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/response.js';

/** All uploads land in one folder so bulk cleanup/audits stay simple. */
const UPLOAD_FOLDER = 'student-app/uploads';

function requireCloudinaryConfig(): void {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new ValidationError(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.',
    );
  }
}

/**
 * Generic media upload to Cloudinary. Accepts images, videos and audio via a
 * `multipart/form-data` `file` field and returns the Cloudinary public URL.
 */
export const uploadMedia = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.file) throw new ValidationError('File is required');
  const file = await cloudinaryStorageService.upload(req.file, UPLOAD_FOLDER);
  sendSuccess(res, 'File uploaded', file, 201);
});

/**
 * Issues a signed upload ticket so the client can upload large files (videos)
 * DIRECTLY to Cloudinary, bypassing this server's in-memory multipart buffer
 * and its file-size cap. The folder is server-chosen and part of the signed
 * params, so a client cannot redirect uploads into an arbitrary folder. The
 * client then POSTs the file with `api_key`, `timestamp`, `folder` and
 * `signature` to `uploadUrl` and stores the returned `secure_url`/`public_id`.
 */
export const uploadSignature = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  requireCloudinaryConfig();
  const { resourceType } = req.body as { resourceType: 'video' | 'image' };

  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    { folder: UPLOAD_FOLDER, timestamp },
    env.CLOUDINARY_API_SECRET as string,
  );

  sendSuccess(res, 'Upload signature created', {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    folder: UPLOAD_FOLDER,
    signature,
    resourceType,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
  });
});
