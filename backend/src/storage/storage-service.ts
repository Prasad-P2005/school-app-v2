import type { UploadApiResponse } from 'cloudinary';

import { cloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { ValidationError } from '../errors/app-error.js';

export interface StoredFile {
  url: string;
  publicId: string;
  resourceType: string;
  mimetype: string;
  size: number;
}

/**
 * Maps a validated, allowlisted mimetype to a Cloudinary resource_type.
 * Cloudinary groups audio under the "video" resource type, so audio/* maps to
 * "video". Unexpected/unsupported types are rejected rather than falling back to
 * Cloudinary's permissive 'auto' — we never let the client's mimetype pick an
 * arbitrary resource type. The upload middleware already allowlists these
 * families; this is defence-in-depth for any caller of the storage service.
 */
function resourceTypeFor(mimetype: string): 'image' | 'video' {
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype.startsWith('video/') || mimetype.startsWith('audio/')) return 'video';
  throw new ValidationError(
    `Unsupported file type: ${mimetype}. Only image, video and audio uploads are allowed.`,
  );
}

/**
 * Uploads files to Cloudinary and returns the resulting public URL. Replaces the
 * previous local-disk storage; the admin never handles URLs — they upload a file
 * and the backend stores the Cloudinary URL in the database.
 */
export class CloudinaryStorageService {
  async upload(file: Express.Multer.File, folder: string): Promise<StoredFile> {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      throw new ValidationError(
        'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.',
      );
    }
    if (!file.buffer) {
      throw new ValidationError('File buffer is missing');
    }

    const resourceType = resourceTypeFor(file.mimetype);
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: resourceType, folder, unique_filename: true },
        (error, response) => {
          if (error) reject(error);
          else if (response) resolve(response);
          else reject(new Error('Cloudinary upload returned no result'));
        },
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      mimetype: file.mimetype,
      size: result.bytes,
    };
  }

  /**
   * Deletes an asset from Cloudinary by its public_id. Useful when a record is
   * removed and you want to keep storage tidy.
   */
  async delete(publicId: string, resourceType: 'image' | 'video' | 'raw' = 'image'): Promise<void> {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }
}

export const cloudinaryStorageService = new CloudinaryStorageService();

