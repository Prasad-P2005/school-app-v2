import type { Request, Response } from 'express';
import type { CommonTable, CreateInput, UpdateInput } from '../repositories/base.repository.js';
import type { BaseService } from '../services/base.service.js';
import { asyncHandler } from '../utils/async-handler.js';
import { getIdParam, readPaginationQuery } from '../utils/pagination.js';
import { sendSuccess } from '../utils/response.js';

export class BaseController<TTable extends CommonTable> {
  constructor(
    private readonly service: BaseService<TTable>,
    private readonly resourceName: string,
  ) {}

  list = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const query = readPaginationQuery(req);
    const result = await this.service.findMany(query);
    sendSuccess(res, `${this.resourceName} list fetched`, result);
  });

  getById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const record = await this.service.findById(getIdParam(req));
    sendSuccess(res, `${this.resourceName} fetched`, record);
  });

  create = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const record = await this.service.create(req.body as CreateInput<TTable>);
    sendSuccess(res, `${this.resourceName} created`, record, 201);
  });

  update = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const record = await this.service.update(getIdParam(req), req.body as UpdateInput<TTable>);
    sendSuccess(res, `${this.resourceName} updated`, record);
  });

  delete = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const record = await this.service.delete(getIdParam(req));
    sendSuccess(res, `${this.resourceName} deleted`, record);
  });
}
