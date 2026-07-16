import { NotFoundError } from '../errors/app-error.js';
import type { BaseRepository, CommonTable, CreateInput, UpdateInput } from '../repositories/base.repository.js';
import type { PaginatedResult, PaginationQuery } from '../types/pagination.js';

export class BaseService<TTable extends CommonTable> {
  constructor(
    protected readonly repository: BaseRepository<TTable>,
    protected readonly resourceName: string,
  ) {}

  async findMany(query: PaginationQuery): Promise<PaginatedResult<TTable['$inferSelect']>> {
    const [items, total] = await Promise.all([
      this.repository.findMany(query),
      this.repository.count(query),
    ]);
    const totalPages = query.limit > 0 ? Math.ceil(total / query.limit) : 0;
    return { items, total, totalPages, page: query.page, limit: query.limit };
  }

  async findById(id: string): Promise<TTable['$inferSelect']> {
    const record = await this.repository.findById(id);
    if (!record) throw new NotFoundError(`${this.resourceName} not found`);
    return record;
  }

  create(data: CreateInput<TTable>): Promise<TTable['$inferSelect']> {
    return this.repository.create(data);
  }

  async update(id: string, data: UpdateInput<TTable>): Promise<TTable['$inferSelect']> {
    const record = await this.repository.update(id, data);
    if (!record) throw new NotFoundError(`${this.resourceName} not found`);
    return record;
  }

  async delete(id: string): Promise<TTable['$inferSelect']> {
    const record = await this.repository.delete(id);
    if (!record) throw new NotFoundError(`${this.resourceName} not found`);
    return record;
  }
}
