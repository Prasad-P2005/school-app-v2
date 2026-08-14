import { Router } from 'express';

import { ROLES } from '../constants/roles.js';
import { listStudents, me } from '../controllers/admin.controller.js';
import * as adminContentController from '../controllers/admin-content.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema } from '../validators/common.validators.js';

const router = Router();

// Admin auth is handled by Better Auth (`/api/auth/*`); these routes expose
// admin profile info and are protected by the ADMIN role allowlist.
router.get('/me', authorizeRoles(ROLES.ADMIN), me);
router.get('/students', authorizeRoles(ROLES.ADMIN), listStudents);

// Content reads for the admin app. Same service methods (and therefore the same
// response shapes) as the student read endpoints, so the admin app previews
// content exactly as students see it — without the student-only gates.
const content = Router();
content.get('/standards/:id/subjects', validateRequest({ params: idParamsSchema }), adminContentController.listSubjects);
content.get('/subjects/:id/chapters', validateRequest({ params: idParamsSchema }), adminContentController.listChapters);
content.get('/chapters/:id', validateRequest({ params: idParamsSchema }), adminContentController.getChapterDetail);
content.get('/topics/:id', validateRequest({ params: idParamsSchema }), adminContentController.getTopicDetail);
content.get('/tests/:id', validateRequest({ params: idParamsSchema }), adminContentController.getTestDetail);
content.get('/practices/:id', validateRequest({ params: idParamsSchema }), adminContentController.getPracticeDetail);
router.use('/', authorizeRoles(ROLES.ADMIN), content);

export default router;
