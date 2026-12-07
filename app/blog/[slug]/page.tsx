import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Flame,
  Layers,
  Sparkles,
  Sun,
} from 'lucide-react';
import { ActionLink } from '../../../components/action-link';
import { BlogArticleCard } from '../../../components/blog-article-card';
import {
  BlogFaqAccordion,
  CopyArticleLinkButton,
  MobilePracticeQuickBar,
  ReadingProgressBar,
} from '../../../components/blog-detail-helpers';
import { Reveal } from '../../../components/reveal';
import { SiteFooter } from '../../../components/site-footer';
import { SiteHeader } from '../../../components/site-header';
import {
  apiRequest,
  resolveMediaUrl,
  type YogaBlogPost,
} from '../../../lib/backend-api';

export const dynamic = 'force-dynamic';

interface BlogDetailPayload {
  blog: YogaBlogPost;
  relatedBlogs: YogaBlogPost[];
}

async function fetchBlogDetail(slug: string, trackView = false): Promise<BlogDetailPayload | null> {
  try {
    const res = await apiRequest<BlogDetailPayload>(
      `/blogs/${encodeURIComponent(slug)}${trackView ? '?trackView=1' : ''}`
    );
    return res.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchBlogDetail(slug, false);
  if (!data?.blog) {
    return {
      title: 'Article Not Found | TejYog Journal',
    };
  }

  const { blog } = data;
  const metaTitle = blog.metadata?.metaTitle || `${blog.title} | TejYog`;
  const metaDesc = blog.metadata?.metaDescription || blog.excerpt;
  const keywords = blog.metadata?.metaKeywords
    ? blog.metadata.metaKeywords.split(',').map((k) => k.trim())
    : blog.tags;
  const imageUrl = resolveMediaUrl(blog.featuredMedia);

  return {
    title: metaTitle,
    description: metaDesc,
    keywords,
    robots:
      blog.metadata?.allowIndexing === false
        ? { index: false, follow: false }
        : { index: true, follow: true },
    alternates: {
      canonical: blog.metadata?.canonicalUrl || `/blog/${blog.slug}`,
    },
    openGraph: {
      title: metaTitle,
      description: metaDesc,
      type: 'article',
      publishedTime: blog.publishedAt || blog.createdAt,
      modifiedTime: blog.updatedAt,
      authors: [blog.author?.name || 'Acharya Ritesh'],
      images: [{ url: imageUrl, alt: blog.featuredMedia?.alt || blog.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDesc,
      images: [imageUrl],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchBlogDetail(slug, true);
  if (!data?.blog) {
    notFound();
  }

  const { blog, relatedBlogs } = data;
  const heroImg = resolveMediaUrl(blog.featuredMedia);
  const formattedDate = new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.excerpt,
    image: heroImg,
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt,
    author: {
      '@type': 'Person',
      name: blog.author?.name || 'Acharya Ritesh',
    },
    publisher: {
      '@type': 'Organization',
      name: 'TejYog — Tejendra Yoga',
    },
    keywords: blog.tags.join(', '),
  };

  const faqSchema =
    blog.faqs && blog.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: blog.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <main className="min-h-screen overflow-x-clip bg-cream text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <ReadingProgressBar />
      <SiteHeader solid />

      <div className="mx-auto w-full max-w-[1920px] px-0 pb-8 pt-[64px] sm:px-6 sm:pb-12 sm:pt-[76px] lg:w-[92%] lg:px-0 lg:pt-[78px] 2xl:w-[88%]">
        {/* Single Unified Editorial Sheet — Crisp & Minimal Radius on Mobile */}
        <div className="overflow-clip border-y border-sage/20 bg-white sm:rounded-2xl sm:border-x sm:shadow-[0_18px_50px_rgba(35,59,48,0.08)] lg:rounded-3xl">
          {/* Mobile-First Header: Back + Title -> Featured Image -> Compact Meta & Topics Strip */}
          <header className="border-b border-sage/15 lg:hidden">
            <div className="animate-fade-up bg-[linear-gradient(155deg,#fcfbf8_0%,#f5f2e9_100%)] px-4 pb-3.5 pt-3">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-forest/80 transition hover:text-forest"
                >
                  <ArrowLeft size={13} />
                  <span>Journal</span>
                </Link>

                <div className="flex items-center gap-2.5 text-[11px] text-ink/60">
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={11} className="text-sage" />
                    {blog.yogaDetails.readingTimeMinutes} min read
                  </span>
                  <CopyArticleLinkButton title={blog.title} compact />
                </div>
              </div>

              <h1 className="mt-2.5 font-display text-[22px] font-bold leading-[1.18] tracking-[-0.025em] text-ink sm:text-[26px]">
                {blog.title}
              </h1>
            </div>

            {/* Clean Uncluttered Photo Right After Title */}
            <figure className="relative aspect-[16/10] max-h-[235px] w-full overflow-hidden bg-sage-pale/40 sm:max-h-[300px]">
              <img
                src={heroImg}
                alt={blog.featuredMedia?.alt || blog.title}
                className="h-full w-full object-cover object-center"
              />
            </figure>

            {/* Clean Post-Image Topic, Meta & Quick Specs Strip */}
            <div className="bg-[#fbf9f4] px-4 py-3">
              {blog.categories.length > 0 && (
                <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-sage">
                  {blog.categories.join(' · ')}
                </p>
              )}

              {blog.yogaDetails.sanskritTerm && (
                <p className="mt-1 font-serif text-[13.5px] italic text-coral">
                  {blog.yogaDetails.sanskritTerm}
                </p>
              )}

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-ink/65">
                <span className="font-semibold text-forest">
                  By {blog.author?.name || 'Acharya Ritesh'}
                </span>
                <span>·</span>
                <span>{formattedDate}</span>
                <span>·</span>
                <span>{blog.views} views</span>
              </div>

              <MobilePracticeQuickBar yogaDetails={blog.yogaDetails} insideMeta />
            </div>
          </header>

          {/* Desktop Split Magazine Hero Row */}
          <header className="hidden border-b border-sage/15 lg:grid lg:grid-cols-12">
            {/* Left Editorial Header Panel */}
            <div className="animate-fade-up flex flex-col justify-between bg-[linear-gradient(155deg,#fcfbf8_0%,#f3efe4_100%)] p-10 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href="/blog"
                    className="inline-flex items-center gap-1.5 rounded-full border border-sage/25 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-forest shadow-2xs transition hover:border-forest"
                  >
                    <ArrowLeft size={13} />
                    Yoga Journal
                  </Link>

                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sage">
                    {blog.categories.join(' · ')}
                  </p>
                </div>

                <h1 className="mt-5 font-display text-[38px] font-bold leading-[1.12] tracking-[-0.03em] text-ink">
                  {blog.title}
                </h1>

                {blog.yogaDetails.sanskritTerm && (
                  <p className="mt-2 font-serif text-lg italic text-coral">
                    {blog.yogaDetails.sanskritTerm}
                  </p>
                )}

                {blog.excerpt && (
                  <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
                    {blog.excerpt}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sage/15 pt-4 text-xs text-ink/65">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  <span className="font-semibold text-forest">
                    By {blog.author?.name || 'Acharya Ritesh'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={13} className="text-sage" />
                    {formattedDate}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 size={13} className="text-sage" />
                    {blog.yogaDetails.readingTimeMinutes} min read
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye size={13} className="text-sage" />
                    {blog.views} views
                  </span>
                </div>

                <CopyArticleLinkButton title={blog.title} />
              </div>
            </div>

            {/* Right Full-Bleed Featured Photography */}
            <figure className="relative overflow-hidden bg-sage-pale/40 lg:col-span-6 lg:min-h-[420px]">
              <img
                src={heroImg}
                alt={blog.featuredMedia?.alt || blog.title}
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-transparent"
              />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-white/25 bg-black/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    {blog.yogaDetails.yogaStyle}
                  </span>
                  <span className="rounded-full border border-white/25 bg-black/45 px-3 py-1 text-[11px] font-semibold text-sand backdrop-blur-md">
                    {blog.yogaDetails.practiceLevel} · {blog.yogaDetails.durationMinutes} min
                  </span>
                </div>
                {blog.featuredMedia?.caption && (
                  <figcaption className="max-w-xs truncate rounded-full bg-black/45 px-3 py-1 text-[11px] italic text-white/90 backdrop-blur-md">
                    {blog.featuredMedia.caption}
                  </figcaption>
                )}
              </div>
            </figure>
          </header>

          {/* Unified Two-Column Reading + Practice Guidance Body */}
          <div className="grid lg:grid-cols-12">
            {/* Primary Reading Column — Directly Accessible on Mobile */}
            <article className="space-y-6 px-4 py-5 sm:space-y-7 sm:p-8 lg:col-span-8 lg:p-10">
              {blog.excerpt && (
                <p className="border-b border-sage/12 pb-4 text-[15px] font-medium leading-relaxed text-ink/80 lg:hidden">
                  {blog.excerpt}
                </p>
              )}

              <Reveal>
                <div
                  className="blog-prose"
                  dangerouslySetInnerHTML={{ __html: blog.content }}
                />
              </Reveal>

              {blog.tags.length > 0 && (
                <Reveal delay={60}>
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-sage/15 pt-5 sm:gap-2 sm:pt-6">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50 sm:text-[11px]">
                      Practice Tags:
                    </span>
                    {blog.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-sage/20 bg-sage-pale/45 px-2.5 py-0.5 text-[11.5px] font-medium text-forest sm:rounded-full sm:px-3 sm:py-1 sm:text-xs"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </Reveal>
              )}

              <Reveal delay={90}>
                <BlogFaqAccordion faqs={blog.faqs} embedded />
              </Reveal>

              {/* Mobile Trial Invitation inside Single Sheet */}
              <div className="border-t border-sage/15 pt-5 lg:hidden">
                <div className="rounded-xl bg-forest p-4 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sand">
                    Practice Live With Us
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold tracking-[-0.02em]">
                    Want personal cues on this practice?
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-white/75">
                    Book a complimentary 1-on-1 or small-group live Rishikesh session tailored to your body.
                  </p>
                  <div className="mt-3.5">
                    <ActionLink modal light size="sm">
                      Book Free Trial
                    </ActionLink>
                  </div>
                </div>
              </div>
            </article>

            {/* Desktop Sticky Practice Guidance Pane (Hidden on Mobile so Main Content Flows Uninterrupted) */}
            <aside className="hidden border-l border-sage/15 bg-[#fbf9f4] p-7 lg:col-span-4 lg:block">
              <div className="space-y-6 lg:sticky lg:top-20">
                <section>
                  <div className="flex items-center justify-between gap-2 border-b border-sage/15 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-coral" />
                      <h2 className="font-display text-base font-bold text-ink">
                        Practice Snapshot
                      </h2>
                    </div>
                    <span className="rounded-full bg-sage-pale px-2.5 py-0.5 text-[10.5px] font-bold text-forest">
                      {blog.yogaDetails.yogaStyle}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-white p-2.5 ring-1 ring-sage/15">
                      <p className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-sage">
                        <Layers size={11} />
                        Level
                      </p>
                      <p className="mt-1 text-xs font-bold text-forest">
                        {blog.yogaDetails.practiceLevel}
                      </p>
                    </div>

                    <div className="rounded-xl bg-white p-2.5 ring-1 ring-sage/15">
                      <p className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-sage">
                        <Flame size={11} />
                        Duration
                      </p>
                      <p className="mt-1 text-xs font-bold text-forest">
                        {blog.yogaDetails.durationMinutes} min
                      </p>
                    </div>

                    <div className="rounded-xl bg-white p-2.5 ring-1 ring-sage/15">
                      <p className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-sage">
                        <Sun size={11} />
                        Timing
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] font-bold leading-tight text-forest">
                        {blog.yogaDetails.bestTimeToPractice}
                      </p>
                    </div>
                  </div>

                  {blog.yogaDetails.targetFocus.length > 0 && (
                    <div className="mt-4 border-t border-sage/15 pt-3.5">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50">
                        Target Focus
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {blog.yogaDetails.targetFocus.map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-sage/20 bg-white px-2.5 py-0.5 text-[11px] font-medium text-forest"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {blog.yogaDetails.propsRequired.length > 0 && (
                    <div className="mt-3.5 border-t border-sage/15 pt-3.5">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50">
                        Suggested Props
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {blog.yogaDetails.propsRequired.map((prop) => (
                          <span
                            key={prop}
                            className="rounded-full border border-coral/25 bg-coral/10 px-2.5 py-0.5 text-[11px] font-medium text-[#98492e]"
                          >
                            {prop}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {blog.yogaDetails.benefits.length > 0 && (
                    <div className="mt-3.5 border-t border-sage/15 pt-3.5">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50">
                        Key Benefits
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {blog.yogaDetails.benefits.map((benefit, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs leading-5 text-ink/75">
                            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-700" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {blog.yogaDetails.precautions && (
                    <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-300/70 bg-amber-50/80 p-3 text-[11.5px] leading-5 text-amber-950">
                      <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-700" />
                      <p>
                        <strong>Safe Guidance:</strong> {blog.yogaDetails.precautions}
                      </p>
                    </div>
                  )}
                </section>

                {/* Live Trial Invitation integrated inside the pane */}
                <div className="border-t border-sage/15 pt-5">
                  <div className="rounded-2xl bg-forest p-5 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sand">
                      Practice Live With Us
                    </p>
                    <h2 className="mt-1 font-display text-lg font-bold tracking-[-0.02em]">
                      Want personal cues on this practice?
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-white/75">
                      Book a complimentary 1-on-1 or small-group live Rishikesh session tailored to your body.
                    </p>
                    <div className="mt-4">
                      <ActionLink modal light size="sm">
                        Book Free Trial
                      </ActionLink>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Related Yoga Articles */}
      {relatedBlogs.length > 0 && (
        <section className="border-t border-sage/15 bg-sage-pale/55 px-4 py-10 sm:px-8 sm:py-12 lg:px-0">
          <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
            <Reveal>
              <h2 className="font-display text-xl font-bold tracking-[-0.03em] text-ink sm:text-2xl">
                Continue Reading in TejYog Journal
              </h2>
            </Reveal>
            <div className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {relatedBlogs.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 70}>
                  <BlogArticleCard blog={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <SiteFooter />
    </main>
  );
}

