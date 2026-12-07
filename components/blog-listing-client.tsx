'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock3,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  apiRequest,
  type BlogCategoryItem,
  type BlogListResponse,
  resolveMediaUrl,
  type YogaBlogPost,
} from '../lib/backend-api';
import { BlogArticleCard } from './blog-article-card';
import { Reveal } from './reveal';

interface BlogListingClientProps {
  initialBlogs: YogaBlogPost[];
  initialTotal: number;
  initialHasMore: boolean;
  categories: BlogCategoryItem[];
  pageSize?: number;
}

const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'] as const;

/** Interactive animated Yoga Journal listing with category/level filters, search, and Load More pagination. */
export function BlogListingClient({
  initialBlogs,
  initialTotal,
  initialHasMore,
  categories,
  pageSize = 4,
}: BlogListingClientProps) {
  const [blogs, setBlogs] = useState<YogaBlogPost[]>(initialBlogs);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingFilter, setLoadingFilter] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState('all');
  const [activeLevel, setActiveLevel] = useState<string>('All Levels');
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [hasInteracted, setHasInteracted] = useState(false);

  const featuredHeroPost =
    activeCategory === 'all' && activeLevel === 'All Levels' && !searchTerm
      ? blogs.find((b) => b.featured) || blogs[0] || null
      : null;

  const gridPosts = featuredHeroPost
    ? blogs.filter((b) => b.id !== featuredHeroPost.id)
    : blogs;

  useEffect(() => {
    if (!hasInteracted) return;

    let cancelled = false;
    const fetchFiltered = async () => {
      try {
        setLoadingFilter(true);
        setErrorMsg(null);
        const params = new URLSearchParams({
          page: '1',
          limit: String(pageSize),
        });
        if (activeCategory !== 'all') params.set('category', activeCategory);
        if (activeLevel !== 'All Levels') params.set('level', activeLevel);
        if (searchTerm.trim()) params.set('search', searchTerm.trim());

        const res = await apiRequest<BlogListResponse>(`/blogs?${params.toString()}`);
        if (cancelled) return;
        setBlogs(res.data.blogs || []);
        setTotal(res.data.total || 0);
        setHasMore(Boolean(res.data.hasMore));
        setPage(1);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load articles.');
        }
      } finally {
        if (!cancelled) setLoadingFilter(false);
      }
    };

    void fetchFiltered();
    return () => {
      cancelled = true;
    };
  }, [activeCategory, activeLevel, hasInteracted, pageSize, searchTerm]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    try {
      setLoadingMore(true);
      setErrorMsg(null);
      const nextPage = page + 1;
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: String(pageSize),
      });
      if (activeCategory !== 'all') params.set('category', activeCategory);
      if (activeLevel !== 'All Levels') params.set('level', activeLevel);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());

      const res = await apiRequest<BlogListResponse>(`/blogs?${params.toString()}`);
      const incoming = res.data.blogs || [];
      setBlogs((prev) => {
        const seen = new Set(prev.map((b) => b.id));
        return [...prev, ...incoming.filter((b) => !seen.has(b.id))];
      });
      setTotal(res.data.total || total);
      setHasMore(Boolean(res.data.hasMore));
      setPage(nextPage);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed loading more articles.');
    } finally {
      setLoadingMore(false);
    }
  };

  const remainingCount = Math.max(0, total - blogs.length);

  return (
    <div className="space-y-8">
      {/* Compact Search & Filter Bar */}
      <div className="rounded-2xl border border-sage/20 bg-white p-3.5 shadow-[0_12px_32px_rgba(35,59,48,0.06)] sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setHasInteracted(true);
                setActiveCategory('all');
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeCategory === 'all'
                  ? 'bg-forest text-white shadow-xs'
                  : 'bg-sage-pale/70 text-ink/75 hover:bg-sage-pale'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setHasInteracted(true);
                  setActiveCategory(cat.name);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat.name
                    ? 'bg-forest text-white shadow-xs'
                    : 'bg-sage-pale/70 text-ink/75 hover:bg-sage-pale'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              value={activeLevel}
              onChange={(e) => {
                setHasInteracted(true);
                setActiveLevel(e.target.value);
              }}
              aria-label="Filter by practice level"
              className="rounded-xl border border-sage/25 bg-cream/60 px-3 py-2 text-xs font-semibold text-forest outline-none focus:border-forest"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setHasInteracted(true);
                setSearchTerm(searchInput);
              }}
              className="relative flex items-center"
            >
              <Search
                size={14}
                className="pointer-events-none absolute left-3 text-ink/45"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (!e.target.value && searchTerm) {
                    setHasInteracted(true);
                    setSearchTerm('');
                  }
                }}
                placeholder="Search asanas, breathwork..."
                className="w-full rounded-xl border border-sage/25 bg-cream/60 py-2 pl-8 pr-8 text-xs text-ink outline-none focus:border-forest sm:w-56"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setHasInteracted(true);
                    setSearchTerm('');
                  }}
                  className="absolute right-2.5 text-ink/45 hover:text-ink"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </form>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-coral/35 bg-coral/10 px-4 py-3 text-xs font-medium text-[#98492e]">
          {errorMsg}
        </div>
      )}

      {loadingFilter ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-ink/60">
          <Loader2 size={18} className="animate-spin text-forest" />
          <span>Gathering yoga journal articles...</span>
        </div>
      ) : blogs.length === 0 ? (
        <div className="rounded-2xl border border-sage/20 bg-white px-6 py-14 text-center shadow-xs">
          <p className="font-display text-xl font-semibold text-ink">
            No articles matched your filter
          </p>
          <p className="mt-1.5 text-sm text-ink/60">
            Try clearing your search or selecting All Topics to explore our full library.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setActiveLevel('All Levels');
              setSearchInput('');
              setSearchTerm('');
              setHasInteracted(true);
            }}
            className="mt-4 rounded-full bg-forest px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Show All Articles
          </button>
        </div>
      ) : (
        <>
          {/* Featured Spotlight Banner */}
          {featuredHeroPost && (
            <Reveal>
              <article className="group grid overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-[0_18px_50px_rgba(35,59,48,0.08)] lg:grid-cols-12">
                <Link
                  href={`/blog/${featuredHeroPost.slug}`}
                  className="relative block overflow-hidden bg-sage-pale lg:col-span-6"
                >
                  <img
                    src={resolveMediaUrl(featuredHeroPost.featuredMedia)}
                    alt={featuredHeroPost.featuredMedia?.alt || featuredHeroPost.title}
                    className="aspect-[16/10] h-full w-full object-cover object-center transition duration-700 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-6 lg:p-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-coral/15 px-3 py-1 text-[#98492e]">
                        <Sparkles size={11} />
                        Featured Journal
                      </span>
                      {featuredHeroPost.categories[0] && (
                        <span className="rounded-full bg-sage-pale px-3 py-1 text-forest">
                          {featuredHeroPost.categories[0]}
                        </span>
                      )}
                    </div>

                    <Link href={`/blog/${featuredHeroPost.slug}`} className="mt-3 block">
                      <h2 className="font-display text-2xl font-bold leading-snug tracking-[-0.03em] text-ink transition group-hover:text-forest sm:text-[28px]">
                        {featuredHeroPost.title}
                      </h2>
                    </Link>

                    {featuredHeroPost.yogaDetails.sanskritTerm && (
                      <p className="mt-1.5 font-serif text-sm italic text-coral">
                        {featuredHeroPost.yogaDetails.sanskritTerm}
                      </p>
                    )}

                    <p className="mt-3 text-sm leading-6 text-ink/68">
                      {featuredHeroPost.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sage/15 pt-4">
                    <div className="flex items-center gap-3 text-xs text-ink/60">
                      <span className="font-semibold text-ink">
                        {featuredHeroPost.author?.name || 'Acharya Ritesh'}
                      </span>
                      <span>·</span>
                      <span>{featuredHeroPost.yogaDetails.practiceLevel}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock3 size={12} className="text-coral" />
                        {featuredHeroPost.yogaDetails.readingTimeMinutes} min read
                      </span>
                    </div>

                    <Link
                      href={`/blog/${featuredHeroPost.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#1b2f26]"
                    >
                      Read Full Guide
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          {/* Compact Article Grid */}
          {gridPosts.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gridPosts.map((post, idx) => (
                <Reveal key={post.id} delay={(idx % 3) * 80}>
                  <BlogArticleCard blog={post} />
                </Reveal>
              ))}
            </div>
          )}

          {/* Load More Button */}
          <div className="flex flex-col items-center justify-center gap-2 pt-2">
            <p className="text-xs text-ink/55">
              Showing <strong className="text-ink">{blogs.length}</strong> of{' '}
              <strong className="text-ink">{total}</strong> yoga practice articles
            </p>
            {hasMore && (
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void handleLoadMore()}
                className="inline-flex items-center gap-2 rounded-full border border-forest/25 bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-forest shadow-[0_8px_22px_rgba(35,59,48,0.08)] transition hover:-translate-y-0.5 hover:border-forest hover:bg-forest hover:text-white disabled:opacity-55"
              >
                {loadingMore ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Loading Articles...</span>
                  </>
                ) : (
                  <>
                    <span>
                      Load More Articles{remainingCount > 0 ? ` (${remainingCount} remaining)` : ''}
                    </span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

