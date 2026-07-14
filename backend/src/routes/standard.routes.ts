import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { standardController } from '../controllers/standard.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createStandardSchema, updateStandardSchema } from '../validators/standard.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), standardController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), standardController.getById);
router.post('/', validateRequest({ body: createStandardSchema }), standardController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateStandardSchema }), standardController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), standardController.delete);

export default router;
