export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  mediaUrl: string;
  mobileMediaUrl?: string;
  ctaLabel: string;
  ctaLink: string;
  linkedCourseSlug: string;
  priceLabel: string;
  originalPriceLabel: string;
  showCountdown: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

