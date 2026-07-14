import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { subjectController } from '../controllers/subject.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createSubjectSchema, updateSubjectSchema } from '../validators/subject.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), subjectController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), subjectController.getById);
router.post('/', validateRequest({ body: createSubjectSchema }), subjectController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateSubjectSchema }), subjectController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), subjectController.delete);

export default router;
