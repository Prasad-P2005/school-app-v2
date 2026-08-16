import { relations } from 'drizzle-orm';
import { account, chapters, contentProgress, options, practices, questions, session, standards, studentProfiles, subjects, testAttempts, tests, topicImages, topics, topicViews, user } from './schema/index.js';

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  studentProfile: many(studentProfiles),
  topicViews: many(topicViews),
  testAttempts: many(testAttempts),
  contentProgress: many(contentProgress),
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
  views: many(topicViews),
}));

export const topicImagesRelations = relations(topicImages, ({ one }) => ({
  topic: one(topics, { fields: [topicImages.topicId], references: [topics.id] }),
}));

export const topicViewsRelations = relations(topicViews, ({ one }) => ({
  user: one(user, { fields: [topicViews.userId], references: [user.id] }),
  topic: one(topics, { fields: [topicViews.topicId], references: [topics.id] }),
}));

export const testsRelations = relations(tests, ({ one, many }) => ({
  chapter: one(chapters, { fields: [tests.chapterId], references: [chapters.id] }),
  questions: many(questions),
  attempts: many(testAttempts),
}));

export const testAttemptsRelations = relations(testAttempts, ({ one }) => ({
  user: one(user, { fields: [testAttempts.userId], references: [user.id] }),
  test: one(tests, { fields: [testAttempts.testId], references: [tests.id] }),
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

export const contentProgressRelations = relations(contentProgress, ({ one }) => ({
  user: one(user, { fields: [contentProgress.userId], references: [user.id] }),
  topic: one(topics, { fields: [contentProgress.topicId], references: [topics.id] }),
  practice: one(practices, { fields: [contentProgress.practiceId], references: [practices.id] }),
  test: one(tests, { fields: [contentProgress.testId], references: [tests.id] }),
}));
