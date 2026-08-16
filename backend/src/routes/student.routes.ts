import { Router } from 'express';

import { requireAuth } from '../middlewares/require-auth.middleware.js';
import { requireVerified } from '../middlewares/require-verified.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema } from '../validators/common.validators.js';
import { setStandardSchema, submitTestSchema } from '../validators/student.validator.js';
import {
  onboardingSchema,
  parentDetailsSchema,
  studentDetailsSchema,
  verifyOtpSchema,
} from '../validators/onboarding.validator.js';
import * as studentController from '../controllers/student.controller.js';
import * as onboardingController from '../controllers/onboarding.controller.js';

const router = Router();

// Every student endpoint requires an authenticated Better Auth session.
router.use(requireAuth);

// --- Onboarding + profile (reachable BEFORE verification) ---
router.get('/me', studentController.getMe);
router.post('/me/standard', validateRequest({ body: setStandardSchema }), studentController.setMyStandard);
router.post('/me/onboarding', validateRequest({ body: onboardingSchema }), onboardingController.saveOnboarding);
router.post('/me/parent/otp/send', onboardingController.sendOtp);
router.post('/me/parent/otp/verify', validateRequest({ body: verifyOtpSchema }), onboardingController.verifyOtp);
router.patch('/me/profile', validateRequest({ body: studentDetailsSchema }), onboardingController.updateStudentDetails);
router.patch('/me/parent', validateRequest({ body: parentDetailsSchema }), onboardingController.updateParentDetails);

// Standards list is needed during onboarding, so it stays ungated.
router.get('/standards', studentController.listStandards);

// --- Content (gated: requires a verified account) ---
router.get('/standards/:id/subjects', requireVerified, validateRequest({ params: idParamsSchema }), studentController.listSubjects);
router.get('/subjects/:id/chapters', requireVerified, validateRequest({ params: idParamsSchema }), studentController.listChapters);
router.get('/chapters/:id', requireVerified, validateRequest({ params: idParamsSchema }), studentController.getChapterDetail);
router.get('/topics/:id', requireVerified, validateRequest({ params: idParamsSchema }), studentController.getTopicDetail);
router.post('/topics/:id/view', requireVerified, validateRequest({ params: idParamsSchema }), studentController.recordTopicView);
router.post('/topics/:id/complete', requireVerified, validateRequest({ params: idParamsSchema }), studentController.completeTopic);
router.get('/tests/:id', requireVerified, validateRequest({ params: idParamsSchema }), studentController.getTestDetail);
router.post('/tests/:id/submit', requireVerified, validateRequest({ params: idParamsSchema, body: submitTestSchema }), studentController.submitTest);
router.get('/practices/:id', requireVerified, validateRequest({ params: idParamsSchema }), studentController.getPracticeDetail);
router.post('/practices/:id/complete', requireVerified, validateRequest({ params: idParamsSchema }), studentController.completePractice);

// --- Progress / analytics ---
router.get('/progress/ongoing', requireVerified, studentController.getOngoingProgress);
router.get('/analytics', requireVerified, studentController.getAnalytics);

export default router;
