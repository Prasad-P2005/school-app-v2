import type { Request, Response } from 'express';
import type { BaseService } from '../services/base.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { parsePaginationQuery } from '../utils/pagination.js';
import { sendSuccess } from '../utils/response.js';

function getIdParam(req: Request): string {
  const value = req.params.id;
  return Array.isArray(value) ? value[0] : value;
}

export class BaseController {
  constructor(private readonly service: BaseService, private readonly resourceName: string) {}

  list = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const query = parsePaginationQuery(req.query);
    const items = await this.service.findMany(query);
    sendSuccess(res, `${this.resourceName} list fetched`, { items, page: query.page, limit: query.limit });
  });

  getById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const record = await this.service.findById(getIdParam(req));
    sendSuccess(res, `${this.resourceName} fetched`, record);
  });

  create = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const record = await this.service.create(req.body as Record<string, unknown>);
    sendSuccess(res, `${this.resourceName} created`, record, 201);
  });

  update = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const record = await this.service.update(getIdParam(req), req.body as Record<string, unknown>);
    sendSuccess(res, `${this.resourceName} updated`, record);
  });

  delete = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const record = await this.service.delete(getIdParam(req));
    sendSuccess(res, `${this.resourceName} deleted`, record);
  });
}
