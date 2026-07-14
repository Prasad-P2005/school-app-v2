import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { practiceController } from '../controllers/practice.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createPracticeSchema, updatePracticeSchema } from '../validators/practice.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), practiceController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), practiceController.getById);
router.post('/', validateRequest({ body: createPracticeSchema }), practiceController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updatePracticeSchema }), practiceController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), practiceController.delete);

export default router;
