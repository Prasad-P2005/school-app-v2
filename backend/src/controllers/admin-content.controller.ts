import type { Request, Response } from 'express';

import { studentService } from '../services/student.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { getIdParam } from '../utils/pagination.js';
import { sendSuccess } from '../utils/response.js';

/**
 * Admin-facing reads of the learning content tree. These mirror the student
 * read endpoints one for one (same service methods, same response shapes) so
 * the admin app can preview content exactly as students will see it — minus the
 * student-only gates (parent verification) and side effects (view recording).
 */
export const listSubjects = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const items = await studentService.listSubjects(getIdParam(req));
  sendSuccess(res, 'Subjects fetched', { items });
});

export const listChapters = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const items = await studentService.listChapters(getIdParam(req));
  sendSuccess(res, 'Chapters fetched', { items });
});

export const getChapterDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const data = await studentService.getChapterDetail(getIdParam(req));
  sendSuccess(res, 'Chapter fetched', data);
});

export const getTopicDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const data = await studentService.getTopicDetail(getIdParam(req));
  sendSuccess(res, 'Topic fetched', data);
});

export const getTestDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const data = await studentService.getAdminTestDetail(getIdParam(req));
  sendSuccess(res, 'Test fetched', data);
});

export const getPracticeDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const data = await studentService.getPracticeDetail(getIdParam(req));
  sendSuccess(res, 'Practice fetched', data);
});
