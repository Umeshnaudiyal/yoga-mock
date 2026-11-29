import type { UserRole } from '../types/next-auth';

export interface BackendUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions: string[];
  provider: 'credentials' | 'google';
  avatar: string;
  emailVerified: boolean;
  isActive: boolean;
  phone: string;
  practiceLevel: 'Beginner' | 'Intermediate' | 'Deepening Practice' | 'Teacher Trainee';
  timezone: string;
  weeklyGoalMinutes: number;
  completedSessions: number;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number;
}

export interface AuthSessionPayload {
  user: BackendUser;
  tokens: AuthTokens;
}

export interface StudioBooking {
  id: string;
  userId: string | null;
  fullName: string;
  email: string;
  phone: string;
  programInterest: string;
  preferredLocation: string;
  preferredTiming: string;
  query: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface UpcomingClassItem {
  id: string;
  title: string;
  instructor: string;
  time: string;
  focus: string;
  level: string;
}

export interface DashboardSummaryData {
  user: BackendUser;
  practice: {
    completedSessions: number;
    weeklyGoalMinutes: number;
    userBookingsCount: number;
    streakDays: number;
  };
  upcomingClasses: UpcomingClassItem[];
  recentBookings: StudioBooking[];
  studioMetrics: {
    totalMembers: number;
    activeMembers: number;
    pendingBookings: number;
    totalBookings: number;
    roleBreakdown: Record<UserRole, number>;
  } | null;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  code?: string;
  details?: { fields?: Record<string, string> };
  data: T;
  meta?: { total?: number };
}

export function getBackendApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    return (
      process.env.BACKEND_API_URL ||
      process.env.NEXT_PUBLIC_BACKEND_API_URL ||
      'http://localhost:5000/api/v1'
    );
  }
  return process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:5000/api/v1';
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    accessToken?: string;
    headers?: Record<string, string>;
  } = {}
): Promise<ApiEnvelope<T>> {
  const url = `${getBackendApiBaseUrl()}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new Error(
      'Unable to connect to the TejYog API server (port 5000). Ensure Backend is running.'
    );
  }

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !payload?.success) {
    const fieldMessage = payload?.details?.fields
      ? Object.values(payload.details.fields)[0]
      : undefined;
    throw new Error(fieldMessage || payload?.message || 'Request failed. Please try again.');
  }

  return payload;
}

