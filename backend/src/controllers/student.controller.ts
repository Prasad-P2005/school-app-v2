import type { Request, Response } from 'express';

import { ROLES } from '../constants/roles.js';
import { UnauthorizedError } from '../errors/app-error.js';
import { studentService } from '../services/student.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { getIdParam } from '../utils/pagination.js';
import { sendSuccess } from '../utils/response.js';

export const listStandards = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const items = await studentService.listStandards();
  sendSuccess(res, 'Standards fetched', { items });
});

export const listSubjects = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const items = await studentService.listSubjects(getIdParam(req));
  sendSuccess(res, 'Subjects fetched', { items });
});

export const listChapters = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const items = await studentService.listChapters(getIdParam(req));
  sendSuccess(res, 'Chapters fetched', { items });
});

export const getChapterDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.getChapterDetail(req.user.id, getIdParam(req));
  sendSuccess(res, 'Chapter fetched', data);
});

export const getTopicDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const data = await studentService.getTopicDetail(getIdParam(req));
  sendSuccess(res, 'Topic fetched', data);
});

export const getTestDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const data = await studentService.getTestDetail(getIdParam(req));
  sendSuccess(res, 'Test fetched', data);
});

export const submitTest = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.submitTest(req.user.id, getIdParam(req), req.body.answers);
  sendSuccess(res, 'Test submitted', data);
});

export const getPracticeDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const data = await studentService.getPracticeDetail(getIdParam(req));
  sendSuccess(res, 'Practice fetched', data);
});

export const completeTopic = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.completeTopic(req.user.id, getIdParam(req));
  sendSuccess(res, 'Topic completed', data);
});

export const completePractice = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.completePractice(req.user.id, getIdParam(req));
  sendSuccess(res, 'Practice completed', data);
});

export const getMe = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.getMe(req.user.id, req.user.role === ROLES.ADMIN);
  sendSuccess(res, 'Profile fetched', data);
});

export const setMyStandard = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.setMyStandard(req.user.id, req.body.standardId);
  sendSuccess(res, 'Standard updated', data);
});

export const recordTopicView = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.recordTopicView(req.user.id, getIdParam(req));
  sendSuccess(res, 'View recorded', data);
});

export const getOngoingProgress = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.getOngoingProgress(req.user.id);
  sendSuccess(res, 'Ongoing progress fetched', data);
});

export const getAnalytics = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await studentService.getAnalytics(req.user.id);
  sendSuccess(res, 'Analytics fetched', data);
});

