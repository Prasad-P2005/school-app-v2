import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { topicImageController } from '../controllers/topic-image.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createTopicImageSchema, updateTopicImageSchema } from '../validators/topic-image.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), topicImageController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), topicImageController.getById);
router.post('/', validateRequest({ body: createTopicImageSchema }), topicImageController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateTopicImageSchema }), topicImageController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), topicImageController.delete);

export default router;
