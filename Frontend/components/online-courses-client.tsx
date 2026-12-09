'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Flame,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { resolveMediaUrl } from '../lib/backend-api';
import {
  COURSE_PACK_OPTIONS,
  formatCoursePrice,
  getPackMeta,
  type CoursePackCategory,
  type OnlineCourse,
} from '../lib/online-courses-data';
import { Reveal } from './reveal';

/** Editorial alternating 7/5 & 5/7 Online Courses catalog with pack filters, pricing & discounts. */
export function OnlineCoursesClient({ courses }: { courses: OnlineCourse[] }) {
  const [activePack, setActivePack] = useState<CoursePackCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [draftPack, setDraftPack] = useState<CoursePackCategory | 'all'>('all');
  const [draftSearch, setDraftSearch] = useState('');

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

  // Group into alternating 7/5 & 5/7 editorial rows
  const pairedRows = useMemo(() => {
    const rows: OnlineCourse[][] = [];
    for (let i = 0; i < filteredCourses.length; i += 2) {
      rows.push(filteredCourses.slice(i, i + 2));
    }
    return rows;
  }, [filteredCourses]);

  const activeFilterCount = (activePack !== 'all' ? 1 : 0) + (searchQuery.trim() ? 1 : 0);

  const openMobileFilters = () => {
    setDraftPack(activePack);
    setDraftSearch(searchQuery);
    setMobileFilterOpen(true);
  };

  const applyMobileFilters = () => {
    setActivePack(draftPack);
    setSearchQuery(draftSearch);
    setMobileFilterOpen(false);
  };

  const resetFilters = () => {
    setActivePack('all');
    setSearchQuery('');
    setDraftPack('all');
    setDraftSearch('');
    setMobileFilterOpen(false);
  };

  return (
    <section className="bg-[#eee9dd] px-3 pb-14 pt-16 sm:px-8 sm:pb-20 sm:pt-20 lg:px-0 lg:pt-22">
      <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        {/* Compact Editorial Index Header matching reference */}
        <div className="flex flex-col gap-3 border-b border-ink/12 pb-3.5 sm:flex-row sm:items-end sm:justify-between sm:pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-forest">
              Live Online Cohorts · Trending Worldwide
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-ink sm:text-4xl lg:text-[42px]">
              Online Yoga Courses &amp; Workshops
            </h1>
          </div>

          {/* Desktop Search Inline on Right */}
          <div className="hidden items-center gap-2 md:flex">
            <label className="relative flex w-64 items-center">
              <Search size={14} className="pointer-events-none absolute left-3 text-ink/45" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search packs, pranayama..."
                className="w-full rounded-md border border-ink/15 bg-white/80 py-2 pl-9 pr-3 text-xs text-ink outline-none transition placeholder:text-ink/45 focus:border-forest focus:bg-white"
              />
            </label>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-md border border-ink/15 bg-white/80 px-3 py-2 text-xs font-semibold text-ink/75 transition hover:border-coral hover:text-coral"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Mobile Filter Trigger Bar (< md) */}
        <div className="mt-4 flex items-center gap-2.5 md:hidden">
          <button
            type="button"
            onClick={openMobileFilters}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-xs font-bold text-ink shadow-2xs"
          >
            <SlidersHorizontal size={14} className="text-forest" />
            <span>Filter Packs</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <label className="relative flex min-w-0 flex-1 items-center">
            <Search size={14} className="pointer-events-none absolute left-3 text-ink/45" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search live courses..."
              className="w-full rounded-lg border border-ink/15 bg-white py-2 pl-9 pr-3 text-base text-ink outline-none placeholder:text-ink/45 focus:border-forest"
            />
          </label>
        </div>

        {/* Desktop Rectangular Pack Filter Strip (md+) */}
        <div className="mt-4 hidden flex-wrap items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => setActivePack('all')}
            className={`rounded-[4px] border px-3 py-1.5 text-[11px] font-semibold tracking-wide transition ${
              activePack === 'all'
                ? 'border-ink bg-ink text-white'
                : 'border-ink/15 bg-white/60 text-ink/75 hover:border-ink/40 hover:bg-white'
            }`}
          >
            All Programs ({courses.length})
          </button>

          {COURSE_PACK_OPTIONS.map((pack) => {
            const count = packCounts.get(pack.value) || 0;
            return (
              <button
                key={pack.value}
                type="button"
                onClick={() => setActivePack(pack.value)}
                className={`rounded-[4px] border px-3 py-1.5 text-[11px] font-semibold tracking-wide transition ${
                  activePack === pack.value
                    ? 'border-ink bg-ink text-white'
                    : 'border-ink/15 bg-white/60 text-ink/75 hover:border-ink/40 hover:bg-white'
                }`}
              >
                {pack.shortLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Alternating 7/5 & 5/7 Asymmetric Editorial Course Rows */}
        {filteredCourses.length === 0 ? (
          <div className="mt-10 rounded-xl border border-ink/15 bg-white/60 p-12 text-center">
            <Sparkles size={26} className="mx-auto text-forest" />
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              No online courses match this filter
            </h2>
            <p className="mt-1.5 text-sm text-ink/60">
              Try selecting another pack or clearing your search query.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-md bg-forest px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Show All Courses
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-10 sm:mt-7 sm:space-y-12">
            {pairedRows.map((row, rowIdx) => {
              const evenRow = rowIdx % 2 === 0;
              return (
                <div
                  key={`course-row-${rowIdx}`}
                  className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-12 md:gap-y-12"
                >
                  {row.map((course, colIdx) => {
                    const globalIdx = rowIdx * 2 + colIdx;
                    const isWide =
                      row.length === 1 ? true : evenRow ? colIdx === 0 : colIdx === 1;
                    const colSpanClass = isWide ? 'md:col-span-7' : 'md:col-span-5';
                    const mobileAspect = globalIdx % 2 === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]';
                    const packMeta = getPackMeta(course.packCategory);
                    const hasDiscount =
                      course.originalPrice > course.price && course.discountPercent > 0;
                    const savingsAmount = Math.max(0, course.originalPrice - course.price);

                    return (
                      <Reveal
                        key={course.id || course.slug}
                        delay={colIdx * 70}
                        className={colSpanClass}
                      >
                        <article className="group flex flex-col">
                          {/* Clean Framed Thumbnail with Subtle Top Corner Badges */}
                          <Link
                            href={`/online-courses/${course.slug}`}
                            className="relative block w-full overflow-hidden rounded-xl border border-ink/15 bg-[#dfdad0]"
                          >
                            <img
                              src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                              alt={course.title}
                              loading="lazy"
                              decoding="async"
                              className={`w-full object-cover object-center transition duration-500 group-hover:scale-[1.025] md:aspect-auto ${mobileAspect} sm:h-[300px] lg:h-[340px]`}
                            />

                            {course.isTrending && (
                              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded bg-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-sm">
                                <Flame size={10} />
                                Trending
                              </span>
                            )}

                            {hasDiscount && (
                              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white shadow-sm">
                                <Tag size={10} />
                                {course.discountPercent}% OFF
                              </span>
                            )}
                          </Link>

                          {/* Clean Editorial Copy & Highlighted Amount Directly Below Image */}
                          <div className="mt-3.5 sm:mt-4">
                            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold tracking-wide text-forest">
                              <span className="uppercase">{packMeta.badge}</span>
                              <span className="text-ink/30">·</span>
                              <span className="text-ink/60">{course.durationLabel}</span>
                              <span className="text-ink/30">·</span>
                              <span className="text-ink/60">{course.level}</span>
                            </p>

                            <h2 className="mt-1.5 font-display text-xl font-bold leading-snug tracking-[-0.025em] text-ink sm:text-[24px]">
                              <Link
                                href={`/online-courses/${course.slug}`}
                                className="transition hover:text-forest"
                              >
                                {course.title}
                              </Link>
                            </h2>

                            <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-ink/68 sm:text-sm">
                              {course.summary || course.subtitle}
                            </p>

                            {/* Highlighted Price + Discount Savings + CTA */}
                            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/12 pt-3">
                              <div className="flex flex-wrap items-baseline gap-2">
                                <span className="font-display text-2xl font-extrabold tracking-tight text-forest">
                                  {formatCoursePrice(course.price, course.currency)}
                                </span>
                                {hasDiscount && (
                                  <>
                                    <span className="text-xs font-semibold text-ink/45 line-through">
                                      {formatCoursePrice(course.originalPrice, course.currency)}
                                    </span>
                                    <span className="rounded bg-emerald-700/10 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800">
                                      Save {formatCoursePrice(savingsAmount, course.currency)}
                                    </span>
                                  </>
                                )}
                              </div>

                              <Link
                                href={`/online-courses/${course.slug}`}
                                className="inline-flex items-center gap-1.5 rounded-md bg-forest px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#16271f]"
                              >
                                <span>View Program</span>
                                <ArrowRight size={13} />
                              </Link>
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    );
                  })}
                </div>
              );
            })}
          </div>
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
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold ${
                      draftPack === 'all'
                        ? 'border-forest bg-forest text-white'
                        : 'border-ink/15 bg-white text-ink/80'
                    }`}
                  >
                    <span>All Programs ({courses.length})</span>
                    {draftPack === 'all' && <Check size={14} />}
                  </button>

                  {COURSE_PACK_OPTIONS.map((pack) => {
                    const count = packCounts.get(pack.value) || 0;
                    return (
                      <button
                        key={pack.value}
                        type="button"
                        onClick={() => setDraftPack(pack.value)}
                        className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold ${
                          draftPack === pack.value
                            ? 'border-forest bg-forest text-white'
                            : 'border-ink/15 bg-white text-ink/80'
                        }`}
                      >
                        <span>
                          {pack.label} ({count})
                        </span>
                        {draftPack === pack.value && <Check size={14} />}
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
