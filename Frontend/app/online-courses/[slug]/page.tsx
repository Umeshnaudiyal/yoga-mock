import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock3,
  Flame,
  Laptop,
  UserCheck,
} from 'lucide-react';
import { SiteHeader } from '../../../components/site-header';
import { SiteFooter } from '../../../components/site-footer';
import { CourseEnrollCard } from '../../../components/online-course-detail-client';
import { BACKEND_API_URL } from '../../../lib/constants';
import { resolveMediaUrl } from '../../../lib/backend-api';
import {
  FALLBACK_ONLINE_COURSES,
  formatCoursePrice,
  getPackMeta,
  type OnlineCourse,
} from '../../../lib/online-courses-data';

export const dynamic = 'force-dynamic';

async function fetchCourseDetail(slug: string): Promise<{
  course: OnlineCourse | null;
  related: OnlineCourse[];
}> {
  try {
    const base = BACKEND_API_URL.replace(/\/+$/, '');
    const [detailRes, listRes] = await Promise.all([
      fetch(`${base}/courses/${encodeURIComponent(slug)}`, { cache: 'no-store' }),
      fetch(`${base}/courses`, { cache: 'no-store' }),
    ]);

    let course: OnlineCourse | null = null;
    if (detailRes.ok) {
      const detailJson = (await detailRes.json()) as { data?: { course?: OnlineCourse } };
      course = detailJson?.data?.course || null;
    }

    let allCourses = FALLBACK_ONLINE_COURSES;
    if (listRes.ok) {
      const listJson = (await listRes.json()) as { data?: { courses?: OnlineCourse[] } };
      if (listJson?.data?.courses?.length) {
        allCourses = listJson.data.courses;
      }
    }

    if (!course) {
      course = FALLBACK_ONLINE_COURSES.find((c) => c.slug === slug) || null;
    }

    const related = allCourses.filter((c) => c.slug !== slug).slice(0, 3);
    return { course, related };
  } catch {
    const course = FALLBACK_ONLINE_COURSES.find((c) => c.slug === slug) || null;
    const related = FALLBACK_ONLINE_COURSES.filter((c) => c.slug !== slug).slice(0, 3);
    return { course, related };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { course } = await fetchCourseDetail(slug);
  if (!course) {
    return {
      title: 'Online Course Not Found | Vedant Yogkulam',
    };
  }

  const title = course.seoTitle || `${course.title} | Vedant Yogkulam`;
  const description = course.seoDescription || course.summary || course.subtitle;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: [resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')],
    },
    alternates: {
      canonical: `/online-courses/${course.slug}`,
    },
  };
}

