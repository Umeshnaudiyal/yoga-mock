'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../lib/backend-api';
import type { PromoBanner } from '../lib/promo-banners-data';

const DEFAULT_GIF_BANNER: PromoBanner = {
  id: 'default-online-course-gif',
  title: 'Online Yoga Courses & Live Workshops — Price Drop Offer',
  subtitle: '',
  badgeText: '',
  mediaUrl: '/images/online-course-offer-desktop.gif',
  mobileMediaUrl: '/images/online-course-offer-mobile.gif',
  ctaLabel: 'Enroll Now',
  ctaLink: '/online-courses',
  linkedCourseSlug: '',
  priceLabel: '',
  originalPriceLabel: '',
  showCountdown: false,
  isActive: true,
  sortOrder: 0,
};

/**
 * Page-width Homepage Promotional Banner displaying separate
 * Desktop & Mobile images or animated GIFs with no text overlays.
 */
export function HomePromoBannerSection() {
  const [banners, setBanners] = useState<PromoBanner[]>([DEFAULT_GIF_BANNER]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ banners: PromoBanner[] }>('/banners')
      .then((res) => {
        if (!cancelled && Array.isArray(res.data?.banners)) {
          setBanners(res.data.banners.filter((b) => b.isActive !== false));
        }
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % banners.length;
  const banner = banners[safeIndex];
  const desktopSrc = resolveMediaUrl(banner.mediaUrl, '/images/online-course-offer-desktop.gif');
  const mobileSrc = resolveMediaUrl(
    banner.mobileMediaUrl || banner.mediaUrl,
    '/images/online-course-offer-mobile.gif'
  );

  return (
    <section aria-label={banner.title || 'Promotional Banner'} className="relative w-full">
      <div className="relative w-full overflow-hidden bg-[#13221a]">
        <Link
          href={banner.ctaLink || '/online-courses'}
          aria-label={banner.title || 'View Offer'}
          className="block w-full"
        >
          {/* Mobile Banner (< md) */}
          <img
            src={mobileSrc}
            alt={banner.title || 'Promotional Banner'}
            loading="lazy"
            decoding="async"
            className="block h-[230px] w-full object-cover object-center sm:h-[300px] md:hidden"
          />

          {/* Desktop Banner (>= md) */}
          <img
            src={desktopSrc}
            alt={banner.title || 'Promotional Banner'}
            loading="lazy"
            decoding="async"
            className="hidden h-[320px] w-full object-cover object-center md:block lg:h-[380px] xl:h-[420px]"
          />
        </Link>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous banner"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length)
              }
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur-xs transition hover:bg-black/65"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next banner"
              onClick={() => setActiveIndex((prev) => (prev + 1) % banners.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur-xs transition hover:bg-black/65"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
              {banners.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show banner ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
