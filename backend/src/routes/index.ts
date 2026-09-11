import { Router } from 'express';
import accountRoutes from './account.routes.js';
import adminRoutes from './admin.routes.js';
import standardRoutes from './standard.routes.js';
import subjectRoutes from './subject.routes.js';
import chapterRoutes from './chapter.routes.js';
import topicRoutes from './topic.routes.js';
import topicImageRoutes from './topic-image.routes.js';
import activityRoutes from './activity.routes.js';
import lessonStepRoutes from './lesson-step.routes.js';
import lessonStepItemRoutes from './lesson-step-item.routes.js';
import testRoutes from './test.routes.js';
import questionRoutes from './question.routes.js';
import optionRoutes from './option.routes.js';
import practiceRoutes from './practice.routes.js';
import uploadRoutes from './upload.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Service healthy', data: { status: 'ok', uptime: process.uptime() } });
});

router.use('/account', accountRoutes);
router.use('/admin', adminRoutes);
router.use('/standards', standardRoutes);
router.use('/subjects', subjectRoutes);
router.use('/chapters', chapterRoutes);
router.use('/topics', topicRoutes);
router.use('/topic-images', topicImageRoutes);
router.use('/activities', activityRoutes);
router.use('/lesson-steps', lessonStepRoutes);
router.use('/lesson-step-items', lessonStepItemRoutes);
router.use('/tests', testRoutes);
router.use('/questions', questionRoutes);
router.use('/options', optionRoutes);
router.use('/practices', practiceRoutes);
router.use('/uploads', uploadRoutes);

export default router;
