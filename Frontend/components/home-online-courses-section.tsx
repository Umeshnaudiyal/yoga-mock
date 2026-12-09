'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Clock3, Flame, Laptop, Tag } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../lib/backend-api';
import {
  FALLBACK_ONLINE_COURSES,
  formatCoursePrice,
  getPackMeta,
  type OnlineCourse,
} from '../lib/online-courses-data';
import { Reveal } from './reveal';

/**
 * Homepage Online Courses showcase placed right below the Open-Book Gallery:
 * - Zero excess vertical padding, aligned strictly to site width
 * - Desktop (`lg:`): crisp 4-column grid of highlighted paid online courses & workshops
 * - Mobile (`< md`): compact, scannable horizontal list-view cards
 */
export function HomeOnlineCoursesSection() {
  const [courses, setCourses] = useState<OnlineCourse[]>(FALLBACK_ONLINE_COURSES);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ courses: OnlineCourse[] }>('/courses')
      .then((res) => {
        if (cancelled) return;
        const list = res.data.courses || [];
        if (list.length > 0) setCourses(list);
      })
      .catch(() => null);

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleCourses = courses.slice(0, 4);

  return (
    <section
      id="home-online-courses"
      className="border-b border-sage/20 bg-cream px-3 py-8 sm:px-6 sm:py-10 lg:px-0 lg:py-12"
    >
      <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        {/* Aligned Editorial Section Header */}
        <Reveal>
          <div className="flex flex-col gap-3 border-b border-sage/20 pb-4 sm:flex-row sm:items-end sm:justify-between sm:pb-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-md border border-sage/30 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-forest">
                <Laptop size={12} className="text-coral" />
                <span>Live Online Cohorts · Trending Worldwide</span>
              </div>

              <h2 className="mt-2.5 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-ink sm:text-3xl lg:text-[38px]">
                Online Yoga Courses &amp;{' '}
                <span className="text-forest">Live Workshops</span>
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink/65 sm:text-sm">
                Monthly memberships, 3-month transformation packs &amp; 3/5/7-day live intensives with launch discounts.
              </p>
            </div>

            <Link
              href="/online-courses"
              className="hidden shrink-0 items-center gap-2 rounded-lg bg-forest px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_20px_rgba(24,43,34,0.18)] transition hover:bg-[#1a2c24] md:inline-flex"
            >
              <span>View All Courses</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </Reveal>

        {/* Mobile Professional List View (< md) */}
        <div className="mt-4 flex flex-col gap-3 md:hidden">
          {visibleCourses.map((course) => {
            const packMeta = getPackMeta(course.packCategory);
            const hasDiscount = course.originalPrice > course.price && course.discountPercent > 0;

            return (
              <Link
                key={course.id || course.slug}
                href={`/online-courses/${course.slug}`}
                className="group flex items-stretch gap-3 rounded-xl border border-sage/20 bg-white p-2.5 shadow-[0_6px_18px_rgba(24,43,34,0.06)] transition active:scale-[0.99]"
              >
                <div className="relative w-28 shrink-0 overflow-hidden rounded-lg bg-[#ebe5d5]">
                  <img
                    src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                    alt={course.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                  {hasDiscount && (
                    <span className="absolute left-1.5 top-1.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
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
                        <span className="inline-flex items-center gap-0.5 rounded bg-coral px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                          <Flame size={8} />
                          Trending
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1 line-clamp-2 font-display text-[13.5px] font-bold leading-snug text-ink">
                      {course.title}
                    </h3>

                    <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-ink/55">
                      <Clock3 size={10} className="text-coral" />
                      <span className="truncate">{course.durationLabel}</span>
                    </p>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-sage/15 pt-1.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-base font-extrabold text-forest">
                        {formatCoursePrice(course.price, course.currency)}
                      </span>
                      {hasDiscount && (
                        <span className="text-[10.5px] text-ink/40 line-through">
                          {formatCoursePrice(course.originalPrice, course.currency)}
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-forest">
                      Enroll <ArrowRight size={11} />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}

          <Link
            href="/online-courses"
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-forest py-3 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-sm"
          >
            <span>View All Online Courses</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Desktop Aligned 4-Column Grid View (md+) */}
        <div className="mt-6 hidden gap-5 md:grid md:grid-cols-2 xl:grid-cols-4">
          {visibleCourses.map((course, idx) => {
            const packMeta = getPackMeta(course.packCategory);
            const hasDiscount = course.originalPrice > course.price && course.discountPercent > 0;
            const savingsAmount = Math.max(0, course.originalPrice - course.price);

            return (
              <Reveal key={course.id || course.slug} delay={idx * 60}>
                <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-sage/20 bg-white shadow-[0_12px_32px_rgba(24,43,34,0.06)] transition duration-300 hover:-translate-y-1 hover:border-forest/35 hover:shadow-[0_20px_46px_rgba(24,43,34,0.12)]">
                  <Link
                    href={`/online-courses/${course.slug}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#ebe5d5]"
                  >
                    <img
                      src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                      alt={course.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.04]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15"
                    />

                    <div className="absolute left-2.5 top-2.5 flex flex-wrap items-center gap-1">
                      <span className="rounded bg-[#16271f]/90 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-sand">
                        {packMeta.shortLabel}
                      </span>
                      {course.isTrending && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-coral px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-white">
                          <Flame size={9} />
                          Trending
                        </span>
                      )}
                    </div>

                    {hasDiscount && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-[9.5px] font-extrabold uppercase text-white shadow-sm">
                        <Tag size={9} />
                        {course.discountPercent}% OFF
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-3 text-[10.5px] font-semibold text-sage">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Clock3 size={11} className="shrink-0 text-coral" />
                        <span className="truncate">{course.durationLabel}</span>
                      </span>
                    </div>

                    <h3 className="mt-2 line-clamp-2 font-display text-[17px] font-bold leading-snug tracking-[-0.02em] text-ink">
                      <Link
                        href={`/online-courses/${course.slug}`}
                        className="transition hover:text-forest"
                      >
                        {course.title}
                      </Link>
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink/65">
                      {course.summary || course.subtitle}
                    </p>

                    <p className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-ink/55">
                      <Calendar size={11} className="shrink-0 text-sage" />
                      <span className="truncate">{course.scheduleLabel}</span>
                    </p>
                  </div>

                  {/* Highlighted Amount + Enroll Strip */}
                  <div className="flex items-center justify-between gap-2 border-t border-sage/15 bg-[#f7f4ec] px-4 py-3">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-xl font-extrabold text-forest">
                          {formatCoursePrice(course.price, course.currency)}
                        </span>
                        {hasDiscount && (
                          <span className="text-[11px] font-medium text-ink/45 line-through">
                            {formatCoursePrice(course.originalPrice, course.currency)}
                          </span>
                        )}
                      </div>
                      {hasDiscount && (
                        <p className="text-[10px] font-bold text-emerald-700">
                          Save {formatCoursePrice(savingsAmount, course.currency)}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/online-courses/${course.slug}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-forest px-3 py-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#1a2c24]"
                    >
                      <span>View</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

