import type {
  CourseDetail,
  CourseSummary,
  DashboardResponse,
  EnrollmentRecord,
  User,
  ActivityDay,
} from '../types';

const rawApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/$/, '');
const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';
const TOKEN_KEY = 'academia_os_token';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      (data as { error?: string }).error || `Request failed (${res.status})`,
      res.status
    );
  }
  return data as T;
}

export const api = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => request<{ user: User }>('/auth/me'),

  getCourses: (params?: { search?: string; category?: string; level?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.category && params.category !== 'All') query.set('category', params.category);
    if (params?.level && params.level !== 'All') query.set('level', params.level);
    const qs = query.toString();
    return request<{ courses: CourseSummary[] }>(`/courses${qs ? `?${qs}` : ''}`);
  },

  getCourseBySlug: (slug: string) =>
    request<{ course: CourseDetail; enrollment: EnrollmentRecord | null }>(`/courses/${slug}`),

  getMyEnrollments: () => request<DashboardResponse>('/enrollments/me'),

  enrollInCourse: (courseId: string) =>
    request<{ enrollment: EnrollmentRecord; alreadyEnrolled: boolean }>(`/enrollments/${courseId}`, {
      method: 'POST',
    }),

  toggleLesson: (courseId: string, lessonId: string) =>
    request<{
      completed: boolean;
      enrollment: EnrollmentRecord;
      userStats: {
        streakDays: number;
        lastActiveDate: string | null;
        activityLog: ActivityDay[];
        heatmap: ActivityDay[];
      };
    }>(`/enrollments/${courseId}/lessons/${lessonId}/toggle`, {
      method: 'PATCH',
    }),

  saveLessonNote: (courseId: string, lessonId: string, content: string) =>
    request<{
      lessonId: string;
      content: string;
      updatedAt: string;
      enrollment: EnrollmentRecord;
    }>(`/enrollments/${courseId}/lessons/${lessonId}/notes`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
};
