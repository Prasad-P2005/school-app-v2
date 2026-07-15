import { Router } from 'express';

import { requireAuth } from '../middlewares/require-auth.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema } from '../validators/common.validators.js';
import { setStandardSchema, submitTestSchema } from '../validators/student.validator.js';
import * as studentController from '../controllers/student.controller.js';

const router = Router();

// Every student endpoint requires an authenticated Better Auth session.
router.use(requireAuth);

router.get('/standards', studentController.listStandards);
router.get('/standards/:id/subjects', validateRequest({ params: idParamsSchema }), studentController.listSubjects);
router.get('/subjects/:id/chapters', validateRequest({ params: idParamsSchema }), studentController.listChapters);
router.get('/chapters/:id', validateRequest({ params: idParamsSchema }), studentController.getChapterDetail);
router.get('/topics/:id', validateRequest({ params: idParamsSchema }), studentController.getTopicDetail);
router.get('/tests/:id', validateRequest({ params: idParamsSchema }), studentController.getTestDetail);
router.post('/tests/:id/submit', validateRequest({ params: idParamsSchema, body: submitTestSchema }), studentController.submitTest);
router.get('/practices/:id', validateRequest({ params: idParamsSchema }), studentController.getPracticeDetail);
router.get('/me', studentController.getMe);
router.post('/me/standard', validateRequest({ body: setStandardSchema }), studentController.setMyStandard);

export default router;
