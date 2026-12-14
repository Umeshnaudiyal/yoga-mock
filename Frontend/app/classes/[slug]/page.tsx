import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock3,
  Globe2,
  MapPin,
  ShieldCheck,
  UserCheck,
  Video,
} from 'lucide-react';
import { ActionLink } from '../../../components/action-link';
import { SiteFooter } from '../../../components/site-footer';
import { SiteHeader } from '../../../components/site-header';
import { resolveMediaUrl } from '../../../lib/backend-api';
import { FALLBACK_STUDIO_CLASSES, type StudioClass } from '../../../lib/classes-data';
import { BACKEND_API_URL } from '../../../lib/constants';

async function fetchClassDetail(slug: string): Promise<StudioClass | null> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/classes/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: { yogaClass?: StudioClass } };
      if (json?.data?.yogaClass) return json.data.yogaClass;
    }
  } catch {
    // fallback below
  }
  return FALLBACK_STUDIO_CLASSES.find((c) => c.slug === slug) || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const yogaClass = await fetchClassDetail(slug);
  if (!yogaClass) {
    return { title: 'Class Not Found | VedantYogkulam' };
  }
  return {
    title: yogaClass.seoTitle || `${yogaClass.name} | VedantYogkulam Live Classes`,
    description: yogaClass.seoDescription || yogaClass.summary,
    keywords: yogaClass.seoKeywords || undefined,
  };
}

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const yogaClass = await fetchClassDetail(slug);
  if (!yogaClass) notFound();

  return (
    <main className="min-h-screen overflow-x-clip bg-cream text-ink">
      <SiteHeader solid />

      <section className="px-3 pb-10 pt-18 sm:px-8 sm:pt-22 lg:px-0 lg:pt-24">
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <Link
            href="/classes"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-forest transition hover:text-coral"
          >
            <ArrowLeft size={14} />
            <span>Back to All Classes</span>
          </Link>

          <div className="mt-3 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-sage/20 bg-white shadow-sm">
                <img
                  src={resolveMediaUrl(yogaClass.image, '/images/hero-ritesh.webp')}
                  alt={yogaClass.name}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-sage-pale px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-forest">
                    {yogaClass.category}
                  </span>
                  <span
                    className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${
                      yogaClass.mode === 'offline'
                        ? 'border-coral/35 bg-coral/10 text-coral'
                        : 'border-forest/25 bg-white text-forest'
                    }`}
                  >
                    {yogaClass.mode === 'offline' ? 'Offline Studio' : 'Online Live'}
                  </span>
                  <span className="rounded-full border border-sage/25 bg-white px-3 py-1 text-[11px] font-bold text-ink/75">
                    {yogaClass.level}
                  </span>
                </div>

                <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl lg:text-5xl">
                  {yogaClass.name}
                </h1>
                {yogaClass.summary && (
                  <p className="mt-2 text-base font-medium text-ink/65 sm:text-lg">{yogaClass.summary}</p>
                )}
              </div>

              {yogaClass.description && (
                <div
                  className="prose prose-sm max-w-none rounded-2xl border border-sage/15 bg-white p-4 text-ink/80 sm:prose-base sm:p-5"
                  dangerouslySetInnerHTML={{ __html: yogaClass.description }}
                />
              )}

              {yogaClass.benefits && yogaClass.benefits.length > 0 && (
                <div className="rounded-2xl border border-sage/15 bg-white p-5 sm:p-6">
                  <h2 className="font-display text-xl font-bold text-ink">Key Practice Benefits</h2>
                  <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {yogaClass.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-ink/75">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {yogaClass.faqs && yogaClass.faqs.length > 0 && (
                <div className="rounded-2xl border border-sage/15 bg-white p-5 sm:p-6">
                  <h2 className="font-display text-xl font-bold text-ink">Frequently Asked Questions</h2>
                  <div className="mt-4 divide-y divide-sage/15">
                    {yogaClass.faqs.map((faq, idx) => (
                      <div key={idx} className="py-3 first:pt-0 last:pb-0">
                        <h3 className="text-sm font-bold text-ink">{faq.question}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-ink/65">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sticky Info Card */}
            <aside className="lg:sticky lg:top-20 lg:self-start">
              <div className="space-y-3.5 rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_14px_34px_rgba(24,43,34,0.08)]">
                <h2 className="font-display text-xl font-bold text-ink">Session Overview</h2>

                <div className="space-y-3 border-t border-sage/15 pt-4 text-sm text-ink/75">
                  <div className="flex items-center gap-2.5">
                    {yogaClass.mode === 'offline' ? (
                      <MapPin size={16} className="shrink-0 text-coral" />
                    ) : (
                      <Video size={16} className="shrink-0 text-forest" />
                    )}
                    <span>
                      <strong>Format:</strong>{' '}
                      {yogaClass.mode === 'offline'
                        ? `Offline In-Studio${yogaClass.location ? ` · ${yogaClass.location}` : ''}`
                        : 'Live Online Class'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock3 size={16} className="shrink-0 text-coral" />
                    <span>
                      <strong>Duration:</strong> {yogaClass.durationMinutes} minutes
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Calendar size={16} className="shrink-0 text-sage" />
                    <span>
                      <strong>Schedule:</strong> {yogaClass.scheduleLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <UserCheck size={16} className="shrink-0 text-forest" />
                    <span>
                      <strong>Instructor:</strong> {yogaClass.instructorName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Globe2 size={16} className="shrink-0 text-sage" />
                    <span>
                      <strong>Language:</strong> {yogaClass.language}
                    </span>
                  </div>
                  {yogaClass.replayIncluded && (
                    <div className="flex items-center gap-2.5 text-emerald-700">
                      <ShieldCheck size={16} className="shrink-0" />
                      <span className="font-semibold">7-Day Replay Library Included</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 border-t border-sage/15 pt-4">
                  <ActionLink modal className="w-full justify-center">
                    Book Your Free Trial
                  </ActionLink>
                  {yogaClass.relatedCourse && (
                    <Link
                      href={`/online-courses/${yogaClass.relatedCourse.slug}`}
                      className="flex w-full items-center justify-center rounded-full border border-forest/30 bg-sage-pale/60 px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-forest transition hover:bg-forest hover:text-white"
                    >
                      View Linked Course · {yogaClass.relatedCourse.title}
                    </Link>
                  )}
                  <Link
                    href={`/contact?class=${yogaClass.slug}`}
                    className="flex w-full items-center justify-center rounded-full border border-sage/30 px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-forest transition hover:border-forest hover:bg-sage-pale/50"
                  >
                    Ask About Schedule
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

