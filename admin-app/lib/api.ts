import { authClient, clearBearerToken, getBearerToken } from './auth';
import { API_BASE_URL } from './config';
import type {
  ActivityInput,
  AdminChapterDetail,
  AdminStudent,
  AdminTestDetail,
  AdminTestOption,
  AdminTestQuestion,
  Analytics,
  AnswerInput,
  ChapterDetail,
  ChapterInput,
  ChapterSummary,
  LessonStep,
  LessonStepInput,
  LessonStepItem,
  LessonStepItemInput,
  OptionInput,
  OngoingTopic,
  OnboardingInput,
  ParentDetailsInput,
  Paginated,
  PickedFile,
  PracticeDetail,
  PracticeInput,
  QuestionInput,
  Standard,
  StandardInput,
  StoredFile,
  StudentDetailsInput,
  StudentProfile,
  Subject,
  SubjectInput,
  TestInput,
  TestDetail,
  TestSubmission,
  TestSummary,
  TopicActivity,
  TopicDetail,
  TopicImage,
  TopicImageInput,
  TopicInput,
  UploadTicket,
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

/** Derives a filename for a picked asset when the picker gives none. */
function fileNameOf(file: PickedFile): string {
  return file.name || file.uri.split('/').pop() || 'upload';
}

/** The file part of a multipart body: `{ uri, name, type }` on React Native. */
function formFilePart(file: PickedFile): Parameters<FormData['append']>[1] {
  return {
    uri: file.uri,
    name: fileNameOf(file),
    type: file.mimeType ?? 'application/octet-stream',
  } as unknown as Parameters<FormData['append']>[1];
}

/**
 * Multipart upload variant of {@link request}: the browser/runtime sets the
 * `Content-Type` (with the boundary) itself, so it must NOT be preset. Shares
 * the same auth, 401 and envelope handling as JSON requests.
 */
async function requestForm<T>(path: string, form: FormData, signal?: AbortSignal): Promise<T> {
  const token = await getBearerToken();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { method: 'POST', headers, body: form, signal });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') throw err;
    throw new ApiError('Unable to reach the server. Check your network and API URL.', 0);
  }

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
    throw new ApiError(`Unexpected response (status ${res.status}).`, res.status);
  }

  if (!res.ok || !body?.success) {
    throw new ApiError(body?.message ?? 'Request failed', res.status, body?.errors ?? []);
  }

  return body.data;
}

/**
 * Uploads a file DIRECTLY to Cloudinary using a signed ticket from
 * `POST /api/uploads/signature`. Uses XMLHttpRequest (not fetch) for upload
 * progress events — the whole point of the direct path is showing progress for
 * large videos. Resolves with the `secure_url` + `public_id` to persist.
 */
