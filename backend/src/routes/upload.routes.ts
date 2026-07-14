import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { uploadMedia } from '../controllers/upload.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { uploadMiddleware } from '../middlewares/upload.middleware.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
// Generic media upload → returns a Cloudinary URL (images, videos, audio).
router.post('/images', uploadMiddleware.single('file'), uploadMedia);
router.post('/media', uploadMiddleware.single('file'), uploadMedia);

export default router;


