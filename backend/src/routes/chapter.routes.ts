import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { chapterController } from '../controllers/chapter.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createChapterSchema, updateChapterSchema } from '../validators/chapter.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), chapterController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), chapterController.getById);
router.post('/', validateRequest({ body: createChapterSchema }), chapterController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateChapterSchema }), chapterController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), chapterController.delete);

export default router;