export function uploadDirectToCloudinary(
  file: PickedFile,
  ticket: UploadTicket,
  onProgress?: (fraction: number) => void,
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', ticket.uploadUrl);

    // Progress events fire many times a second on fast connections — each one
    // re-renders the upload screen, so emit at most ~50 updates (or on
    // completion) to keep the JS thread idle for the actual upload work.
    let lastReported = 0;
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !onProgress) return;
      const fraction = event.loaded / event.total;
      if (fraction - lastReported >= 0.02 || fraction >= 1) {
        lastReported = fraction;
        onProgress(fraction);
      }
    };

    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        let message = 'Cloudinary upload failed.';
        try {
          const parsed = JSON.parse(xhr.responseText) as { error?: { message?: string } };
          message = parsed.error?.message ?? message;
        } catch {
          // Keep the generic message.
        }
        reject(new ApiError(message, xhr.status));
        return;
      }
      try {
        const parsed = JSON.parse(xhr.responseText) as { secure_url: string; public_id: string };
        resolve({ url: parsed.secure_url, publicId: parsed.public_id });
      } catch {
        reject(new ApiError('Cloudinary returned an unreadable response.', xhr.status));
      }
    };

    xhr.onerror = () => reject(new ApiError('Unable to reach Cloudinary. Check your network.', 0));
    xhr.onabort = () => {
      const error = new Error('Upload cancelled');
      error.name = 'AbortError';
      reject(error);
    };

    const form = new FormData();
    form.append('file', formFilePart(file));
    form.append('api_key', ticket.apiKey);
    form.append('timestamp', String(ticket.timestamp));
    form.append('folder', ticket.folder);
    form.append('signature', ticket.signature);

    xhr.send(form);
  });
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

  /** The topic to resume, or `null` when the student has no history yet. */
  getOngoingTopic: (opts?: RequestOptions) =>
    request<OngoingTopic | null>('/api/student/progress/ongoing', opts),

  getAnalytics: (opts?: RequestOptions) => request<Analytics>('/api/student/analytics', opts),

  listAdminStandards: (opts?: RequestOptions) =>
    request<Paginated<Standard>>('/api/standards?limit=100', opts),

  listAdminStudents: (opts?: RequestOptions) =>
    request<{ items: AdminStudent[] }>('/api/admin/students', opts),

  getPasswordStatus: (opts?: RequestOptions) =>
    request<{ hasPassword: boolean }>('/api/account/password', opts),

  changePassword: (currentPassword: string, newPassword: string, opts?: RequestOptions) =>
    request<{ hasPassword: boolean }>('/api/account/password', {
      ...opts,
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  /* ── Content reads (admin; mostly the student shapes, minus per-student data) ── */

  /** Single-resource reads from the generic admin CRUD endpoints. */
  getAdminSubject: (id: string, opts?: RequestOptions) =>
    request<Subject>(`/api/subjects/${id}`, opts),

  listAdminSubjects: (standardId: string, opts?: RequestOptions) =>
    request<{ items: Subject[] }>(`/api/admin/standards/${standardId}/subjects`, opts),

  listAdminChapters: (subjectId: string, opts?: RequestOptions) =>
    request<{ items: ChapterSummary[] }>(`/api/admin/subjects/${subjectId}/chapters`, opts),

  /** Content only — no `progress`/`completed`, unlike the student endpoint above. */
  getAdminChapterDetail: (chapterId: string, opts?: RequestOptions) =>
    request<AdminChapterDetail>(`/api/admin/chapters/${chapterId}`, opts),

  getAdminTopicDetail: (topicId: string, opts?: RequestOptions) =>
    request<TopicDetail>(`/api/admin/topics/${topicId}`, opts),

  getAdminTestDetail: (testId: string, opts?: RequestOptions) =>
    request<AdminTestDetail>(`/api/admin/tests/${testId}`, opts),

  getAdminPracticeDetail: (practiceId: string, opts?: RequestOptions) =>
    request<PracticeDetail>(`/api/admin/practices/${practiceId}`, opts),

  /* ── Media uploads ─────────────────────────────────────────────────────── */

  /** Small files (images) go through the backend; it returns the stored URL. */
  uploadMedia: (file: PickedFile, signal?: AbortSignal) => {
    const form = new FormData();
    form.append('file', formFilePart(file));
    return requestForm<StoredFile>('/api/uploads/media', form, signal);
  },

  /** Signed ticket for uploading large files (videos) straight to Cloudinary. */
  getUploadSignature: (resourceType: 'video' | 'image', opts?: RequestOptions) =>
    request<UploadTicket>('/api/uploads/signature', {
      ...opts,
      method: 'POST',
      body: JSON.stringify({ resourceType }),
    }),

  /* ── Content CRUD (classes → subjects → units → topics → …) ────────────── */

  createStandard: (payload: StandardInput) =>
    request<Standard>('/api/standards', { method: 'POST', body: JSON.stringify(payload) }),
  updateStandard: (id: string, payload: Partial<StandardInput>) =>
    request<Standard>(`/api/standards/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteStandard: (id: string) =>
    request<Standard>(`/api/standards/${id}`, { method: 'DELETE' }),

  createSubject: (payload: SubjectInput) =>
    request<Subject>('/api/subjects', { method: 'POST', body: JSON.stringify(payload) }),
  updateSubject: (id: string, payload: Partial<SubjectInput>) =>
    request<Subject>(`/api/subjects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteSubject: (id: string) =>
    request<Subject>(`/api/subjects/${id}`, { method: 'DELETE' }),

  createChapter: (payload: ChapterInput) =>
    request<ChapterSummary>('/api/chapters', { method: 'POST', body: JSON.stringify(payload) }),
  updateChapter: (id: string, payload: Partial<ChapterInput>) =>
    request<ChapterSummary>(`/api/chapters/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteChapter: (id: string) =>
    request<ChapterSummary>(`/api/chapters/${id}`, { method: 'DELETE' }),

  createTopic: (payload: TopicInput) =>
    request<TopicDetail>('/api/topics', { method: 'POST', body: JSON.stringify(payload) }),
  updateTopic: (id: string, payload: Partial<TopicInput>) =>
    request<TopicDetail>(`/api/topics/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTopic: (id: string) =>
    request<TopicDetail>(`/api/topics/${id}`, { method: 'DELETE' }),

  createTopicImage: (payload: TopicImageInput) =>
    request<TopicImage>('/api/topic-images', { method: 'POST', body: JSON.stringify(payload) }),
  updateTopicImage: (id: string, payload: Partial<TopicImageInput>) =>
    request<TopicImage>(`/api/topic-images/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTopicImage: (id: string) =>
    request<TopicImage>(`/api/topic-images/${id}`, { method: 'DELETE' }),

  createActivity: (payload: ActivityInput) =>
    request<TopicActivity>('/api/activities', { method: 'POST', body: JSON.stringify(payload) }),
  updateActivity: (id: string, payload: Partial<ActivityInput>) =>
    request<TopicActivity>(`/api/activities/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteActivity: (id: string) =>
    request<TopicActivity>(`/api/activities/${id}`, { method: 'DELETE' }),

  // The written test row, read as a `TestSummary` — these used to borrow the
  // chapter response's element type, which now carries a student-only
  // `completed` the CRUD endpoints never return.
  createTest: (payload: TestInput) =>
    request<TestSummary>('/api/tests', { method: 'POST', body: JSON.stringify(payload) }),
  updateTest: (id: string, payload: Partial<TestInput>) =>
    request<TestSummary>(`/api/tests/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTest: (id: string) =>
    request<TestSummary>(`/api/tests/${id}`, { method: 'DELETE' }),

  createQuestion: (payload: QuestionInput) =>
    request<AdminTestQuestion>('/api/questions', { method: 'POST', body: JSON.stringify(payload) }),
  updateQuestion: (id: string, payload: Partial<QuestionInput>) =>
    request<AdminTestQuestion>(`/api/questions/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteQuestion: (id: string) =>
    request<AdminTestQuestion>(`/api/questions/${id}`, { method: 'DELETE' }),

  createOption: (payload: OptionInput) =>
    request<AdminTestOption>('/api/options', { method: 'POST', body: JSON.stringify(payload) }),
  updateOption: (id: string, payload: Partial<OptionInput>) =>
    request<AdminTestOption>(`/api/options/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteOption: (id: string) =>
    request<AdminTestOption>(`/api/options/${id}`, { method: 'DELETE' }),

  createPractice: (payload: PracticeInput) =>
    request<PracticeDetail>('/api/practices', { method: 'POST', body: JSON.stringify(payload) }),
  updatePractice: (id: string, payload: Partial<PracticeInput>) =>
    request<PracticeDetail>(`/api/practices/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deletePractice: (id: string) =>
    request<PracticeDetail>(`/api/practices/${id}`, { method: 'DELETE' }),

  createLessonStep: (payload: LessonStepInput) =>
    request<LessonStep>('/api/lesson-steps', { method: 'POST', body: JSON.stringify(payload) }),
  updateLessonStep: (id: string, payload: Partial<LessonStepInput>) =>
    request<LessonStep>(`/api/lesson-steps/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteLessonStep: (id: string) =>
    request<LessonStep>(`/api/lesson-steps/${id}`, { method: 'DELETE' }),

  createLessonStepItem: (payload: LessonStepItemInput) =>
    request<LessonStepItem>('/api/lesson-step-items', { method: 'POST', body: JSON.stringify(payload) }),
  updateLessonStepItem: (id: string, payload: Partial<LessonStepItemInput>) =>
    request<LessonStepItem>(`/api/lesson-step-items/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteLessonStepItem: (id: string) =>
    request<LessonStepItem>(`/api/lesson-step-items/${id}`, { method: 'DELETE' }),
};
