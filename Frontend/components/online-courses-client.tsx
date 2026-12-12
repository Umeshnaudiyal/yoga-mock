'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Check,
  CircleCheck,
  Clock3,
  Flame,
  Flower2,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Timer,
  X,
} from 'lucide-react';
import { AnimatedCoursePrice } from './animated-course-price';
import { useBookingModal } from './booking-modal';
import { resolveMediaUrl } from '../lib/backend-api';
import {
  DEFAULT_COURSE_PACKS,
  formatCoursePrice,
  getPackMeta,
  type CoursePackCategory,
  type CoursePackItem,
  type OnlineCourse,
} from '../lib/online-courses-data';
import { Reveal } from './reveal';

const INITIAL_VISIBLE_COURSES = 4;

function useMidnightCountdown(): string {
  const [label, setLabel] = useState('Limited Batch');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setLabel(
        `${String(hrs).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(
          secs
        ).padStart(2, '0')}s left`
      );
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return label;
}

/** Alternating left/right showcase Online Courses catalog with dynamic pack filters, pricing highlights, and Load More. */
export function OnlineCoursesClient({
  courses,
  packs = DEFAULT_COURSE_PACKS,
}: {
  courses: OnlineCourse[];
  packs?: CoursePackItem[];
}) {
  const { openBooking } = useBookingModal();
  const countdownLabel = useMidnightCountdown();
  const [activePack, setActivePack] = useState<CoursePackCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COURSES);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [draftPack, setDraftPack] = useState<CoursePackCategory | 'all'>('all');
  const [draftSearch, setDraftSearch] = useState('');
  const [pulsingCtaSlugs, setPulsingCtaSlugs] = useState<Record<string, boolean>>({});

  const triggerCtaAttention = useCallback((slug: string) => {
    setPulsingCtaSlugs((cur) => ({ ...cur, [slug]: true }));
    window.setTimeout(() => {
      setPulsingCtaSlugs((cur) => ({ ...cur, [slug]: false }));
    }, 3200);
  }, []);

  const packCounts = useMemo(() => {
    const map = new Map<CoursePackCategory, number>();
    courses.forEach((c) => {
      map.set(c.packCategory, (map.get(c.packCategory) || 0) + 1);
    });
    return map;
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (activePack !== 'all' && course.packCategory !== activePack) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.subtitle.toLowerCase().includes(q) ||
        course.summary.toLowerCase().includes(q) ||
        course.durationLabel.toLowerCase().includes(q)
      );
    });
  }, [activePack, courses, searchQuery]);

  const displayedCourses = useMemo(
    () => filteredCourses.slice(0, visibleCount),
    [filteredCourses, visibleCount]
  );

  const remainingCount = Math.max(0, filteredCourses.length - displayedCourses.length);
  const activeFilterCount = (activePack !== 'all' ? 1 : 0) + (searchQuery.trim() ? 1 : 0);

  const selectPack = (pack: CoursePackCategory | 'all') => {
    setActivePack(pack);
    setVisibleCount(INITIAL_VISIBLE_COURSES);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(INITIAL_VISIBLE_COURSES);
  };

  const openMobileFilters = () => {
    setDraftPack(activePack);
    setDraftSearch(searchQuery);
    setMobileFilterOpen(true);
  };

  const applyMobileFilters = () => {
    setActivePack(draftPack);
    setSearchQuery(draftSearch);
    setVisibleCount(INITIAL_VISIBLE_COURSES);
    setMobileFilterOpen(false);
  };

  const resetFilters = () => {
    setActivePack('all');
    setSearchQuery('');
    setDraftPack('all');
    setDraftSearch('');
    setVisibleCount(INITIAL_VISIBLE_COURSES);
    setMobileFilterOpen(false);
  };

  return (
    <section className="bg-cream px-3 pb-12 pt-19 sm:px-8 sm:pb-22 sm:pt-24 lg:px-0 lg:pt-26">
      <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        {/* Editorial Page Title + Search Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between md:border-b md:border-sage/20 md:pb-4">
          <div className="py-1 sm:py-0">
            <h1 className="flex items-center gap-2.5 font-display text-[21px] font-bold leading-tight tracking-[-0.03em] text-ink sm:gap-3 sm:text-4xl lg:text-[42px]">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-coral/12 text-coral sm:h-10 sm:w-10">
                <Flower2 size={16} className="sm:h-5 sm:w-5" />
              </span>
              <span>
                Online Yoga Courses &amp;{' '}
                <span className="font-normal italic text-forest">Workshops</span>
              </span>
            </h1>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <label className="relative flex w-64 items-center">
              <Search size={14} className="pointer-events-none absolute left-3 text-ink/45" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search packs, pranayama..."
                className="w-full rounded-lg border border-sage/25 bg-white py-2 pl-9 pr-3 text-xs text-ink outline-none transition placeholder:text-ink/45 focus:border-forest"
              />
            </label>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-sage/25 bg-white px-3 py-2 text-xs font-semibold text-ink/75 transition hover:border-coral hover:text-coral"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search (Left) + Filter Packs (Right) (< md) */}
        <div className="mt-3 flex items-center gap-2 md:hidden">
          <label className="relative flex min-w-0 flex-1 items-center">
            <Search size={14} className="pointer-events-none absolute left-3 text-ink/45" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search live courses..."
              className="w-full rounded-lg border border-sage/25 bg-white py-2 pl-9 pr-3 text-base text-ink outline-none placeholder:text-ink/45 focus:border-forest"
            />
          </label>

          <button
            type="button"
            onClick={openMobileFilters}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sage/25 bg-white px-3 py-2.5 text-xs font-bold text-ink shadow-2xs"
          >
            <SlidersHorizontal size={14} className="text-forest" />
            <span>Filter Packs</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Desktop Pack Sub-Category Filter Strip (md+) */}
        <div className="mt-4 hidden flex-wrap items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => selectPack('all')}
            className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold transition ${activePack === 'all'
              ? 'border-forest bg-forest text-white shadow-2xs'
              : 'border-sage/25 bg-white text-ink/75 hover:border-forest/40 hover:text-forest'
              }`}
          >
            All Programs ({courses.length})
          </button>

          {packs.map((pack) => {
            const count = packCounts.get(pack.slug) || 0;
            return (
              <button
                key={pack.slug}
                type="button"
                onClick={() => selectPack(pack.slug)}
                className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold transition ${activePack === pack.slug
                  ? 'border-forest bg-forest text-white shadow-2xs'
                  : 'border-sage/25 bg-white text-ink/75 hover:border-forest/40 hover:text-forest'
                  }`}
              >
                {pack.shortLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Alternating Feature-Row Showcase List */}
        {displayedCourses.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-sage/20 bg-white p-12 text-center shadow-2xs">
            <Sparkles size={26} className="mx-auto text-sage" />
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              No online courses match this filter
            </h2>
            <p className="mt-1.5 text-sm text-ink/60">
              Try selecting another pack or clearing your search query.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-forest px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Show All Courses
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Showcase: Featured "Most Popular" Card + Compact List Cards (< md) */}
            <div className="mt-3.5 flex flex-col gap-3 md:hidden">
              {displayedCourses.map((course, idx) => {
                const packMeta = getPackMeta(course.packCategory, packs);
                const hasDiscount =
                  course.originalPrice > course.price && course.discountPercent > 0;
                const savingsAmount = Math.max(0, course.originalPrice - course.price);
                const hasAnyBlast = displayedCourses.some((c) => Boolean(c.showPriceDropAnimation));
                const showBlast = Boolean(course.showPriceDropAnimation) || (!hasAnyBlast && idx === 0);

                if (showBlast) {
                  return (
                    <article
                      key={`mobile-popular-${course.id || course.slug}`}
                      className="overflow-hidden rounded-md border border-sage/25 bg-white shadow-[0_10px_24px_rgba(24,43,34,0.08)]"
                    >
                      <Link href={`/online-courses/${course.slug}`} className="relative block">
                        <img
                          src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                          alt={course.title}
                          loading="lazy"
                          decoding="async"
                          className="h-40 w-full object-cover object-center"
                        />
                        {hasDiscount && (
                          <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[9.5px] font-extrabold text-white shadow-sm">
                            <Tag size={9} />
                            {course.discountPercent}% OFF
                          </span>
                        )}
                        <div className="absolute bottom-2 left-2 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-md bg-coral px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-white shadow-sm">
                            <Sparkles size={9} />
                            Most Popular
                          </span>
                          <span className="rounded-md bg-white/95 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-forest shadow-sm">
                            {packMeta.shortLabel}
                          </span>
                        </div>
                      </Link>

                      <div className="p-3">
                        <Link href={`/online-courses/${course.slug}`}>
                          <h2 className="font-display text-base font-extrabold leading-snug tracking-[-0.02em] text-ink">
                            {course.title}
                          </h2>
                          <p className="mt-0.5 line-clamp-1 text-[11.5px] leading-relaxed text-ink/65">
                            {course.summary || course.subtitle}
                          </p>
                        </Link>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10.5px] font-medium text-ink/65">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 size={10} className="text-coral" />
                            {course.durationLabel}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={10} className="text-sage" />
                            {course.scheduleLabel}
                          </span>
                        </div>

                        <div className="mt-2 border-t border-sage/15 pt-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <AnimatedCoursePrice
                              price={course.price}
                              originalPrice={course.originalPrice}
                              currency={course.currency}
                              blast
                              onRevealComplete={() => triggerCtaAttention(course.slug)}
                              className="font-display text-xl font-extrabold text-forest"
                              strikeClassName="text-[11px] font-medium text-ink/45 line-through"
                            />
                            {hasDiscount && (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-coral" />
                                Now or Never · Save {formatCoursePrice(savingsAmount, course.currency)}
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5 grid grid-cols-2 gap-2">
                            <Link
                              href={`/online-courses/${course.slug}`}
                              className="inline-flex w-full items-center justify-center rounded-lg border border-forest/25 bg-white px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-forest transition duration-200 hover:bg-forest hover:text-white active:scale-95"
                            >
                              <span>View Details</span>
                            </Link>

                            <button
                              type="button"
                              onClick={() => openBooking()}
                              style={
                                pulsingCtaSlugs[course.slug]
                                  ? { animation: 'cta-invite-pulse 1.05s ease-in-out 2' }
                                  : undefined
                              }
                              className="group/btn relative inline-flex w-full items-center justify-center gap-1 overflow-hidden rounded-lg bg-gradient-to-r from-[#c9785d] to-[#b55e43] px-3 py-2 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white shadow-[0_6px_14px_rgba(201,120,93,0.28)] transition duration-200 active:scale-95"
                            >
                              <span
                                aria-hidden="true"
                                style={
                                  pulsingCtaSlugs[course.slug]
                                    ? { animation: 'cta-auto-shine 1.3s ease-out 2' }
                                    : undefined
                                }
                                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover/btn:translate-x-[320%]"
                              />
                              <span className="relative">Enroll Now</span>
                              <ArrowRight size={11} className="relative" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={`mobile-${course.id || course.slug}`}
                    className="rounded-md border border-sage/20 bg-white p-3 shadow-[0_8px_22px_rgba(24,43,34,0.06)]"
                  >
                    <Link
                      href={`/online-courses/${course.slug}`}
                      className="flex items-stretch gap-3"
                    >
                      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded bg-[#ebe5d5]">
                        <img
                          src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                          alt={course.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-center"
                        />
                        {hasDiscount && (
                          <span className="absolute left-1.5 top-1.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-2xs">
                            {course.discountPercent}% OFF
                          </span>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-sage-pale px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-forest">
                              {packMeta.shortLabel}
                            </span>
                            {course.isTrending && (
                              <span className="inline-flex items-center gap-1 rounded border border-coral/35 bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase text-ink">
                                <Flame size={8} className="fill-[#e05d3a] text-[#e05d3a]" />
                                Trending
                              </span>
                            )}
                          </div>

                          <h2 className="mt-1 line-clamp-2 font-display text-[14.5px] font-bold leading-snug text-ink">
                            {course.title}
                          </h2>
                        </div>

                        <div className="space-y-0.5 text-[10.5px] text-ink/60">
                          <p className="flex items-center gap-1 truncate">
                            <Clock3 size={10} className="shrink-0 text-coral" />
                            <span className="truncate">{course.durationLabel}</span>
                          </p>
                          <p className="flex items-center gap-1 truncate">
                            <Calendar size={10} className="shrink-0 text-sage" />
                            <span className="truncate">{course.scheduleLabel}</span>
                          </p>
                        </div>
                      </div>
                    </Link>

                    <div className="mt-2.5 border-t border-sage/15 pt-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <AnimatedCoursePrice
                          price={course.price}
                          originalPrice={course.originalPrice}
                          currency={course.currency}
                          blast={showBlast}
                          onRevealComplete={() => triggerCtaAttention(course.slug)}
                          className="font-display text-xl font-extrabold text-forest"
                          strikeClassName="text-xs font-medium text-ink/45 line-through"
                        />

                        {hasDiscount && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-coral" />
                            Now or Never · Save {formatCoursePrice(savingsAmount, course.currency)}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <Link
                          href={`/online-courses/${course.slug}`}
                          className="inline-flex w-full items-center justify-center rounded-lg border border-forest/25 bg-white px-2.5 py-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-forest transition duration-200 hover:bg-forest hover:text-white active:scale-95"
                        >
                          <span>View Details</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => openBooking()}
                          style={
                            pulsingCtaSlugs[course.slug]
                              ? { animation: 'cta-invite-pulse 1.05s ease-in-out 2' }
                              : undefined
                          }
                          className="group/btn relative inline-flex w-full items-center justify-center gap-1 overflow-hidden rounded-lg bg-gradient-to-r from-[#c9785d] to-[#b55e43] px-3 py-2 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-white shadow-[0_8px_18px_rgba(201,120,93,0.3)] transition duration-200 active:scale-95"
                        >
                          <span
                            aria-hidden="true"
                            style={
                              pulsingCtaSlugs[course.slug]
                                ? { animation: 'cta-auto-shine 1.3s ease-out 2' }
                                : undefined
                            }
                            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover/btn:translate-x-[320%]"
                          />
                          <span className="relative">Enroll Now</span>
                          <ArrowRight size={11} className="relative" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Alternating Feature-Row Showcase List (md+) */}
            <div className="mt-10 hidden space-y-16 md:block lg:space-y-20">
              {displayedCourses.map((course, idx) => {
                const reverse = idx % 2 === 1;
                const packMeta = getPackMeta(course.packCategory, packs);
                const hasDiscount =
                  course.originalPrice > course.price && course.discountPercent > 0;
                const savingsAmount = Math.max(0, course.originalPrice - course.price);
                const hasAnyBlast = displayedCourses.some((c) => Boolean(c.showPriceDropAnimation));
                const showBlast = Boolean(course.showPriceDropAnimation) || (!hasAnyBlast && idx === 0);

                return (
                  <article
                    key={course.id || course.slug}
                    className={`grid items-center gap-7 sm:gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-20 ${reverse ? 'lg:[&>div:first-child]:order-2' : ''
                      }`}
                  >
                    {/* Framed Course Photo */}
                    <Reveal>
                      <Link
                        href={`/online-courses/${course.slug}`}
                        className="group relative block"
                      >
                        <div
                          aria-hidden="true"
                          className="absolute -inset-2 hidden rounded-2xl border border-sage/20 sm:-inset-3 sm:block sm:rounded-[28px]"
                        />
                        <div className="relative overflow-hidden rounded-xl bg-[#ebe5d5] shadow-[0_20px_50px_rgba(36,56,44,0.14)] sm:rounded-2xl">
                          <img
                            src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                            alt={course.title}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[1.5] w-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
                          />
                          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-[#16271f]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-sand">
                              {packMeta.badge}
                            </span>
                            {showBlast ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-coral px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white shadow-sm">
                                <Sparkles size={10} />
                                Most Popular
                              </span>
                            ) : (
                              course.isTrending && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink shadow-sm">
                                  <Flame size={10} className="fill-[#e05d3a] text-[#e05d3a]" />
                                  Trending
                                </span>
                              )
                            )}
                          </div>

                          {hasDiscount && (
                            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-white shadow-sm">
                              <Tag size={10} />
                              {course.discountPercent}% OFF
                            </span>
                          )}

                          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-[#16271f]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-coral" />
                            Live Batch Open
                          </span>
                        </div>
                      </Link>
                    </Reveal>

                    {/* Structured Editorial Course Copy, Checklist & Highlighted Pricing */}
                    <Reveal delay={90}>
                      <div>
                        <div className="mb-3 inline-flex flex-wrap items-center gap-2 rounded-md border border-sage/25 bg-white px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-forest shadow-2xs">
                          <span>{packMeta.label}</span>
                          <span className="text-ink/25">·</span>
                          <span className="text-coral">{course.level}</span>
                        </div>

                        <h2 className="font-display text-2xl font-bold leading-[1.1] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[40px]">
                          <Link
                            href={`/online-courses/${course.slug}`}
                            className="transition hover:text-forest"
                          >
                            {course.title}
                          </Link>
                        </h2>

                        <p className="mt-3 max-w-xl text-[14.5px] leading-6 text-ink/72 sm:text-[15.5px] sm:leading-7">
                          {course.summary || course.subtitle}
                        </p>

                        {/* Elevated Schedule + Price-Drop + Dynamic Blast Pop Urgency Card */}
                        <div className="mt-5 overflow-visible rounded-xl border border-sage/25 bg-white shadow-[0_10px_28px_rgba(24,43,34,0.06)]">
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-[#c9785d]/20 bg-gradient-to-r from-[#fff5ef] via-[#fffaf7] to-[#f4faf5] px-4 py-2 text-[10.5px] font-bold">
                            <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.14em] text-[#b55e43]">
                              <span className="h-2 w-2 animate-pulse rounded-full bg-[#c9785d]" />
                              {course.offerBadgeText ||
                                "Now or Never · Don't Miss This Cohort"}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-forest shadow-2xs ring-1 ring-sage/20">
                              <Timer size={10} className="text-coral" />
                              {countdownLabel}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                            <div className="min-w-0 flex-1 space-y-2 border-r border-sage/15 pr-4">
                              <p className="flex items-center gap-2 text-sm font-bold text-ink">
                                <Clock3 size={15} className="shrink-0 text-coral" />
                                <span>{course.durationLabel}</span>
                              </p>
                              <p className="flex items-center gap-2 text-xs font-semibold text-ink/70 sm:text-[13px]">
                                <Calendar size={15} className="shrink-0 text-sage" />
                                <span>{course.scheduleLabel}</span>
                              </p>
                            </div>

                            <div className="shrink-0 pl-1 text-right">
                              <div className="flex items-baseline justify-end gap-2">
                                <AnimatedCoursePrice
                                  price={course.price}
                                  originalPrice={course.originalPrice}
                                  currency={course.currency}
                                  blast={showBlast}
                                  onRevealComplete={() => triggerCtaAttention(course.slug)}
                                  className="font-display text-2xl font-extrabold tracking-tight text-forest sm:text-[32px]"
                                  strikeClassName="text-sm font-semibold text-ink/45 line-through"
                                />
                              </div>
                              {hasDiscount && (
                                <span className="mt-1 inline-flex items-center gap-1 rounded bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                  <Sparkles size={10} />
                                  Price Drop · Save {formatCoursePrice(savingsAmount, course.currency)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {course.highlights.length > 0 && (
                          <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {course.highlights.slice(0, 4).map((check) => (
                              <li
                                key={check}
                                className="flex items-center gap-2.5 rounded-lg border border-sage/15 bg-white/85 px-3.5 py-2.5 text-[13px] font-medium leading-snug text-ink/80"
                              >
                                <CircleCheck size={15} className="shrink-0 text-emerald-700" />
                                <span>{check}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {/* High-Focus Animated Conversion Action Buttons */}
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => openBooking()}
                            style={
                              pulsingCtaSlugs[course.slug]
                                ? { animation: 'cta-invite-pulse 1.05s ease-in-out 2' }
                                : undefined
                            }
                            className="group/btn relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#c9785d] via-[#be6a4f] to-[#b35c40] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_14px_30px_rgba(201,120,93,0.34)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(201,120,93,0.46)] active:translate-y-0"
                          >
                            <span
                              aria-hidden="true"
                              style={
                                pulsingCtaSlugs[course.slug]
                                  ? { animation: 'cta-auto-shine 1.3s ease-out 2' }
                                  : undefined
                              }
                              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover/btn:translate-x-[320%]"
                            />
                            <span className="relative">Enroll Now</span>
                            <ArrowRight
                              size={15}
                              className="relative transition-transform duration-300 group-hover/btn:translate-x-1"
                            />
                          </button>

                          <Link
                            href={`/online-courses/${course.slug}`}
                            className="group/det inline-flex items-center gap-2 rounded-xl border border-forest/25 bg-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-forest shadow-2xs transition duration-300 hover:-translate-y-0.5 hover:border-forest hover:bg-forest hover:text-white active:translate-y-0"
                          >
                            <span>View Details</span>
                            <ArrowRight
                              size={14}
                              className="transition-transform duration-300 group-hover/det:translate-x-1"
                            />
                          </Link>
                        </div>
                      </div>
                    </Reveal>
                  </article>
                );
              })}
            </div>

            {/* Load More Button After 4 Courses */}
            {remainingCount > 0 && (
              <div className="mt-12 flex justify-center border-t border-sage/20 pt-8">
                <button
                  type="button"
                  onClick={() => setVisibleCount((cur) => cur + 4)}
                  className="inline-flex items-center gap-2.5 rounded-lg border border-forest/25 bg-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-forest shadow-sm transition hover:bg-forest hover:text-white"
                >
                  <span>Load More Courses</span>
                  <span className="rounded bg-sage-pale px-2 py-0.5 font-mono text-[11px] text-forest">
                    +{remainingCount}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile Bottom-to-Top 80vh Pack Filter Sheet (< md) */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter online courses"
          onClick={() => setMobileFilterOpen(false)}
          className="fixed inset-0 z-[125] flex items-end bg-black/50 md:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up flex h-[80vh] w-full flex-col overflow-hidden rounded-t-2xl bg-[#fbf9f4] shadow-2xl"
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-ink/20" />
            </div>

            <div className="flex items-center justify-between border-b border-ink/10 px-5 pb-3.5 pt-1">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">Filter Online Packs</h2>
                <p className="text-xs text-ink/55">Monthly, 3-month &amp; live intensive workshops</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink/15 bg-white text-ink/70"
              >
                <X size={16} />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/55">
                  Search Program
                </p>
                <label className="relative mt-2 flex items-center">
                  <Search size={15} className="pointer-events-none absolute left-3 text-ink/45" />
                  <input
                    type="search"
                    value={draftSearch}
                    onChange={(e) => setDraftSearch(e.target.value)}
                    placeholder="Search hatha, pranayama, workshop..."
                    className="w-full rounded-lg border border-ink/15 bg-white py-2.5 pl-9 pr-3 text-base text-ink outline-none focus:border-forest"
                  />
                </label>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/55">
                  Course Pack Category
                </p>
                <div className="mt-2.5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftPack('all')}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold ${draftPack === 'all'
                      ? 'border-forest bg-forest text-white'
                      : 'border-ink/15 bg-white text-ink/80'
                      }`}
                  >
                    <span>All Programs ({courses.length})</span>
                    {draftPack === 'all' && <Check size={14} />}
                  </button>

                  {packs.map((pack) => {
                    const count = packCounts.get(pack.slug) || 0;
                    return (
                      <button
                        key={pack.slug}
                        type="button"
                        onClick={() => setDraftPack(pack.slug)}
                        className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold ${draftPack === pack.slug
                          ? 'border-forest bg-forest text-white'
                          : 'border-ink/15 bg-white text-ink/80'
                          }`}
                      >
                        <span>
                          {pack.name} ({count})
                        </span>
                        {draftPack === pack.slug && <Check size={14} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-ink/10 bg-white px-5 py-3.5">
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-ink/20 bg-white px-4 py-2.5 text-xs font-bold text-ink"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={applyMobileFilters}
                className="flex-1 rounded-lg bg-forest py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
