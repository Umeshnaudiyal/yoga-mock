import Link from 'next/link';
import { ArrowUpRight, Clock3, Sparkles } from 'lucide-react';
import { resolveMediaUrl, type YogaBlogPost } from '../lib/backend-api';

function formatBlogDate(dateStr?: string) {
  if (!dateStr) return 'Recently';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Compact editorial Yoga Blog card: horizontal split list card on mobile, classic portrait grid card on desktop. */
export function BlogArticleCard({ blog }: { blog: YogaBlogPost }) {
  const coverUrl = resolveMediaUrl(blog.featuredMedia);
  const summaryText = blog.metadata?.metaDescription?.trim() || blog.excerpt;

  return (
    <article className="group flex h-[122px] flex-row overflow-hidden rounded-xl border border-ink/8 bg-white shadow-[0_8px_22px_rgba(35,59,48,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(35,59,48,0.11)] sm:h-full sm:flex-col sm:rounded-2xl sm:shadow-[0_12px_34px_rgba(35,59,48,0.06)]">
      <Link
        href={`/blog/${blog.slug}`}
        className="relative block h-[122px] w-[112px] shrink-0 overflow-hidden bg-sage-pale sm:h-auto sm:w-full"
      >
        <img
          src={coverUrl}
          alt={blog.featuredMedia?.alt || blog.title}
          className="h-[122px] w-full object-cover object-center transition duration-700 group-hover:scale-105 sm:aspect-[16/10] sm:h-auto"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-16 bg-gradient-to-t from-[#12221a]/55 to-transparent sm:block"
        />
        <div className="absolute left-3 top-3 hidden flex-wrap items-center gap-1.5 sm:flex">
          {blog.categories[0] && (
            <span className="rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest shadow-2xs backdrop-blur-xs">
              {blog.categories[0]}
            </span>
          )}
          {blog.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-2xs">
              <Sparkles size={10} />
              Featured
            </span>
          )}
        </div>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5 sm:p-5">
        <div>
          {/* Mobile Compact Category + Read Time Row */}
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-sage sm:hidden">
            <span className="truncate">{blog.categories[0] || 'Yoga Guide'}</span>
            <span>·</span>
            <span className="inline-flex shrink-0 items-center gap-0.5 text-ink/55">
              <Clock3 size={10} className="text-coral" />
              {blog.yogaDetails.readingTimeMinutes}m
            </span>
          </div>

          {/* Desktop Meta Strip */}
          <div className="hidden flex-wrap items-center gap-2 text-[11px] font-medium text-ink/55 sm:flex">
            <span className="rounded-md bg-sage-pale px-2 py-0.5 font-semibold text-forest">
              {blog.yogaDetails.practiceLevel}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 size={11} className="text-coral" />
              {blog.yogaDetails.readingTimeMinutes} min read
            </span>
            <span>·</span>
            <span>{formatBlogDate(blog.publishedAt || blog.createdAt)}</span>
          </div>

          <Link href={`/blog/${blog.slug}`} className="mt-0.5 block sm:mt-2.5">
            <h3 className="line-clamp-2 font-display text-[14px] font-bold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-forest sm:text-[19px] sm:font-semibold sm:tracking-[-0.025em]">
              {blog.title}
            </h3>
          </Link>

          {summaryText && (
            <p
              className="mt-0.5 line-clamp-1 text-[11.5px] leading-4 text-ink/60 sm:mt-2 sm:line-clamp-2 sm:text-[13px] sm:leading-6 sm:text-ink/65"
              title={summaryText}
            >
              {summaryText}
            </p>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between border-t border-sage/12 pt-1.5 text-[11px] sm:mt-auto sm:pt-3.5 sm:text-xs">
          <span className="truncate font-semibold text-ink/70 sm:text-ink/75">
            {blog.author?.name || 'Acharya Tejendra'}
          </span>
          <Link
            href={`/blog/${blog.slug}`}
            className="inline-flex shrink-0 items-center gap-0.5 font-bold uppercase tracking-[0.08em] text-forest transition group-hover:text-coral sm:gap-1 sm:tracking-[0.12em]"
          >
            <span>Read</span>
            <span className="hidden sm:inline">guide</span>
            <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>
    </article>
  );
}
