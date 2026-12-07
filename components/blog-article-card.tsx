import Link from 'next/link';
import { ArrowUpRight, Clock3, Sparkles } from 'lucide-react';
import { resolveMediaUrl, type YogaBlogPost } from '../lib/backend-api';

function formatBlogDate(dateStr?: string) {
  if (!dateStr) return 'Recently';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Compact editorial Yoga Blog card used on /blog, related posts, and homepage preview. */
export function BlogArticleCard({ blog }: { blog: YogaBlogPost }) {
  const coverUrl = resolveMediaUrl(blog.featuredMedia);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-[0_12px_34px_rgba(35,59,48,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_48px_rgba(35,59,48,0.12)]">
      <Link href={`/blog/${blog.slug}`} className="relative block overflow-hidden bg-sage-pale">
        <img
          src={coverUrl}
          alt={blog.featuredMedia?.alt || blog.title}
          className="aspect-[16/10] w-full object-cover object-center transition duration-700 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#12221a]/55 to-transparent"
        />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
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

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-ink/55">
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

        <Link href={`/blog/${blog.slug}`} className="mt-2.5 block">
          <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug tracking-[-0.025em] text-ink transition-colors group-hover:text-forest sm:text-[19px]">
            {blog.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-ink/65">{blog.excerpt}</p>

        <div className="mt-auto flex items-center justify-between border-t border-sage/12 pt-3.5 text-xs">
          <span className="truncate font-semibold text-ink/75">
            {blog.author?.name || 'Acharya Ritesh'}
          </span>
          <Link
            href={`/blog/${blog.slug}`}
            className="inline-flex shrink-0 items-center gap-1 font-bold uppercase tracking-[0.12em] text-forest transition group-hover:text-coral"
          >
            Read guide
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}

