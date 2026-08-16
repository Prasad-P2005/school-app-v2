import { authClient, clearBearerToken, getBearerToken } from './auth';
import { API_BASE_URL } from './config';
import type {
  Analytics,
  AnswerInput,
  ChapterDetail,
  ChapterSummary,
  OngoingTopic,
  OnboardingInput,
  ParentDetailsInput,
  PracticeDetail,
  Standard,
  StudentDetailsInput,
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

  /** True when the session is expired / unauthenticated (HTTP 401). */
  get isAuthExpired(): boolean {
    return this.status === 401;
  }
}

interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: unknown[];
}

/**
 * Per-request options layered on top of the standard fetch init. `signal` (from
 * RequestInit) lets callers cancel in-flight requests via an AbortController.
 */
export type RequestOptions = RequestInit;

async function request<T>(path: string, init?: RequestOptions): Promise<T> {
  const token = await getBearerToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init?.headers) Object.assign(headers, init.headers as Record<string, string>);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch (err) {
    // A DOMException with name 'AbortError' means the caller cancelled the
    // request (e.g. the screen unmounted); re-throw so callers can ignore it.
    if (err instanceof Error && err.name === 'AbortError') throw err;
    throw new ApiError('Unable to reach the server. Check your network and API URL.', 0);
  }

  // Session expired: clear the cached bearer token and end the Better Auth
  // session so the root auth gate redirects to login.
  if (res.status === 401) {
    await clearBearerToken();
    try {
      await authClient.signOut();
    } catch {
      // Best-effort; clearing the local token already logs the client out.
    }
    throw new ApiError('Your session has expired. Please sign in again.', 401);
  }

  let body: Envelope<T> | null = null;
  try {
    body = (await res.json()) as Envelope<T>;
  } catch {
    // Non-JSON response (e.g. HTML from a proxy) — surface a clear error.
    throw new ApiError(`Unexpected response (status ${res.status}).`, res.status);
  }

  if (!res.ok || !body?.success) {
    throw new ApiError(body?.message ?? 'Request failed', res.status, body?.errors ?? []);
  }

  return body.data;
}

/**
 * The signed-in student's profile, cached in module scope.
 *
 * Almost every screen needs something off `/me` — the gate needs the onboarding
 * state, the content screens need `standardId` — so without this, opening four
 * screens costs four identical round trips and a normal browse walks straight
 * into the API's rate limit. Every endpoint that can change the profile clears
 * the cache below, so nothing has to remember to refresh it.
 */
const PROFILE_TTL_MS = 60_000;
let profileCache: { at: number; value: StudentProfile } | null = null;
let profileInFlight: Promise<StudentProfile> | null = null;

/** Drops the cached profile. Call after anything that mutates it. */
export function invalidateProfile(): void {
  profileCache = null;
}

function fetchProfile(opts?: RequestOptions & { force?: boolean }): Promise<StudentProfile> {
  const { force, ...rest } = opts ?? {};
  if (force) invalidateProfile();
  if (profileCache && Date.now() - profileCache.at < PROFILE_TTL_MS) {
    return Promise.resolve(profileCache.value);
  }
  // Concurrent screens share one request. The caller's `signal` is deliberately
  // not forwarded: the first caller to unmount would otherwise abort the fetch
  // out from under everyone waiting on it.
  if (!profileInFlight) {
    const { signal: _ignored, ...safe } = rest;
    profileInFlight = request<StudentProfile>('/api/student/me', safe)
      .then((value) => {
        profileCache = { at: Date.now(), value };
        return value;
      })
      .finally(() => {
        profileInFlight = null;
      });
  }
  return profileInFlight;
}