export default async function OnlineCourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { course, related } = await fetchCourseDetail(slug);
  if (!course) notFound();

  const packMeta = getPackMeta(course.packCategory);
  const hasDiscount = course.originalPrice > course.price && course.discountPercent > 0;
  const imageUrl = resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.summary || course.subtitle,
    provider: {
      '@type': 'Organization',
      name: 'Vedant Yogkulam',
    },
    offers: {
      '@type': 'Offer',
      price: course.price,
      priceCurrency: course.currency,
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <main className="min-h-screen bg-cream text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader solid />

      <div className="mx-auto w-full max-w-[1920px] px-3 pb-16 pt-22 sm:px-8 sm:pb-20 sm:pt-28 lg:w-[92%] lg:px-0 2xl:w-[88%]">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-ink/60">
          <Link
            href="/online-courses"
            className="inline-flex items-center gap-1.5 font-semibold text-forest transition hover:text-coral"
          >
            <ArrowLeft size={13} />
            <span>Online Courses</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-sage">{packMeta.badge}</span>
          <span>/</span>
          <span className="truncate font-medium text-ink">{course.title}</span>
        </nav>

        {/* Main 12-Column Responsive Course Layout */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left 7 Columns: Course Hero, Highlights, Description & Syllabus */}
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-forest px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sand">
                {packMeta.badge}
              </span>
              {course.isTrending && (
                <span className="inline-flex items-center gap-1 rounded-md bg-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                  <Flame size={10} />
                  Trending Now
                </span>
              )}
              <span className="rounded-md border border-sage/25 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest">
                {course.level}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[46px]">
              {course.title}
            </h1>

            {course.subtitle && (
              <p className="mt-3 text-base leading-relaxed text-ink/75 sm:text-lg">
                {course.subtitle}
              </p>
            )}

            {/* Quick Course Meta Strip */}
            <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-sage/20 bg-white p-4 shadow-2xs sm:grid-cols-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage-pale text-forest">
                  <Clock3 size={16} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                    Duration
                  </p>
                  <p className="text-xs font-bold text-ink">{course.durationLabel}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage-pale text-forest">
                  <Calendar size={16} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                    Schedule
                  </p>
                  <p className="text-xs font-bold text-ink">{course.scheduleLabel}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage-pale text-forest">
                  <Laptop size={16} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                    Format
                  </p>
                  <p className="text-xs font-bold text-ink">{course.format}</p>
                </div>
              </div>
            </div>

            {/* Mobile Highlighted Pricing Banner right above Image on small screens */}
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-forest/20 bg-[#182b22] px-4 py-3.5 text-white lg:hidden">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sand">
                  {packMeta.label}
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold">
                    {formatCoursePrice(course.price, course.currency)}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs text-white/50 line-through">
                      {formatCoursePrice(course.originalPrice, course.currency)}
                    </span>
                  )}
                </div>
              </div>
              <a
                href="#enroll-box"
                className="shrink-0 rounded-lg bg-coral px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white"
              >
                Enroll Now ↓
              </a>
            </div>

            {/* Featured Program Image */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-sage/20 bg-[#ebe5d5] shadow-[0_18px_45px_rgba(24,43,34,0.12)]">
              <img
                src={imageUrl}
                alt={course.title}
                className="max-h-[460px] w-full object-cover object-center"
              />
            </div>

            {/* About the Program */}
            <section className="mt-8 rounded-2xl border border-sage/20 bg-white p-5 sm:p-7">
              <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
                Program Overview
              </h2>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-ink/78">
                {course.description || course.summary}
              </p>

              {course.highlights.length > 0 && (
                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-sage/15 pt-5 sm:grid-cols-2">
                  {course.highlights.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 rounded-lg bg-[#f9f8f3] p-3 text-xs font-medium text-ink/85"
                    >
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-700" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Step-by-Step Curriculum */}
            {course.curriculum.length > 0 && (
              <section className="mt-6 rounded-2xl border border-sage/20 bg-white p-5 sm:p-7">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
                  Curriculum &amp; Progression
                </h2>
                <div className="mt-4 space-y-3">
                  {course.curriculum.map((mod, idx) => (
                    <div
                      key={`${mod.step}-${idx}`}
                      className="rounded-xl border border-sage/15 bg-[#faf8f3] p-4"
                    >
                      <span className="inline-block rounded bg-forest px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sand">
                        {mod.step || `Module ${idx + 1}`}
                      </span>
                      <h3 className="mt-2 font-display text-base font-bold text-ink">
                        {mod.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink/70">{mod.details}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Teacher Credibility Box */}
            <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-sage/20 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-forest text-sand">
                <UserCheck size={24} />
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
                  <Award size={12} className="text-coral" />
                  Lead Teacher · Rishikesh Lineage
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-ink">
                  Guided by {course.instructorName}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink/70 sm:text-sm">
                  Traditional Himalayan Hatha, therapeutic prop alignment, and classical
                  pranayama taught live with personal attention to posture &amp; safety.
                </p>
              </div>
            </section>
          </div>

          {/* Right 5 Columns: Sticky Highlighted Price & Enrollment Box */}
          <aside id="enroll-box" className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
            <CourseEnrollCard course={course} />
          </aside>
        </div>

        {/* Explore Other Online Packs */}
        {related.length > 0 && (
          <section className="mt-14 border-t border-sage/20 pt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-ink">
                More Online Packs &amp; Workshops
              </h2>
              <Link
                href="/online-courses"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-forest hover:text-coral"
              >
                <span>All Courses</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {related.map((item) => {
                const relPack = getPackMeta(item.packCategory);
                return (
                  <Link
                    key={item.slug}
                    href={`/online-courses/${item.slug}`}
                    className="group flex flex-col justify-between rounded-xl border border-sage/20 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-md"
                  >
                    <div>
                      <span className="rounded bg-sage-pale px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-forest">
                        {relPack.shortLabel}
                      </span>
                      <h3 className="mt-2.5 font-display text-lg font-bold text-ink group-hover:text-forest">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-ink/65">{item.summary}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-sage/15 pt-3">
                      <span className="font-display text-lg font-extrabold text-forest">
                        {formatCoursePrice(item.price, item.currency)}
                      </span>
                      <span className="text-xs font-bold text-forest group-hover:text-coral">
                        View →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <SiteFooter />
    </main>
  );
}

