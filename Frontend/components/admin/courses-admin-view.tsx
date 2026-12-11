'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Flame,
  GraduationCap,
  Layers,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../../lib/backend-api';
import {
  DEFAULT_COURSE_PACKS,
  formatCoursePrice,
  getPackMeta,
  type CoursePackCategory,
  type CoursePackItem,
  type OnlineCourse,
} from '../../lib/online-courses-data';
import { AdminStudioShell } from './admin-studio-shell';

/** Studio Admin CMS manager displaying Online Courses in a Yoga-Blogs-style table linking to dedicated Create & Edit pages. */
export function CoursesAdminView() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  const [courses, setCourses] = useState<OnlineCourse[]>([]);
  const [packs, setPacks] = useState<CoursePackItem[]>(DEFAULT_COURSE_PACKS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [packFilter, setPackFilter] = useState<CoursePackCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadCourses = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ courses: OnlineCourse[]; packs?: CoursePackItem[] }>(
        '/courses?status=all',
        { accessToken }
      );
      setCourses(res.data.courses || []);
      if (res.data.packs?.length) setPacks(res.data.packs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load online courses.');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    apiRequest<{ courses: OnlineCourse[]; packs?: CoursePackItem[] }>('/courses?status=all', {
      accessToken,
    })
      .then((res) => {
        if (!cancelled) {
          setCourses(res.data.courses || []);
          if (res.data.packs?.length) setPacks(res.data.packs);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load online courses.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const metrics = useMemo(() => {
    const publishedCount = courses.filter((c) => c.status === 'published').length;
    const trendingCount = courses.filter((c) => c.isTrending).length;
    const workshopCount = courses.filter((c) => c.packCategory.startsWith('workshop-')).length;
    const avgDiscount = courses.length
      ? Math.round(courses.reduce((acc, c) => acc + (c.discountPercent || 0), 0) / courses.length)
      : 0;
    return {
      total: courses.length,
      publishedCount,
      publishedRatio: courses.length ? Math.round((publishedCount / courses.length) * 100) : 0,
      trendingCount,
      workshopCount,
      avgDiscount,
    };
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (packFilter !== 'all' && course.packCategory !== packFilter) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.durationLabel.toLowerCase().includes(q) ||
        course.scheduleLabel.toLowerCase().includes(q)
      );
    });
  }, [courses, packFilter, searchQuery]);

  const handleDelete = async (course: OnlineCourse) => {
    if (!accessToken) return;
    if (!window.confirm(`Delete "${course.title}" permanently?`)) return;

    try {
      await apiRequest(`/courses/${course.id}`, {
        method: 'DELETE',
        accessToken,
      });
      await loadCourses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete course.');
    }
  };

  return (
    <AdminStudioShell
      title="Online Courses & Workshops"
      subtitle="Manage live monthly packs, 3-month programs & 3/5/7-day online workshops"
      headerActions={
        <div className="flex items-center gap-2">
          <Link
            href="/online-courses"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sage/25 bg-white px-3.5 py-2 text-xs font-semibold text-forest transition hover:bg-sage-pale/40"
          >
            <ExternalLink size={13} />
            <span>View Live Page</span>
          </Link>
          <Link
            href="/dashboard/courses/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#13251d]"
          >
            <Plus size={14} />
            <span>Add Online Course</span>
          </Link>
        </div>
      }
    >
      <div className="w-full space-y-4 text-ink">
        {/* Top 4-Card Full-Width Metrics Strip matching Yoga Blogs */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <div className="rounded-2xl border border-sage/20 bg-white p-4 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
                Total Online Courses
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage-pale/70 text-forest">
                <Layers size={15} />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-ink">{metrics.total}</span>
              <span className="text-xs font-medium text-sage">5 pack categories</span>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200/70 bg-white p-4 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
                Published Live
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 size={15} />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-emerald-800">
                {metrics.publishedCount}
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {metrics.publishedRatio}% live
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sage/20 bg-white p-4 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
                Trending Cohorts
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral/15 text-coral">
                <Flame size={15} />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-ink">
                {metrics.trendingCount}
              </span>
              <span className="text-xs text-ink/55">{metrics.workshopCount} workshops</span>
            </div>
          </div>

          <div className="rounded-2xl border border-sage/20 bg-white p-4 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
                Avg. Launch Discount
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Sparkles size={15} />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-ink">
                {metrics.avgDiscount}%
              </span>
              <span className="text-xs text-ink/55">off MRP</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Filter & Search Toolbar Card matching Yoga Blogs */}
        <div className="rounded-2xl border border-sage/20 bg-white p-3.5 shadow-[0_6px_22px_rgba(35,59,48,0.04)] sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPackFilter('all')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  packFilter === 'all'
                    ? 'bg-forest text-white shadow-2xs'
                    : 'bg-[#f4f1e8] text-ink/70 hover:bg-sage-pale/70 hover:text-forest'
                }`}
              >
                All ({courses.length})
              </button>

              {packs.map((opt) => {
                const count = courses.filter((c) => c.packCategory === opt.slug).length;
                return (
                  <button
                    key={opt.slug}
                    type="button"
                    onClick={() => setPackFilter(opt.slug)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      packFilter === opt.slug
                        ? 'bg-forest text-white shadow-2xs'
                        : 'bg-[#f4f1e8] text-ink/70 hover:bg-sage-pale/70 hover:text-forest'
                    }`}
                  >
                    {opt.shortLabel} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, schedule, duration..."
                className="w-full rounded-xl border border-sage/25 bg-white py-2 pl-8 pr-8 text-xs text-ink outline-none transition focus:border-forest"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Courses Data Table Card matching Yoga Blogs */}
        <div className="overflow-hidden rounded-2xl border border-sage/20 bg-white shadow-[0_8px_28px_rgba(35,59,48,0.05)]">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={24} className="animate-spin text-forest" />
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="p-12 text-center">
              <GraduationCap size={30} className="mx-auto text-sage" />
              <h3 className="mt-3 font-display text-base font-bold text-ink">
                No online courses found
              </h3>
              <p className="mt-1 text-xs text-ink/55">
                Adjust your pack filter or create a new course.
              </p>
              <Link
                href="/dashboard/courses/create"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white"
              >
                <Plus size={14} />
                <span>Add Online Course</span>
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Professional Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-sage/20 bg-[#f7f5ee] text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/60">
                      <th className="px-4 py-3.5">Course</th>
                      <th className="px-4 py-3.5">Pack &amp; Level</th>
                      <th className="px-4 py-3.5">Duration &amp; Schedule</th>
                      <th className="px-4 py-3.5">Price &amp; Discount</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sage/15">
                    {filteredCourses.map((course) => {
                      const packMeta = getPackMeta(course.packCategory, packs);
                      const hasDiscount =
                        course.originalPrice > course.price && course.discountPercent > 0;

                      return (
                        <tr
                          key={course.id}
                          className="group transition hover:bg-[#faf8f2]"
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                                alt={course.title}
                                className="h-12 w-16 shrink-0 rounded-lg border border-sage/20 object-cover"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <Link
                                    href={`/dashboard/courses/edit/${course.slug}`}
                                    className="font-display text-sm font-bold text-ink transition hover:text-forest"
                                  >
                                    {course.title}
                                  </Link>
                                  {course.isTrending && (
                                    <span className="inline-flex items-center gap-0.5 rounded bg-coral px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                      <Flame size={9} />
                                      Trending
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 line-clamp-1 max-w-md text-[11px] text-ink/55">
                                  {course.summary || course.subtitle}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <span className="inline-block rounded-md border border-sage/25 bg-sage-pale/60 px-2 py-0.5 text-[10.5px] font-bold text-forest">
                              {packMeta.shortLabel}
                            </span>
                            <p className="mt-1 text-[11px] font-medium text-ink/60">
                              {course.level}
                            </p>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <p className="font-semibold text-ink">{course.durationLabel}</p>
                            <p className="mt-0.5 text-[11px] text-ink/55">
                              {course.scheduleLabel}
                            </p>
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-display text-sm font-extrabold text-forest">
                                {formatCoursePrice(course.price, course.currency)}
                              </span>
                              {hasDiscount && (
                                <span className="text-[11px] text-ink/45 line-through">
                                  {formatCoursePrice(course.originalPrice, course.currency)}
                                </span>
                              )}
                            </div>
                            {hasDiscount && (
                              <span className="mt-0.5 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                {course.discountPercent}% OFF
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold capitalize ${
                                course.status === 'published'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                  : 'border-slate-200 bg-slate-100 text-slate-700'
                              }`}
                            >
                              {course.status}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-right align-middle">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                href={`/online-courses/${course.slug}`}
                                target="_blank"
                                title="Preview live course"
                                className="rounded-lg border border-sage/25 bg-white p-1.5 text-ink/70 transition hover:border-forest hover:text-forest"
                              >
                                <ExternalLink size={13} />
                              </Link>
                              <Link
                                href={`/dashboard/courses/edit/${course.slug}`}
                                title="Edit course"
                                className="inline-flex items-center gap-1 rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition hover:border-forest hover:text-forest"
                              >
                                <Edit3 size={12} />
                                <span>Edit</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => void handleDelete(course)}
                                title="Delete course"
                                className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 transition hover:bg-rose-50"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Compact List Rows (< md) */}
              <div className="divide-y divide-sage/15 md:hidden">
                {filteredCourses.map((course) => {
                  const packMeta = getPackMeta(course.packCategory);
                  return (
                    <div key={`m-${course.id}`} className="flex items-start gap-3 p-3.5">
                      <img
                        src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                        alt={course.title}
                        className="h-16 w-16 shrink-0 rounded-lg border border-sage/20 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-sage-pale px-1.5 py-0.5 text-[9.5px] font-bold text-forest">
                            {packMeta.shortLabel}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold capitalize ${
                              course.status === 'published'
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {course.status}
                          </span>
                        </div>
                        <h3 className="mt-1 truncate font-display text-sm font-bold text-ink">
                          {course.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-extrabold text-forest">
                          {formatCoursePrice(course.price, course.currency)}{' '}
                          {course.originalPrice > course.price && (
                            <span className="font-normal text-ink/45 line-through">
                              {formatCoursePrice(course.originalPrice, course.currency)}
                            </span>
                          )}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <Link
                            href={`/dashboard/courses/edit/${course.slug}`}
                            className="rounded border border-sage/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest"
                          >
                            Edit
                          </Link>
                          <Link
                            href={`/online-courses/${course.slug}`}
                            target="_blank"
                            className="rounded border border-sage/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink/75"
                          >
                            Preview
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleDelete(course)}
                            className="rounded border border-rose-200 bg-white px-2 py-1 text-[11px] font-semibold text-rose-600"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </AdminStudioShell>
  );
}
