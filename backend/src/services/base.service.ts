import { NotFoundError } from '../errors/app-error.js';
import type { BaseRepository, CreateInput, UpdateInput } from '../repositories/base.repository.js';
import type { PaginationQuery } from '../types/pagination.js';

export class BaseService {
  constructor(private readonly repository: BaseRepository, private readonly resourceName: string) {}

  findMany(query: PaginationQuery): Promise<unknown[]> {
    return this.repository.findMany(query);
  }

  async findById(id: string): Promise<unknown> {
    const record = await this.repository.findById(id);
    if (!record) throw new NotFoundError(`${this.resourceName} not found`);
    return record;
  }

  create(data: CreateInput): Promise<unknown> {
    return this.repository.create(data);
  }

  async update(id: string, data: UpdateInput): Promise<unknown> {
    const record = await this.repository.update(id, data);
    if (!record) throw new NotFoundError(`${this.resourceName} not found`);
    return record;
  }

  async delete(id: string): Promise<unknown> {
    const record = await this.repository.delete(id);
    if (!record) throw new NotFoundError(`${this.resourceName} not found`);
    return record;
  }
}
