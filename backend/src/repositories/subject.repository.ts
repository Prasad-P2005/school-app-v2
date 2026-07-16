import { and, eq, inArray, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { chapters, subjects } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';
import { softDeleteChapterChildren } from './chapter.repository.js';

const now = () => new Date();

class SubjectRepository extends BaseRepository<typeof subjects> {
  async delete(id: string) {
    return db.transaction(async (tx) => {
      const deleted = await this.softDeleteById(id, tx);
      if (!deleted) return undefined;

      const subjectChapters = await tx
        .select({ id: chapters.id })
        .from(chapters)
        .where(and(eq(chapters.subjectId, id), isNull(chapters.deletedAt)));
      const chapterIds = subjectChapters.map((c) => c.id);

      await softDeleteChapterChildren(chapterIds, tx);

      if (chapterIds.length > 0) {
        await tx
          .update(chapters)
          .set({ deletedAt: now(), updatedAt: now() })
          .where(and(inArray(chapters.id, chapterIds), isNull(chapters.deletedAt)));
      }

      return deleted;
    });
  }
}

export const subjectRepository = new SubjectRepository(
  subjects,
  [subjects.name],
  { name: subjects.name, order: subjects.order, createdAt: subjects.createdAt },
);
