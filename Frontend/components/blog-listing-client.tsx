'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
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

const LEVEL_HINTS: Record<(typeof LEVELS)[number], string> = {
  'All Levels': 'Open to every practitioner',
  Beginner: 'Gentle & foundational alignment',
  Intermediate: 'Steady flow & deeper breath',
  Advanced: 'Stronger postures & longer holds',
};

/** Interactive Yoga Journal listing with aligned desktop filter bar and 80vh mobile slide-up filter popup. */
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

  // Mobile 80vh Bottom Sheet Filter Modal State
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState('all');
  const [draftLevel, setDraftLevel] = useState<string>('All Levels');
  const [draftSearch, setDraftSearch] = useState('');

  const activeFilterCount =
    (activeCategory !== 'all' ? 1 : 0) +
    (activeLevel !== 'All Levels' ? 1 : 0) +
    (searchTerm.trim() ? 1 : 0);

  const featuredHeroPost =
    activeCategory === 'all' && activeLevel === 'All Levels' && !searchTerm
      ? blogs.find((b) => b.featured) || blogs[0] || null
      : null;

  const gridPosts = featuredHeroPost
    ? blogs.filter((b) => b.id !== featuredHeroPost.id)
    : blogs;

  const openMobileFilters = () => {
    setDraftCategory(activeCategory);
    setDraftLevel(activeLevel);
    setDraftSearch(searchInput);
    setMobileFilterOpen(true);
  };

  const applyMobileFilters = () => {
    setHasInteracted(true);
    setActiveCategory(draftCategory);
    setActiveLevel(draftLevel);
    setSearchInput(draftSearch);
    setSearchTerm(draftSearch);
    setMobileFilterOpen(false);
  };

  const resetAllFilters = () => {
    setHasInteracted(true);
    setActiveCategory('all');
    setActiveLevel('All Levels');
    setSearchInput('');
    setSearchTerm('');
    setDraftCategory('all');
    setDraftLevel('All Levels');
    setDraftSearch('');
  };

  useEffect(() => {
    if (!mobileFilterOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileFilterOpen(false);
    };
    document.addEventListener('keydown', handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleEsc);
    };
  }, [mobileFilterOpen]);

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
    <>
      <div className="space-y-5 sm:space-y-7">
      {/* Desktop Aligned Two-Row Filter & Search Bar */}
      <div className="hidden rounded-xl border border-sage/20 bg-white p-4 shadow-[0_10px_30px_rgba(35,59,48,0.05)] md:block">
        {/* Top Row: Journal Stats + Level Dropdown + Search */}
        <div className="flex items-center justify-between gap-4 border-b border-sage/12 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest">
              Yoga Journal
            </span>
            <span className="rounded-md bg-sage-pale/75 px-2.5 py-0.5 text-[11px] font-semibold text-forest">
              {total} {total === 1 ? 'Article' : 'Articles'}
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 rounded-md border border-coral/30 bg-coral/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#98492e] transition hover:bg-coral/20"
              >
                <RotateCcw size={11} />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <select
                value={activeLevel}
                onChange={(e) => {
                  setHasInteracted(true);
                  setActiveLevel(e.target.value);
                }}
                aria-label="Filter by practice level"
                className="h-9 min-w-[145px] cursor-pointer appearance-none rounded-lg border border-sage/25 bg-[#fbfaf6] pl-3 pr-8 text-xs font-semibold text-forest outline-none transition focus:border-forest focus:bg-white"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-forest/60"
              />
            </div>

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
                className="h-9 w-64 rounded-lg border border-sage/25 bg-[#fbfaf6] pl-8 pr-8 text-xs text-ink outline-none transition focus:border-forest focus:bg-white lg:w-72"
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

        {/* Bottom Row: Clean Single-Line Scrollable Topics Strip */}
        <div className="flex items-center gap-2.5 pt-3">
          <span className="shrink-0 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/45">
            Topics:
          </span>
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => {
                setHasInteracted(true);
                setActiveCategory('all');
              }}
              className={`h-8 shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition ${
                activeCategory === 'all'
                  ? 'bg-forest text-white shadow-2xs'
                  : 'bg-[#f4f1e8] text-ink/75 hover:bg-sage-pale/75 hover:text-forest'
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
                className={`h-8 shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition ${
                  activeCategory === cat.name
                    ? 'bg-forest text-white shadow-2xs'
                    : 'bg-[#f4f1e8] text-ink/75 hover:bg-sage-pale/75 hover:text-forest'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Compact Bar + Filter Drawer Trigger */}
      <div className="space-y-2 md:hidden">
        <div className="flex items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setHasInteracted(true);
              setSearchTerm(searchInput);
            }}
            className="relative flex flex-1 items-center"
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
              placeholder="Search yoga articles..."
              className="h-10 w-full rounded-lg border border-sage/25 bg-white pl-8.5 pr-8 text-xs text-ink shadow-2xs outline-none focus:border-forest"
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

          <button
            type="button"
            onClick={openMobileFilters}
            aria-expanded={mobileFilterOpen}
            aria-controls="mobile-blog-filter-sheet"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-forest px-3.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(35,59,48,0.18)] active:scale-[0.98]"
          >
            <SlidersHorizontal size={14} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-coral px-1 text-[10px] font-extrabold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Active Mobile Filter Summary Strip */}
        {(activeCategory !== 'all' || activeLevel !== 'All Levels') && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeCategory !== 'all' && (
              <button
                type="button"
                onClick={() => {
                  setHasInteracted(true);
                  setActiveCategory('all');
                }}
                className="inline-flex items-center gap-1 rounded-md border border-sage/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest shadow-2xs"
              >
                <span>{activeCategory}</span>
                <X size={11} className="text-coral" />
              </button>
            )}
            {activeLevel !== 'All Levels' && (
              <button
                type="button"
                onClick={() => {
                  setHasInteracted(true);
                  setActiveLevel('All Levels');
                }}
                className="inline-flex items-center gap-1 rounded-md border border-sage/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest shadow-2xs"
              >
                <span>{activeLevel}</span>
                <X size={11} className="text-coral" />
              </button>
            )}
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-1.5 py-1 text-[11px] font-bold text-coral"
            >
              Reset
            </button>
          </div>
        )}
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
            onClick={resetAllFilters}
            className="mt-4 rounded-full bg-forest px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Show All Articles
          </button>
        </div>
      ) : (
        <>
          {/* Featured Spotlight Banner — Compact Scannable Card on Mobile, Wide Showcase on Desktop */}
          {featuredHeroPost && (
            <Reveal>
              <article className="group grid overflow-hidden rounded-xl border border-ink/8 bg-white shadow-[0_10px_28px_rgba(35,59,48,0.06)] sm:rounded-2xl sm:shadow-[0_18px_50px_rgba(35,59,48,0.08)] lg:grid-cols-12">
                <Link
                  href={`/blog/${featuredHeroPost.slug}`}
                  className="relative block overflow-hidden bg-sage-pale lg:col-span-6"
                >
                  <img
                    src={resolveMediaUrl(featuredHeroPost.featuredMedia)}
                    alt={featuredHeroPost.featuredMedia?.alt || featuredHeroPost.title}
                    className="h-[168px] w-full object-cover object-center transition duration-700 group-hover:scale-[1.03] sm:aspect-[16/10] sm:h-full"
                  />
                  {/* Mobile Subtle Overlay Pills Over Photo Corner */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/60 via-transparent to-transparent sm:hidden"
                  />
                  <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 sm:hidden">
                    <span className="inline-flex items-center gap-1 rounded-md bg-coral px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-white shadow-xs">
                      <Sparkles size={9} />
                      Featured
                    </span>
                    {featuredHeroPost.categories[0] && (
                      <span className="rounded-md bg-white/95 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-forest shadow-xs backdrop-blur-xs">
                        {featuredHeroPost.categories[0]}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="flex flex-col justify-between p-3.5 sm:p-7 lg:col-span-6 lg:p-8">
                  <div>
                    <div className="hidden flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] sm:flex">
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

                    <Link href={`/blog/${featuredHeroPost.slug}`} className="block sm:mt-3">
                      <h2 className="line-clamp-2 font-display text-[17.5px] font-bold leading-snug tracking-[-0.025em] text-ink transition group-hover:text-forest sm:line-clamp-none sm:text-[28px] sm:tracking-[-0.03em]">
                        {featuredHeroPost.title}
                      </h2>
                    </Link>

                    {featuredHeroPost.yogaDetails.sanskritTerm && (
                      <p className="mt-1.5 hidden font-serif text-sm italic text-coral sm:block">
                        {featuredHeroPost.yogaDetails.sanskritTerm}
                      </p>
                    )}

                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.48] text-ink/65 sm:mt-3 sm:line-clamp-3 sm:text-sm sm:leading-6 sm:text-ink/68">
                      {featuredHeroPost.metadata?.metaDescription?.trim() ||
                        featuredHeroPost.excerpt}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-sage/15 pt-2.5 sm:mt-5 sm:flex-wrap sm:gap-3 sm:pt-4">
                    <div className="flex min-w-0 items-center gap-2 truncate text-[11px] text-ink/60 sm:gap-3 sm:text-xs">
                      <span className="truncate font-semibold text-ink">
                        {featuredHeroPost.author?.name || 'Acharya Tejendra'}
                      </span>
                      <span className="hidden sm:inline">·</span>
                      <span className="hidden sm:inline">
                        {featuredHeroPost.yogaDetails.practiceLevel}
                      </span>
                      <span>·</span>
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <Clock3 size={11} className="text-coral sm:h-3 sm:w-3" />
                        {featuredHeroPost.yogaDetails.readingTimeMinutes} min
                      </span>
                    </div>

                    <Link
                      href={`/blog/${featuredHeroPost.slug}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-forest px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#1b2f26] sm:gap-1.5 sm:rounded-full sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.12em]"
                    >
                      <span>Read</span>
                      <span className="hidden sm:inline">Full Guide</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          {/* Compact Article Grid */}
          {gridPosts.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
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

      {/* Mobile Full-Width 80vh Bottom-to-Top Filter Popup Sheet (Outside space-y container so bottom-0 stays flush at 0px) */}
      <div
        aria-hidden={!mobileFilterOpen}
        onClick={() => setMobileFilterOpen(false)}
        className={`fixed inset-0 z-[90] m-0 bg-forest/50 backdrop-blur-[2px] transition-opacity duration-300 ease-out md:hidden ${
          mobileFilterOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        id="mobile-blog-filter-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Filter Yoga Journal"
        aria-hidden={!mobileFilterOpen}
        inert={!mobileFilterOpen}
        className={`fixed inset-x-0 bottom-0 z-[100] m-0 flex h-[80dvh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-sage/20 bg-white shadow-[0_-20px_50px_rgba(18,34,26,0.28)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform md:hidden ${
          mobileFilterOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Top Handle Pill */}
        <div className="flex justify-center pt-2.5 pb-1">
          <span className="h-1 w-10 rounded-full bg-sage/30" />
        </div>

        {/* Sticky Sheet Header */}
        <div className="flex items-center justify-between border-b border-sage/15 px-4 pb-3 pt-1">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Filter Yoga Journal
            </h2>
            <p className="text-[11px] text-ink/55">
              Choose yoga topics, practice level, or keyword
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(false)}
            aria-label="Close filters"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-sage/20 bg-[#faf8f2] text-forest"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable 80vh Sheet Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {/* Keyword Search inside Sheet */}
          <div className="space-y-1.5">
            <label className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/55">
              Search Topic or Pose
            </label>
            <div className="relative flex items-center">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 text-sage"
              />
              <input
                type="text"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder="e.g. Pranayama, Hatha, Nidra..."
                className="h-10 w-full rounded-lg border border-sage/25 bg-[#fbfaf6] pl-8.5 pr-8 text-xs text-ink outline-none focus:border-forest focus:bg-white"
              />
              {draftSearch && (
                <button
                  type="button"
                  onClick={() => setDraftSearch('')}
                  aria-label="Clear draft search"
                  className="absolute right-2.5 text-ink/45"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Practice Level Selector Cards */}
          <div className="space-y-2">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/55">
              Practice Level
            </p>
            <div className="grid grid-cols-2 gap-2">
              {LEVELS.map((lvl) => {
                const selected = draftLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDraftLevel(lvl)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-forest bg-forest text-white shadow-sm'
                        : 'border-sage/20 bg-[#fbfaf6] text-ink hover:border-sage/40'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="text-xs font-bold">{lvl}</span>
                      {selected && <Check size={13} className="text-sand" />}
                    </div>
                    <span
                      className={`mt-1 text-[10.5px] leading-snug ${
                        selected ? 'text-white/75' : 'text-ink/55'
                      }`}
                    >
                      {LEVEL_HINTS[lvl]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Yoga Topics Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/55">
                Yoga Categories
              </p>
              <span className="text-[10.5px] font-medium text-ink/45">
                {categories.length + 1} topics
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDraftCategory('all')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  draftCategory === 'all'
                    ? 'border-forest bg-forest text-white shadow-xs'
                    : 'border-sage/20 bg-[#fbfaf6] text-ink/80 hover:border-sage/40'
                }`}
              >
                {draftCategory === 'all' && <Check size={12} className="text-sand" />}
                <span>All Topics</span>
              </button>
              {categories.map((cat) => {
                const selected = draftCategory === cat.name;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setDraftCategory(cat.name)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      selected
                        ? 'border-forest bg-forest text-white shadow-xs'
                        : 'border-sage/20 bg-[#fbfaf6] text-ink/80 hover:border-sage/40'
                    }`}
                  >
                    {selected && <Check size={12} className="text-sand" />}
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Sheet Action Footer */}
        <div className="flex items-center gap-2.5 border-t border-sage/15 bg-[#fbf9f4] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => {
              setDraftCategory('all');
              setDraftLevel('All Levels');
              setDraftSearch('');
            }}
            className="rounded-lg border border-sage/30 bg-white px-4 py-2.5 text-xs font-bold text-forest transition active:scale-[0.98]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={applyMobileFilters}
            className="flex-1 rounded-lg bg-forest py-2.5 text-center text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_18px_rgba(35,59,48,0.2)] transition active:scale-[0.98]"
          >
            Apply Filters
          </button>
        </div>
      </aside>
    </>
  );
}
