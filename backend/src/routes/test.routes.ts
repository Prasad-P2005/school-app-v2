import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { testController } from '../controllers/test.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createTestSchema, updateTestSchema } from '../validators/test.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), testController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), testController.getById);
router.post('/', validateRequest({ body: createTestSchema }), testController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateTestSchema }), testController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), testController.delete);

export default router;
