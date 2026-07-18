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
}

export interface TestSummary {
  id: string;
  title: string;
}

export interface PracticeSummary {
  id: string;
  title: string;
}

export interface ChapterDetail extends ChapterSummary {
  subjectId: string;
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

export interface TopicDetail {
  id: string;
  chapterId: string;
  title: string;
  explanation: string;
  videoUrl: string | null;
  estimatedDuration: number;
  order: number;
  images: TopicImage[];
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
