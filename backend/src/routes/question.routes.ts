import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { questionController } from '../controllers/question.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createQuestionSchema, updateQuestionSchema } from '../validators/question.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), questionController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), questionController.getById);
router.post('/', validateRequest({ body: createQuestionSchema }), questionController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateQuestionSchema }), questionController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), questionController.delete);

export default router;
