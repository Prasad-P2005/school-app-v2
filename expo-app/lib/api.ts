import { getBearerToken } from './auth';
import { API_BASE_URL } from './config';
import type {
  AnswerInput,
  ChapterDetail,
  ChapterSummary,
  PracticeDetail,
  Standard,
  StudentProfile,
  Subject,
  TestDetail,
  TestSubmission,
  TopicDetail,
} from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly errors: unknown[];

  constructor(message: string, status: number, errors: unknown[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await getBearerToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init?.headers) Object.assign(headers, init.headers as Record<string, string>);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError('Unable to reach the server. Check your network and API URL.', 0);
  }

  let body: Envelope<T> | null = null;
  try {
    body = (await res.json()) as Envelope<T>;
  } catch {
    // Non-JSON response (e.g. HTML from a proxy) — surface a clear error.
    throw new ApiError(`Unexpected response (status ${res.status}).`, res.status);
  }

  if (!res.ok || !body?.success) {
    throw new ApiError(body?.message ?? 'Request failed', res.status, body?.success === false ? [] : []);
  }

  return body.data;
}

export const api = {
  getMe: () => request<StudentProfile>('/api/student/me'),

  setMyStandard: (standardId: string) =>
    request<{ standardId: string; standard: Standard }>('/api/student/me/standard', {
      method: 'POST',
      body: JSON.stringify({ standardId }),
    }),

  listStandards: () => request<{ items: Standard[] }>('/api/student/standards'),

  listSubjects: (standardId: string) =>
    request<{ items: Subject[] }>(`/api/student/standards/${standardId}/subjects`),

  listChapters: (subjectId: string) =>
    request<{ items: ChapterSummary[] }>(`/api/student/subjects/${subjectId}/chapters`),

  getChapterDetail: (chapterId: string) =>
    request<ChapterDetail>(`/api/student/chapters/${chapterId}`),

  getTopicDetail: (topicId: string) =>
    request<TopicDetail>(`/api/student/topics/${topicId}`),

  getTestDetail: (testId: string) =>
    request<TestDetail>(`/api/student/tests/${testId}`),

  submitTest: (testId: string, answers: AnswerInput[]) =>
    request<TestSubmission>(`/api/student/tests/${testId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),

  getPracticeDetail: (practiceId: string) =>
    request<PracticeDetail>(`/api/student/practices/${practiceId}`),
};
