import { relations } from 'drizzle-orm';
import { account, admins, chapters, options, practices, questions, session, standards, studentProfiles, subjects, tests, topicImages, topics, user } from './schema/index.js';

export const adminsRelations = relations(admins, () => ({}));

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  studentProfile: many(studentProfiles),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const standardsRelations = relations(standards, ({ many }) => ({
  subjects: many(subjects),
  studentProfiles: many(studentProfiles),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  standard: one(standards, { fields: [subjects.standardId], references: [standards.id] }),
  chapters: many(chapters),
}));

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  subject: one(subjects, { fields: [chapters.subjectId], references: [subjects.id] }),
  topics: many(topics),
  tests: many(tests),
  practices: many(practices),
}));

export const topicsRelations = relations(topics, ({ one, many }) => ({
  chapter: one(chapters, { fields: [topics.chapterId], references: [chapters.id] }),
  images: many(topicImages),
}));

export const topicImagesRelations = relations(topicImages, ({ one }) => ({
  topic: one(topics, { fields: [topicImages.topicId], references: [topics.id] }),
}));

export const testsRelations = relations(tests, ({ one, many }) => ({
  chapter: one(chapters, { fields: [tests.chapterId], references: [chapters.id] }),
  questions: many(questions),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  test: one(tests, { fields: [questions.testId], references: [tests.id] }),
  options: many(options),
}));

export const optionsRelations = relations(options, ({ one }) => ({
  question: one(questions, { fields: [options.questionId], references: [questions.id] }),
}));

export const practicesRelations = relations(practices, ({ one }) => ({
  chapter: one(chapters, { fields: [practices.chapterId], references: [chapters.id] }),
}));

export const studentProfilesRelations = relations(studentProfiles, ({ one }) => ({
  user: one(user, { fields: [studentProfiles.userId], references: [user.id] }),
  standard: one(standards, { fields: [studentProfiles.standardId], references: [standards.id] }),
}));
