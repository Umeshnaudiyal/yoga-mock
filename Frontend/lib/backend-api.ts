import type { UserRole } from '../types/next-auth';
import { BACKEND_API_URL } from './constants';

export { BACKEND_API_URL };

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

export type LeadTemperature = 'fresh' | 'hot' | 'warm' | 'cold';

export type LeadStage =
  | 'New Enquiry'
  | 'In Progress'
  | 'Follow-Up Pending'
  | 'Trial Scheduled'
  | 'Trial Done'
  | 'Enrolled'
  | 'Not Interested';

export interface LeadFollowupItem {
  id: string;
  status: string;
  remarks: string;
  nextFollowUpDate: string | null;
  nextFollowUpTime: string;
  doneByName: string;
  createdAt: string;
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
  source?: string;
  leadTemperature?: LeadTemperature;
  leadStage?: LeadStage;
  nextFollowUpDate?: string | null;
  notes?: string;
  followups?: LeadFollowupItem[];
  createdAt: string;
  updatedAt: string;
}

export interface LeadCounts {
  totalLeads: number;
  todayLeads: number;
  todayFollowUp: number;
  delayedFollowUp: number;
  fresh: number;
  hot: number;
  warm: number;
  cold: number;
  enrolled: number;
  cancelled: number;
}

export interface EnquiryFormOption {
  value: string;
  label: string;
  hint?: string;
}

export interface EnquiryFormOptionsResponse {
  programOptions: EnquiryFormOption[];
  locationOptions: EnquiryFormOption[];
}

export interface LeadsListResponse {
  items: StudioBooking[];
  pagination: {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
  };
  counts: LeadCounts;
  filters: {
    programs: string[];
    locations: string[];
    sources: string[];
  };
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

export interface MediaAsset {
  id: string;
  name: string;
  alt: string;
  caption: string;
  description: string;
  path: string;
  file: string;
  mimeType: string;
  ext: string;
  sizeBytes: number;
  sizeLabel: string;
  uploader?: { id: string; name: string; email: string } | null;
  showInHomeGallery?: boolean;
  galleryOrder?: number;
  gallerySubtitle?: string;
  createdAt: string;
  updatedAt: string;
}

export interface YogaBlogDetails {
  practiceLevel: 'All Levels' | 'Beginner' | 'Intermediate' | 'Advanced';
  yogaStyle: string;
  durationMinutes: number;
  readingTimeMinutes: number;
  bestTimeToPractice: string;
  sanskritTerm: string;
  targetFocus: string[];
  propsRequired: string[];
  benefits: string[];
  precautions: string;
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogMetadata {
  metaTitle: string;
  metaKeywords: string;
  metaDescription: string;
  canonicalUrl: string;
  allowIndexing: boolean;
}

export interface BlogAuthorSummary {
  id: string | null;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export interface BlogCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface YogaBlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: 'publish' | 'draft' | 'pending' | 'trash';
  author: BlogAuthorSummary;
  featuredMedia: MediaAsset | null;
  categories: string[];
  tags: string[];
  featured: boolean;
  views: number;
  yogaDetails: YogaBlogDetails;
  faqs: BlogFaqItem[];
  metadata: BlogMetadata;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogStatusCounts {
  all: number;
  draft: number;
  published: number;
  pending: number;
  trash: number;
}

export interface BlogListResponse {
  blogs: YogaBlogPost[];
  total: number;
  page: number;
  pages: number;
  hasMore: boolean;
  statusCounts: BlogStatusCounts;
  categories: BlogCategoryItem[];
}

export interface MediaListResponse {
  items: MediaAsset[];
  total: number;
  page: number;
  pages: number;
  hasMore: boolean;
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
  return BACKEND_API_URL.replace(/\/+$/, '');
}

export function getBackendOrigin(): string {
  return getBackendApiBaseUrl().replace(/\/api\/v1\/?$/, '');
}

export function resolveMediaUrl(
  mediaOrPath: MediaAsset | string | null | undefined,
  fallback = '/images/strength-ganga-bg.jpg'
): string {
  const raw =
    typeof mediaOrPath === 'string'
      ? mediaOrPath
      : mediaOrPath?.file || mediaOrPath?.path || '';
  if (!raw) return fallback;
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  if (raw.startsWith('/uploads/')) return `${getBackendOrigin()}${raw}`;
  if (raw.startsWith('uploads/')) return `${getBackendOrigin()}/${raw}`;
  return raw.startsWith('/') ? raw : `/${raw}`;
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
      `Unable to connect to the VEDANTYOGKULAM API server (${getBackendApiBaseUrl()}).`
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

export async function uploadMediaFile(
  file: File,
  accessToken?: string,
  meta: {
    name?: string;
    alt?: string;
    caption?: string;
    description?: string;
    showInHomeGallery?: boolean;
    galleryOrder?: number;
    gallerySubtitle?: string;
  } = {}
): Promise<MediaAsset> {
  const formData = new FormData();
  formData.append('image', file);
  if (meta.name) formData.append('name', meta.name);
  if (meta.alt) formData.append('alt', meta.alt);
  if (meta.caption) formData.append('caption', meta.caption);
  if (meta.description) formData.append('description', meta.description);
  if (meta.showInHomeGallery !== undefined) {
    formData.append('showInHomeGallery', String(meta.showInHomeGallery));
  }
  if (meta.galleryOrder !== undefined) {
    formData.append('galleryOrder', String(meta.galleryOrder));
  }
  if (meta.gallerySubtitle) {
    formData.append('gallerySubtitle', meta.gallerySubtitle);
  }

  const response = await fetch(`${getBackendApiBaseUrl()}/media/upload`, {
    method: 'POST',
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    body: formData,
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<{
    item: MediaAsset;
  }> | null;

  if (!response.ok || !payload?.success || !payload.data?.item) {
    throw new Error(payload?.message || 'Failed to upload image. Ensure it is under 1 MB.');
  }

  return payload.data.item;
}
