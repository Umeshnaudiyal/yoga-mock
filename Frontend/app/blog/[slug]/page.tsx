import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, Clock3, Eye } from 'lucide-react';
import {
  BlogFaqAccordion,
  CopyArticleLinkButton,
  ReadingProgressBar,
} from '../../../components/blog-detail-helpers';
import {
  BlogStickyQueryForm,
  RecommendedBlogsCarousel,
} from '../../../components/blog-sidebar-widgets';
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
      title: 'Article Not Found | VedantYogkulam Journal',
    };
  }

  const { blog } = data;
  const metaTitle = blog.metadata?.metaTitle || `${blog.title} | VedantYogkulam`;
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
      authors: [blog.author?.name || 'Acharya Tejendra'],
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
  const summaryText = blog.metadata?.metaDescription?.trim() || blog.excerpt;
  const formattedDate = new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: summaryText,
    image: heroImg,
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt,
    author: {
      '@type': 'Person',
      name: blog.author?.name || 'Acharya Tejendra',
    },
    publisher: {
      '@type': 'Organization',
      name: 'VedantYogkulam',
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

      <div className="mx-auto w-full max-w-[1920px] px-0 pb-2 pt-[54px] sm:px-5 sm:pb-8 sm:pt-[70px] lg:w-[95%] lg:px-0 lg:pt-[72px] 2xl:w-[93%]">
        {/* Single Unified Pure-White Two-Column Editorial Container (Minimal Corner Curve) */}
        <div className="w-full max-w-full overflow-hidden border-y border-sage/20 bg-white sm:overflow-clip sm:rounded-lg sm:border-x sm:shadow-[0_14px_38px_rgba(35,59,48,0.06)]">
          <div className="grid w-full grid-cols-1 lg:grid-cols-12">
            {/* LEFT READING COLUMN: Mobile Tight Full-Width Flow -> Desktop Preserved */}
            <article className="min-w-0 flex flex-col justify-between px-3 pb-4 pt-0 sm:px-7 sm:py-6 lg:col-span-8 lg:min-h-[940px] lg:px-8 lg:py-7">
              <div className="min-w-0 space-y-0 sm:space-y-5">
                {/* Mobile Top Tinted Header / Clean Desktop Micro Bar */}
                <div className="-mx-3 bg-[linear-gradient(155deg,#fcfbf8_0%,#f5f2e9_100%)] px-3 pb-2.5 pt-2.5 sm:mx-0 sm:mt-0 sm:bg-none sm:p-0">
                  <div className="animate-fade-up flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href="/blog"
                      className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-forest/85 transition hover:text-forest sm:rounded-md sm:border sm:border-sage/25 sm:bg-[#faf8f2] sm:px-2.5 sm:py-1"
                    >
                      <ArrowLeft size={13} />
                      <span>Journal</span>
                    </Link>

                    <div className="flex shrink-0 items-center gap-2 text-[11px] text-ink/60 sm:gap-3 sm:text-[11.5px]">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Clock3 size={12} className="text-sage" />
                        {blog.yogaDetails.readingTimeMinutes} min read
                      </span>
                      <CopyArticleLinkButton title={blog.title} compact />
                    </div>
                  </div>

                  <h1 className="animate-fade-up mt-2 break-words font-display text-[20px] font-bold leading-[1.2] tracking-[-0.025em] text-ink sm:mt-3.5 sm:text-3xl lg:text-[35px]">
                    {blog.title}
                  </h1>
                </div>

                {/* Image Immediately Below Title (Flush Zero-Gap Mobile, Flush-Aligned Desktop) */}
                <figure className="-mx-3 overflow-hidden border-y border-sage/15 bg-sage-pale/40 sm:mx-0 sm:rounded-md sm:border">
                  <img
                    src={heroImg}
                    alt={blog.featuredMedia?.alt || blog.title}
                    className="h-[195px] w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.015] sm:h-[360px] lg:h-[520px]"
                  />
                  {blog.featuredMedia?.caption && (
                    <figcaption className="hidden border-t border-sage/10 bg-[#faf8f2] px-3.5 py-1.5 text-[11px] italic text-ink/60 sm:block">
                      {blog.featuredMedia.caption}
                    </figcaption>
                  )}
                </figure>

                {/* Post-Image Categories, Author Meta & Truncated Lead */}
                <div className="-mx-3 space-y-1 border-b border-sage/15 bg-[#fbf9f4] px-3 py-2.5 sm:mx-0 sm:space-y-2 sm:bg-transparent sm:px-0 sm:pb-4 sm:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5">
                    {blog.categories.length > 0 && (
                      <p className="break-words text-[10px] font-bold uppercase leading-snug tracking-[0.11em] text-sage sm:text-[10.5px] sm:tracking-[0.13em]">
                        {blog.categories.join(' · ')}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink/65 sm:gap-x-3 sm:text-[11.5px]">
                      <span className="font-semibold text-forest">
                        By {blog.author?.name || 'Acharya Tejendra'}
                      </span>
                      <span className="sm:hidden">·</span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={12} className="hidden text-sage sm:inline" />
                        {formattedDate}
                      </span>
                      <span className="sm:hidden">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Eye size={12} className="hidden text-sage sm:inline" />
                        {blog.views} views
                      </span>
                    </div>
                  </div>

                  {summaryText && (
                    <p className="hidden line-clamp-3 text-[15px] font-medium leading-relaxed text-ink/78 sm:block">
                      {summaryText}
                    </p>
                  )}
                </div>

                {/* Mobile Lead Summary Directly Above Body */}
                {summaryText && (
                  <p className="line-clamp-3 break-words border-b border-sage/12 py-2.5 text-[13.5px] font-medium leading-[1.55] text-ink/82 sm:hidden">
                    {summaryText}
                  </p>
                )}

                {/* Main Article Body */}
                <Reveal className="pt-2.5 sm:pt-0">
                  <div
                    className="blog-prose max-w-full overflow-x-hidden"
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                  />
                </Reveal>
              </div>

              {/* Lower Editorial Metadata & Questions */}
              <div className="mt-3 min-w-0 space-y-3 sm:mt-5 sm:space-y-4">
                {blog.tags.length > 0 && (
                  <Reveal delay={60}>
                    <div className="flex flex-wrap items-center gap-1.5 border-t border-sage/15 pt-3 sm:gap-2 sm:pt-4">
                      <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-ink/50 sm:text-[11px]">
                        Practice Tags:
                      </span>
                      {blog.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-sage/20 bg-sage-pale/45 px-2 py-0.5 text-[11px] font-medium text-forest sm:px-2.5 sm:text-xs"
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
              </div>
            </article>

            {/* RIGHT STICKY COLUMN INSIDE SAME WHITE SECTION */}
            <aside className="min-w-0 border-t border-sage/15 bg-[#faf8f2] p-3 sm:bg-white sm:p-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:px-6 lg:py-7">
              <div className="min-w-0 space-y-3 sm:space-y-4 lg:sticky lg:top-20">
                <BlogStickyQueryForm
                  articleTitle={blog.title}
                  category={blog.categories[0]}
                />

                <RecommendedBlogsCarousel blogs={relatedBlogs} />
              </div>
            </aside>
          </div>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

