import { and, eq, isNull } from 'drizzle-orm';

import { db } from '../db/index.js';
import { studentProfiles, subjects, standards } from '../db/schema/index.js';
import { ConflictError } from '../errors/app-error.js';
import type { CreateInput } from '../repositories/base.repository.js';
import { standardRepository } from '../repositories/standard.repository.js';
import { BaseService } from './base.service.js';
import { collectSubjectMediaAssets, deleteAssetsBestEffort } from './media-cleanup.service.js';
import { nextOrder } from './order.util.js';

/**
 * Class deletion guards and cascades. `student_profiles.standard_id` uses
 * `ON DELETE RESTRICT` in the schema, but content deletes are SOFT deletes, so
 * the FK never fires — the guard below enforces the schema's documented intent:
 * a class with enrolled students must not be deleted (admins reassign students
 * first). Without students, deletion cascades over every subject and all its
 * content, and their Cloudinary assets are destroyed best-effort.
 */
class StandardService extends BaseService<typeof standards> {
  /** New classes are appended at the end; clients never pick the order. */
  override async create(data: Omit<CreateInput<typeof standards>, 'order'> & { order?: number }) {
    const order = data.order ?? (await nextOrder(standards, standards.order));
    return super.create({ ...data, order });
  }

  override async delete(id: string) {
    const [enrolled] = await db
      .select({ userId: studentProfiles.userId })
      .from(studentProfiles)
      .where(eq(studentProfiles.standardId, id))
      .limit(1);
    if (enrolled) {
      throw new ConflictError(
        'This class still has enrolled students. Reassign or remove them before deleting it.',
      );
    }

    const liveSubjects = await db
      .select({ id: subjects.id })
      .from(subjects)
      .where(and(eq(subjects.standardId, id), isNull(subjects.deletedAt)));

    // Collected before the soft delete cascade, while rows are still queryable.
    const assets = (await Promise.all(liveSubjects.map((s) => collectSubjectMediaAssets(s.id)))).flat();

    const deleted = await super.delete(id);
    await deleteAssetsBestEffort(assets);
    return deleted;
  }
}

export const standardService = new StandardService(standardRepository, 'Standard');
