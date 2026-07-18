import type { Request, Response } from 'express';

import { UnauthorizedError } from '../errors/app-error.js';
import { onboardingService } from '../services/onboarding.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/response.js';

export const saveOnboarding = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.saveOnboarding(req.user.id, req.body);
  sendSuccess(res, 'Onboarding saved', data);
});

export const sendOtp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.sendOtp(req.user.id);
  sendSuccess(res, 'Verification code sent', data);
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.verifyOtp(req.user.id, req.body.code);
  sendSuccess(res, 'Account verified', data);
});

export const updateStudentDetails = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.updateStudentDetails(req.user.id, req.body);
  sendSuccess(res, 'Student details updated', data);
});

export const updateParentDetails = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const data = await onboardingService.updateParentDetails(req.user.id, req.body);
  sendSuccess(res, 'Parent details updated', data);
});
