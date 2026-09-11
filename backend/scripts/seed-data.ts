import 'dotenv/config';
import { randomUUID } from 'node:crypto';

import { db } from '../src/db/index.js';
import { pool } from '../src/config/db.js';
import { logger } from '../src/config/logger.js';
import {
  activities,
  chapters,
  contentProgress,
  lessonStepItems,
  lessonSteps,
  options,
  practices,
  questions,
  standards,
  studentProfiles,
  subjects,
  tests,
  topicImages,
  topics,
} from '../src/db/schema/index.js';
import { content } from './seed-content/index.js';

/**
 * Seeds sample content (standards -> subjects -> chapters -> topics/tests/
 * practices) so the app has something to show in development.
 *
 * The content tree itself lives in `scripts/seed-content/` — one file per
 * standard, plus `types.ts` with the authoring helpers and the rules for
 * writing explanations. This file only turns that tree into rows.
 *
 * Re-running always RESETS content: it clears the content tables and student
 * standard selections, then inserts a fresh tree. Auth tables (user/session/
 * account/verification) and admins are never touched.
 */

const img = (text: string): string => `https://placehold.co/800x450?text=${encodeURIComponent(text)}`;

type Row = Record<string, unknown>;

const standardRows: Row[] = [];
const subjectRows: Row[] = [];
const chapterRows: Row[] = [];
const topicRows: Row[] = [];
const topicImageRows: Row[] = [];
const activityRows: Row[] = [];
const lessonStepRows: Row[] = [];
const lessonStepItemRows: Row[] = [];
const testRows: Row[] = [];
const questionRows: Row[] = [];
const optionRows: Row[] = [];
const practiceRows: Row[] = [];

content.forEach((std, sIdx) => {
  const standardId = randomUUID();
  standardRows.push({ id: standardId, name: std.name, order: sIdx + 1 });

  std.subjects.forEach((sub, subIdx) => {
    const subjectId = randomUUID();
    subjectRows.push({ id: subjectId, standardId, name: sub.name, order: subIdx + 1 });

    sub.chapters.forEach((ch, chIdx) => {
      const chapterId = randomUUID();
      chapterRows.push({ id: chapterId, subjectId, title: ch.title, description: ch.description ?? null, order: chIdx + 1 });

      ch.topics.forEach((tp, tpIdx) => {
        const topicId = randomUUID();
        topicRows.push({
          id: topicId,
          chapterId,
          title: tp.title,
          explanation: tp.explanation,
          videoUrl: tp.videoUrl ?? null,
          estimatedDuration: tp.estimatedDuration,
          order: tpIdx + 1,
        });
        (tp.activities ?? []).forEach((activity, acIdx) => {
          activityRows.push({ id: randomUUID(), topicId, text: activity, order: acIdx + 1 });
        });
        (tp.steps ?? []).forEach((step, stIdx) => {
          const stepId = randomUUID();
          lessonStepRows.push({
            id: stepId,
            topicId,
            kind: step.kind,
            promptEn: step.promptEn,
            promptMr: step.promptMr ?? null,
            hintEn: step.hintEn ?? null,
            hintMr: step.hintMr ?? null,
            answerEn: step.answerEn ?? null,
            answerMr: step.answerMr ?? null,
            glyph: step.glyph ?? null,
            order: stIdx + 1,
          });
          (step.items ?? []).forEach((item, itIdx) => {
            lessonStepItemRows.push({
              id: randomUUID(),
              stepId,
              glyph: item.glyph ?? null,
              labelEn: item.labelEn,
              labelMr: item.labelMr ?? null,
              groupIndex: item.group ?? 1,
              isCorrect: item.correct ?? false,
              order: itIdx + 1,
            });
          });
        });
        (tp.images ?? []).forEach((im, imIdx) => {
          topicImageRows.push({
            id: randomUUID(),
            topicId,
            imageUrl: img(tp.title),
            caption: im.caption ?? null,
            displayOrder: imIdx + 1,
          });
        });
      });

      const testId = randomUUID();
      testRows.push({ id: testId, chapterId, title: ch.test.title });
      ch.test.questions.forEach((question) => {
        const questionId = randomUUID();
        questionRows.push({ id: questionId, testId, question: question.question, explanation: question.explanation ?? null });
        question.options.forEach((op) => {
          optionRows.push({ id: randomUUID(), questionId, optionText: op.text, isCorrect: op.correct ?? false });
        });
      });

      practiceRows.push({ id: randomUUID(), chapterId, title: ch.practice.title, instructions: ch.practice.instructions ?? null });
    });
  });
});

async function main(): Promise<void> {
  await db.transaction(async (tx) => {
    // Reset content (children first) so re-running always produces a clean tree.
    // Student standard selections are cleared because standards.id is referenced
    // with onDelete: 'restrict'. Auth/user/admin tables are left untouched.
    // `content_progress` rows reference topics/practices/tests below and would
    // cascade-delete with them anyway, but it's cleared explicitly (like every
    // other reset here) rather than left to an implicit FK cascade.
    await tx.delete(contentProgress);
    await tx.delete(options);
    await tx.delete(activities);
    await tx.delete(questions);
    await tx.delete(tests);
    await tx.delete(topicImages);
    await tx.delete(lessonStepItems);
    await tx.delete(lessonSteps);
    await tx.delete(topics);
    await tx.delete(practices);
    await tx.delete(chapters);
    await tx.delete(subjects);
    await tx.delete(studentProfiles);
    await tx.delete(standards);

    await tx.insert(standards).values(standardRows);
    await tx.insert(subjects).values(subjectRows);
    await tx.insert(chapters).values(chapterRows);
    await tx.insert(topics).values(topicRows);
    if (topicImageRows.length) await tx.insert(topicImages).values(topicImageRows);
    if (activityRows.length) await tx.insert(activities).values(activityRows);
    if (lessonStepRows.length) await tx.insert(lessonSteps).values(lessonStepRows);
    if (lessonStepItemRows.length) await tx.insert(lessonStepItems).values(lessonStepItemRows);
    await tx.insert(tests).values(testRows);
    await tx.insert(questions).values(questionRows);
    await tx.insert(options).values(optionRows);
    await tx.insert(practices).values(practiceRows);
  });

  logger.info(
    {
      standards: standardRows.length,
      subjects: subjectRows.length,
      chapters: chapterRows.length,
      topics: topicRows.length,
      topicImages: topicImageRows.length,
      activities: activityRows.length,
      lessonSteps: lessonStepRows.length,
      lessonStepItems: lessonStepItemRows.length,
      tests: testRows.length,
      questions: questionRows.length,
      options: optionRows.length,
      practices: practiceRows.length,
    },
    'Sample content seeded',
  );
}

try {
  await main();
} catch (error) {
  logger.error({ err: error }, 'Failed to seed sample content');
  await pool.end();
  process.exit(1);
}

await pool.end();
