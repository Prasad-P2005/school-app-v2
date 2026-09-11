import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { lessonStepItemController } from '../controllers/lesson-step-item.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createLessonStepItemSchema, updateLessonStepItemSchema } from '../validators/lesson-step-item.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), lessonStepItemController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), lessonStepItemController.getById);
router.post('/', validateRequest({ body: createLessonStepItemSchema }), lessonStepItemController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateLessonStepItemSchema }), lessonStepItemController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), lessonStepItemController.delete);

export default router;
