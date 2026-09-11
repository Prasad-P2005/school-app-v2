/**
 * Types mirroring the student-facing backend responses.
 * See `src/services/student.service.ts` in the backend for the exact shapes.
 */

export interface Standard {
  id: string;
  name: string;
  order: number;
}

export interface Subject {
  id: string;
  name: string;
  order: number;
  standardId: string;
}

export interface ChapterSummary {
  id: string;
  title: string;
  description: string | null;
  order: number;
}

export interface TopicSummary {
  id: string;
  title: string;
  order: number;
  estimatedDuration: number;
  /**
   * Whether the topic has a playable clip. The chapter path draws a different
   * picture for a lesson with a video, and it used to learn this by fetching
   * the whole topic per row. The chapter query already reads the topic, so the
   * server answers it here instead.
   */
  hasVideo: boolean;
  completed: boolean;
}

export interface TestSummary {
  id: string;
  title: string;
  completed: boolean;
}

export interface PracticeSummary {
  id: string;
  title: string;
  completed: boolean;
}

/** How much of a chapter the student has finished, across all three item kinds. */
export interface ChapterProgress {
  done: number;
  total: number;
}

export interface ChapterDetail extends ChapterSummary {
  subjectId: string;
  progress: ChapterProgress;
  topics: TopicSummary[];
  tests: TestSummary[];
  practices: PracticeSummary[];
}

export interface TopicImage {
  id: string;
  imageUrl: string;
  caption: string | null;
  displayOrder: number;
}

/** One step of a topic's numbered activity list, shown as a checklist item. */
export interface TopicActivity {
  id: string;
  text: string;
  order: number;
}

/** What a step does. Chooses which of the four interactive screens is drawn. */
export type LessonStepKind = 'intro' | 'tap' | 'sum' | 'quiz';

export interface LessonStepItem {
  id: string;
  glyph: string | null;
  imageUrl: string | null;
  labelEn: string;
  labelMr: string | null;
  /** `sum` only: 1 is the first addend, 2 the second. Every other kind uses 1. */
  groupIndex: number;
  /** `quiz` only. Sent to the app on purpose — the quiz is graded here. */
  isCorrect: boolean;
  order: number;
}

export interface LessonStep {
  id: string;
  kind: LessonStepKind;
  promptEn: string;
  promptMr: string | null;
  hintEn: string | null;
  hintMr: string | null;
  answerEn: string | null;
  answerMr: string | null;
  glyph: string | null;
  imageUrl: string | null;
  order: number;
  items: LessonStepItem[];
}

export interface TopicDetail {
  id: string;
  chapterId: string;
  title: string;
  explanation: string;
  videoUrl: string | null;
  estimatedDuration: number;
  order: number;
  images: TopicImage[];
  activities: TopicActivity[];
  /** Empty for every topic that has no interactive steps. */
  steps: LessonStep[];
}

export interface TestOption {
  id: string;
  optionText: string;
}

export interface TestQuestion {
  id: string;
  question: string;
  options: TestOption[];
}

export interface TestDetail {
  id: string;
  title: string;
  chapterId: string;
  questions: TestQuestion[];
}

export interface AnswerInput {
  questionId: string;
  optionId: string;
}

export interface TestResultItem {
  questionId: string;
  question: string;
  selectedOptionId: string | null;
  correctOptionId: string | null;
  isCorrect: boolean;
  explanation: string | null;
}

export interface TestSubmission {
  testId: string;
  score: number;
  total: number;
  results: TestResultItem[];
}

export interface PracticeDetail {
  id: string;
  chapterId: string;
  title: string;
  instructions: string | null;
}

export type OnboardingStep = 'student' | 'parent' | 'otp' | 'complete';

export interface ParentDetails {
  name: string;
  relationship: 'father' | 'mother' | 'guardian';
  email: string;
  mobile: string;
  altContact: string | null;
  verified: boolean;
}

export interface Onboarding {
  nextStep: OnboardingStep;
  complete: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  createdAt: string;
  standardId: string | null;
  standardName: string | null;
  standardOrder: number | null;
  fullName: string | null;
  dob: string | null;
  gender: 'male' | 'female' | 'other' | null;
  schoolName: string | null;
  section: string | null;
  rollNumber: string | null;
  parent: ParentDetails | null;
  /**
   * True when this account is on the admin allowlist. An admin may use this app
   * as a normal user to see content the way a child does, so they skip the
   * parent and OTP steps — they have no parent to verify. They still choose a
   * standard, because the app browses content by standard.
   */
  isAdmin: boolean;
  onboarding: Onboarding;
}

export interface StudentDetailsInput {
  standardId: string;
  fullName: string;
  dob?: string | null;
  gender?: 'male' | 'female' | 'other' | null;
  schoolName?: string | null;
  section?: string | null;
  rollNumber?: string | null;
}

export interface ParentDetailsInput {
  name: string;
  relationship: 'father' | 'mother' | 'guardian';
  email: string;
  mobile: string;
  altContact?: string | null;
}

export interface OnboardingInput {
  student: StudentDetailsInput;
  parent: ParentDetailsInput;
}

/* ── Progress & analytics ─────────────────────────────────────────────────── */

/**
 * The topic the student was last on, with how far they are through that
 * subject. `null` from the API when they have never opened a topic.
 */
export interface OngoingTopic {
  topicId: string;
  topicTitle: string;
  chapterId: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  /** ISO timestamp of the most recent view. */
  viewedAt: string;
  subjectViewedTopics: number;
  subjectTotalTopics: number;
  /** 0-100, rounded. */
  subjectPercent: number;
}

/** One completed test, oldest first. Drives the score trend line. */
export interface ScorePoint {
  testId: string;
  title: string;
  score: number;
  total: number;
  /** 0-100, rounded. */
  percent: number;
  submittedAt: string;
}

/** Accuracy across every test attempted within one subject. */
export interface SubjectAccuracy {
  subjectId: string;
  subjectName: string;
  correct: number;
  attempted: number;
  /** 0-100, rounded. */
  percent: number;
}

/** One calendar day of study activity. Drives the heatmap. */
export interface ActivityDay {
  /** YYYY-MM-DD, local to the server. */
  date: string;
  topicViews: number;
}

/** How much of a subject's topics have been opened at least once. */
export interface SubjectCoverage {
  subjectId: string;
  subjectName: string;
  viewedTopics: number;
  totalTopics: number;
  /** 0-100, rounded. */
  percent: number;
}

export interface Analytics {
  /** Chronological, oldest first. Empty until the first test is submitted. */
  scores: ScorePoint[];
  subjectAccuracy: SubjectAccuracy[];
  /** A contiguous run of days ending today — gaps are present with 0, not omitted. */
  activity: ActivityDay[];
  streak: { current: number; longest: number };
  coverage: SubjectCoverage[];
}
