import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { lessonStepController } from '../controllers/lesson-step.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createLessonStepSchema, updateLessonStepSchema } from '../validators/lesson-step.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), lessonStepController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), lessonStepController.getById);
router.post('/', validateRequest({ body: createLessonStepSchema }), lessonStepController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateLessonStepSchema }), lessonStepController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), lessonStepController.delete);

export default router;
