import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { uploadMedia, uploadSignature } from '../controllers/upload.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { uploadMiddleware } from '../middlewares/upload.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { uploadSignatureSchema } from '../validators/upload.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));

// Generic media upload → returns a Cloudinary URL (images, videos, audio).
// `/images` is kept as a legacy alias of `/media`; both share one handler and
// one middleware chain (no duplication).
router.post(['/media', '/images'], uploadMiddleware.single('file'), uploadMedia);

// Signed ticket for direct-to-Cloudinary uploads (large videos).
router.post('/signature', validateRequest({ body: uploadSignatureSchema }), uploadSignature);

export default router;
