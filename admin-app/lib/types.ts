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
   * Whether the topic has a playable clip. Both chapter endpoints answer this
   * in place of the `videoUrl` the list used to carry: a row only needs to know
   * whether to offer the video, never the URL. The full topic still has it.
   */
  hasVideo: boolean;
}

export interface TestSummary {
  id: string;
  title: string;
}

export interface PracticeSummary {
  id: string;
  title: string;
}

/** How much of a chapter the student has finished, across all three item kinds. */
export interface ChapterProgress {
  done: number;
  total: number;
}

/**
 * The STUDENT reading of a chapter (`GET /api/student/chapters/:id`): the
 * content plus, per item, whether the signed-in user has finished it.
 *
 * The admin app previews content through {@link AdminChapterDetail} instead —
 * the two endpoints stopped returning one shape when completion was added.
 */
export interface ChapterDetail extends ChapterSummary {
  subjectId: string;
  progress: ChapterProgress;
  topics: (TopicSummary & { completed: boolean })[];
  tests: (TestSummary & { completed: boolean })[];
  practices: (PracticeSummary & { completed: boolean })[];
}

/**
 * The ADMIN reading of a chapter (`GET /api/admin/chapters/:id`): the same
 * content, with no `progress` and no per-item `completed`. An admin previewing
 * a unit is not a student, so there is no completion to report.
 */
export interface AdminChapterDetail extends ChapterSummary {
  subjectId: string;
  topics: TopicSummary[];
  tests: TestSummary[];
  practices: PracticeSummary[];
}

export interface TopicImage {
  id: string;
  imageUrl: string;
  publicId: string | null;
  caption: string | null;
  displayOrder: number;
}

/** One step of a topic's numbered activity list, shown as a checklist item. */
export interface TopicActivity {
  id: string;
  text: string;
  order: number;
}

export type LessonStepKind = 'intro' | 'tap' | 'sum' | 'quiz';

/**
 * One choice/tap-target/addend of a lesson step. One shape serves all three
 * roles: a quiz choice is an item with `isCorrect`, a sum addend is an item
 * with `groupIndex`, a tap object is an item with neither. See spec §6.2.
 */
export interface LessonStepItem {
  id: string;
  glyph: string | null;
  imageUrl: string | null;
  labelEn: string;
  labelMr: string | null;
  groupIndex: number;
  isCorrect: boolean;
  order: number;
}

/**
 * One interactive lesson step (`intro`/`tap`/`sum`/`quiz`). Mirrors the
 * student-app shape verbatim — see spec §7.1 — so the two never drift.
 */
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
  videoPublicId: string | null;
  estimatedDuration: number;
  order: number;
  images: TopicImage[];
  activities: TopicActivity[];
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
   * True when this account is on the admin allowlist. An admin has no parent to
   * verify, so the backend skips the parent and OTP steps for them; they still
   * choose a standard, because content is browsed by standard.
   */
  isAdmin: boolean;
  onboarding: Onboarding;
}

export interface AdminStudentParent {
  name: string | null;
  relationship: string | null;
  email: string | null;
  mobile: string | null;
  altContact: string | null;
  verified: boolean;
}

export interface AdminStudent {
  id: string;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  createdAt: string;
  standardId: string;
  standardName: string | null;
  standardOrder: number | null;
  fullName: string | null;
  dob: string | null;
  gender: string | null;
  schoolName: string | null;
  section: string | null;
  rollNumber: string | null;
  parent: AdminStudentParent | null;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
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

/* ── Admin content management ─────────────────────────────────────────────── */

/**
 * A local file chosen via expo-image-picker, ready to be appended to a
 * `FormData` (`uri` + optional `name`/`mimeType`/`size`).
 */
export interface PickedFile {
  uri: string;
  name?: string | null;
  mimeType?: string | null;
  size?: number | null;
}

/** What `POST /api/uploads/media` returns for a backend-proxied upload. */
export interface StoredFile {
  url: string;
  publicId: string;
  resourceType: string;
  mimetype: string;
  size: number;
}

/**
 * A signed Cloudinary upload ticket from `POST /api/uploads/signature`. The
 * client POSTs the file straight to `uploadUrl` with these params — large
 * videos never pass through the backend.
 */
export interface UploadTicket {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  resourceType: 'video' | 'image';
  uploadUrl: string;
}

/**
 * Editor payloads for the admin CRUD endpoints (updates are Partial<> of these).
 * None of them carry `order` — the server assigns it (new content is appended
 * at the end) and never lets a client reorder existing content.
 */
export interface StandardInput {
  name: string;
}

export interface SubjectInput {
  standardId: string;
  name: string;
}

export interface ChapterInput {
  subjectId: string;
  title: string;
  description?: string | null;
}

export interface TopicInput {
  chapterId: string;
  title: string;
  explanation: string;
  videoUrl?: string | null;
  videoPublicId?: string | null;
  estimatedDuration: number;
}

export interface TopicImageInput {
  topicId: string;
  imageUrl: string;
  publicId?: string | null;
  caption?: string | null;
  displayOrder: number;
}

export interface ActivityInput {
  topicId: string;
  text: string;
  order: number;
}

export interface TestInput {
  chapterId: string;
  title: string;
}

export interface QuestionInput {
  testId: string;
  question: string;
  explanation?: string | null;
}

export interface OptionInput {
  questionId: string;
  optionText: string;
  isCorrect?: boolean;
}

export interface PracticeInput {
  chapterId: string;
  title: string;
  instructions?: string | null;
}

export interface LessonStepInput {
  topicId: string;
  kind: LessonStepKind;
  promptEn: string;
  promptMr?: string | null;
  hintEn?: string | null;
  hintMr?: string | null;
  answerEn?: string | null;
  answerMr?: string | null;
  glyph?: string | null;
  imageUrl?: string | null;
  imagePublicId?: string | null;
  order: number;
}

export interface LessonStepItemInput {
  stepId: string;
  glyph?: string | null;
  imageUrl?: string | null;
  imagePublicId?: string | null;
  labelEn: string;
  labelMr?: string | null;
  groupIndex?: number;
  isCorrect?: boolean;
  order: number;
}

/** Admin test detail: unlike the student view, keeps explanations + correctness. */
export interface AdminTestOption {
  id: string;
  optionText: string;
  isCorrect: boolean;
}

export interface AdminTestQuestion {
  id: string;
  question: string;
  explanation: string | null;
  options: AdminTestOption[];
}

export interface AdminTestDetail {
  id: string;
  title: string;
  chapterId: string;
  questions: AdminTestQuestion[];
}
