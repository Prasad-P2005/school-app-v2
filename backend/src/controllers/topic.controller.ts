import type { Request, Response } from 'express';

import { topicService } from '../services/topic.service.js';
import { uploadService } from '../services/upload.service.js';
import { ValidationError } from '../errors/app-error.js';
import { BaseController } from './base.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/response.js';

export const topicController = new BaseController(topicService, 'Topic');

function getIdParam(req: Request): string {
  const value = req.params.id;
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Uploads an image for a topic to Cloudinary and creates the topic-image record.
 * Multipart fields: `file` (required), `caption` (optional), `displayOrder`
 * (optional — auto-calculated when omitted).
 */
export const uploadTopicImage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.file) throw new ValidationError('Image file is required');
  const caption = req.body.caption ? String(req.body.caption).trim() : undefined;
  const rawOrder = req.body.displayOrder;
  const displayOrder = rawOrder !== undefined && rawOrder !== '' ? Number(rawOrder) : undefined;
  const record = await uploadService.uploadTopicImage(getIdParam(req), req.file, caption, displayOrder);
  sendSuccess(res, 'Topic image uploaded', record, 201);
});

/**
 * Uploads a video/audio file for a topic to Cloudinary and stores the URL as the
 * topic's `videoUrl`. Multipart field: `file` (required).
 */
export const uploadTopicVideo = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.file) throw new ValidationError('Video file is required');
  const record = await uploadService.uploadTopicVideo(getIdParam(req), req.file);
  sendSuccess(res, 'Topic video uploaded', record);
});

