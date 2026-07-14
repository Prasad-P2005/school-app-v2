import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { optionController } from '../controllers/option.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createOptionSchema, updateOptionSchema } from '../validators/option.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), optionController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), optionController.getById);
router.post('/', validateRequest({ body: createOptionSchema }), optionController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateOptionSchema }), optionController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), optionController.delete);

export default router;
