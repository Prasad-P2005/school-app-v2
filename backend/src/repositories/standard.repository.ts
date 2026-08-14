import { and, eq, inArray, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { chapters, standards, subjects } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';
import { softDeleteChapterChildren } from './chapter.repository.js';

const now = () => new Date();

/**
 * Soft-deleting a standard cascades over its subjects and everything under
 * them (chapters, topics + images, tests + questions + options, practices),
 * in one transaction — mirroring the subject and chapter cascades.
 */
class StandardRepository extends BaseRepository<typeof standards> {
  override async delete(id: string) {
    return db.transaction(async (tx) => {
      const deleted = await this.softDeleteById(id, tx);
      if (!deleted) return undefined;

      const standardSubjects = await tx
        .select({ id: subjects.id })
        .from(subjects)
        .where(and(eq(subjects.standardId, id), isNull(subjects.deletedAt)));
      const subjectIds = standardSubjects.map((s) => s.id);
      if (subjectIds.length === 0) return deleted;

      const subjectChapters = await tx
        .select({ id: chapters.id })
        .from(chapters)
        .where(and(inArray(chapters.subjectId, subjectIds), isNull(chapters.deletedAt)));
      const chapterIds = subjectChapters.map((c) => c.id);

      await softDeleteChapterChildren(chapterIds, tx);

      if (chapterIds.length > 0) {
        await tx
          .update(chapters)
          .set({ deletedAt: now(), updatedAt: now() })
          .where(and(inArray(chapters.id, chapterIds), isNull(chapters.deletedAt)));
      }

      await tx
        .update(subjects)
        .set({ deletedAt: now(), updatedAt: now() })
        .where(and(inArray(subjects.id, subjectIds), isNull(subjects.deletedAt)));

      return deleted;
    });
  }
}

export const standardRepository = new StandardRepository(
  standards,
  [standards.name],
  { name: standards.name, order: standards.order, createdAt: standards.createdAt },
);
