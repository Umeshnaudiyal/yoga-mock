import { classItems } from './site-data';

export type ClassCategory = 'Pilates' | 'Yoga' | 'Private & duet';
export type ClassMode = 'online' | 'offline';
export type ClassLevel = 'All Levels' | 'Beginner' | 'Intermediate' | 'Advanced';
export type ClassStatus = 'publish' | 'draft';

export interface ClassFaqItem {
  question: string;
  answer: string;
}

export interface RelatedCourseSummary {
  id: string;
  title: string;
  slug: string;
  packCategory?: string;
  price?: number;
  originalPrice?: number;
  currency?: 'INR' | 'USD';
}

export interface StudioClass {
  id: string;
  name: string;
  slug: string;
  category: ClassCategory;
  mode: ClassMode;
  location?: string;
  relatedCourseId?: string | null;
  relatedCourse?: RelatedCourseSummary | null;
  summary: string;
  description: string;
  image: string;
  level: ClassLevel;
  durationMinutes: number;
  scheduleLabel: string;
  language: string;
  instructorName: string;
  benefits: string[];
  faqs: ClassFaqItem[];
  isFeatured: boolean;
  replayIncluded: boolean;
  sortOrder: number;
  status: ClassStatus;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClassStatusCounts {
  all: number;
  publish: number;
  draft: number;
}

export const CLASS_CATEGORIES: ClassCategory[] = ['Pilates', 'Yoga', 'Private & duet'];
export const CLASS_LEVELS: ClassLevel[] = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

export const FALLBACK_STUDIO_CLASSES: StudioClass[] = classItems.map((item, idx) => ({
  id: `fallback-${item.slug}`,
  name: item.name,
  slug: item.slug,
  category: item.category,
  mode: 'online',
  location: '',
  relatedCourseId: null,
  relatedCourse: null,
  summary: item.summary,
  description: `<p>${item.description}</p>`,
  image: item.image,
  level: 'All Levels',
  durationMinutes: 60,
  scheduleLabel: 'Mon – Sat · Live Online',
  language: 'English',
  instructorName: 'Acharya Tejendra & VedantYogkulam Faculty',
  benefits: [],
  faqs: [],
  isFeatured: idx === 0 || idx === 5 || idx === 12,
  replayIncluded: true,
  sortOrder: idx + 1,
  status: 'publish',
}));

