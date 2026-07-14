import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { topicController, uploadTopicImage, uploadTopicVideo } from '../controllers/topic.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { uploadMiddleware } from '../middlewares/upload.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createTopicSchema, updateTopicSchema } from '../validators/topic.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), topicController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), topicController.getById);
router.post('/', validateRequest({ body: createTopicSchema }), topicController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateTopicSchema }), topicController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), topicController.delete);

// Direct file uploads → backend uploads to Cloudinary and stores the URL, so the
// admin never has to paste a URL. Image creates a topic_images record; video/audio
// sets the topic's videoUrl. displayOrder is auto-calculated when omitted.
router.post(
  '/:id/images/upload',
  validateRequest({ params: idParamsSchema }),
  uploadMiddleware.single('file'),
  uploadTopicImage,
);
router.post(
  '/:id/video/upload',
  validateRequest({ params: idParamsSchema }),
  uploadMiddleware.single('file'),
  uploadTopicVideo,
);

export default router;