export const api = {
  /** Cached for `PROFILE_TTL_MS`; pass `{ force: true }` for a pull-to-refresh. */
  getMe: (opts?: RequestOptions & { force?: boolean }) => fetchProfile(opts),

  setMyStandard: (standardId: string, opts?: RequestOptions) =>
    request<{ standardId: string; standard: Standard }>('/api/student/me/standard', {
      ...opts,
      method: 'POST',
      body: JSON.stringify({ standardId }),
    }).finally(invalidateProfile),

  saveOnboarding: (payload: OnboardingInput, opts?: RequestOptions) =>
    request<StudentProfile>('/api/student/me/onboarding', {
      ...opts,
      method: 'POST',
      body: JSON.stringify(payload),
    }).finally(invalidateProfile),

  sendParentOtp: (opts?: RequestOptions) =>
    request<{ sentTo: string; devCode?: string }>('/api/student/me/parent/otp/send', {
      ...opts,
      method: 'POST',
    }),

  verifyParentOtp: (code: string, opts?: RequestOptions) =>
    request<{ verified: true }>('/api/student/me/parent/otp/verify', {
      ...opts,
      method: 'POST',
      body: JSON.stringify({ code }),
    }).finally(invalidateProfile),

  updateStudentDetails: (payload: StudentDetailsInput, opts?: RequestOptions) =>
    request<StudentProfile>('/api/student/me/profile', {
      ...opts,
      method: 'PATCH',
      body: JSON.stringify(payload),
    }).finally(invalidateProfile),

  updateParentDetails: (payload: ParentDetailsInput, opts?: RequestOptions) =>
    request<StudentProfile>('/api/student/me/parent', {
      ...opts,
      method: 'PATCH',
      body: JSON.stringify(payload),
    }).finally(invalidateProfile),

  listStandards: (opts?: RequestOptions) => request<{ items: Standard[] }>('/api/student/standards', opts),

  listSubjects: (standardId: string, opts?: RequestOptions) =>
    request<{ items: Subject[] }>(`/api/student/standards/${standardId}/subjects`, opts),

  listChapters: (subjectId: string, opts?: RequestOptions) =>
    request<{ items: ChapterSummary[] }>(`/api/student/subjects/${subjectId}/chapters`, opts),

  getChapterDetail: (chapterId: string, opts?: RequestOptions) =>
    request<ChapterDetail>(`/api/student/chapters/${chapterId}`, opts),

  getTopicDetail: (topicId: string, opts?: RequestOptions) =>
    request<TopicDetail>(`/api/student/topics/${topicId}`, opts),

  getTestDetail: (testId: string, opts?: RequestOptions) =>
    request<TestDetail>(`/api/student/tests/${testId}`, opts),

  submitTest: (testId: string, answers: AnswerInput[], opts?: RequestOptions) =>
    request<TestSubmission>(`/api/student/tests/${testId}/submit`, {
      ...opts,
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),

  getPracticeDetail: (practiceId: string, opts?: RequestOptions) =>
    request<PracticeDetail>(`/api/student/practices/${practiceId}`, opts),

  /**
   * Records that the student opened a topic. Fire-and-forget: callers should not
   * block rendering on it, and a failure here must never surface to the student —
   * a missed view costs a row in the activity heatmap, nothing more.
   */
  recordTopicView: (topicId: string, opts?: RequestOptions) =>
    request<{ recorded: true }>(`/api/student/topics/${topicId}/view`, { ...opts, method: 'POST' }),

  /**
   * Marks a topic finished, from the "I finished!" button on the last page of a
   * lesson. Unlike `recordTopicView` this is not fire-and-forget: the chapter
   * path reads the result back to move its "next" node, so a caller should wait
   * for it before navigating. The server ignores a repeat, so a child who
   * finishes the same lesson twice still leaves one row.
   */
  completeTopic: (topicId: string, opts?: RequestOptions) =>
    request<{ completed: true }>(`/api/student/topics/${topicId}/complete`, { ...opts, method: 'POST' }),

  /** Marks a practice finished. Same contract as `completeTopic`. */
  completePractice: (practiceId: string, opts?: RequestOptions) =>
    request<{ completed: true }>(`/api/student/practices/${practiceId}/complete`, { ...opts, method: 'POST' }),

  /** The topic to resume, or `null` when the student has no history yet. */
  getOngoingTopic: (opts?: RequestOptions) =>
    request<OngoingTopic | null>('/api/student/progress/ongoing', opts),

  getAnalytics: (opts?: RequestOptions) => request<Analytics>('/api/student/analytics', opts),

  getPasswordStatus: (opts?: RequestOptions) =>
    request<{ hasPassword: boolean }>('/api/account/password', opts),

  setPassword: (newPassword: string, opts?: RequestOptions) =>
    request<{ hasPassword: boolean }>('/api/account/password', {
      ...opts,
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    }),

  changePassword: (currentPassword: string, newPassword: string, opts?: RequestOptions) =>
    request<{ hasPassword: boolean }>('/api/account/password', {
      ...opts,
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};
