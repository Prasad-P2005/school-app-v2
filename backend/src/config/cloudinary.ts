import { v2 as cloudinary } from 'cloudinary';

import { env } from './env.js';

/**
 * Configures the Cloudinary SDK when credentials are present. Uploads will fail
 * with a clear error at request time if Cloudinary is not configured.
 */
if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export { cloudinary };
