import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { activityController } from '../controllers/activity.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createActivitySchema, updateActivitySchema } from '../validators/activity.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), activityController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), activityController.getById);
router.post('/', validateRequest({ body: createActivitySchema }), activityController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateActivitySchema }), activityController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), activityController.delete);

export default router;
