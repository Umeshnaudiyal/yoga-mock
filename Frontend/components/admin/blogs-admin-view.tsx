'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Edit,
  Eye,
  FileEdit,
  FilePlus2,
  Images,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  apiRequest,
  type BlogCategoryItem,
  type BlogListResponse,
  type BlogStatusCounts,
  resolveMediaUrl,
  type YogaBlogPost,
} from '../../lib/backend-api';

type StatusFilter = 'all' | 'draft' | 'publish' | 'pending' | 'trash';

function formatShortDate(dateStr?: string) {
  if (!dateStr) return 'Recently';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getLevelBadgeClass(level: string) {
  if (level === 'Beginner') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  if (level === 'Intermediate') return 'border-amber-200 bg-amber-50 text-amber-800';
  if (level === 'Advanced') return 'border-rose-200 bg-rose-50 text-rose-700';
  return 'border-sage/25 bg-sage-pale/60 text-forest';
}

/** Full-width VEDANTYOGKULAM Studio Blog Management view with KPIs, segmented status tabs, bulk actions, and responsive table. */
export function BlogsAdminView() {
  const { data: session, status: sessionStatus } = useSession();
  const accessToken = session?.accessToken;

  const [blogs, setBlogs] = useState<YogaBlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusTab, setStatusTab] = useState<StatusFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('All Levels');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [statusCounts, setStatusCounts] = useState<BlogStatusCounts>({
    all: 0,
    draft: 0,
    published: 0,
    pending: 0,
    trash: 0,
  });

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
    permanent: boolean;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const buildBlogsQuery = useCallback(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: '12',
      status: statusTab,
    });
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedLevel && selectedLevel !== 'All Levels') params.set('level', selectedLevel);
    return params.toString();
  }, [page, searchQuery, selectedCategory, selectedLevel, statusTab]);

  const reloadBlogs = useCallback(async () => {
    if (sessionStatus === 'loading') return;
    try {
      setLoading(true);
      const res = await apiRequest<BlogListResponse>(`/blogs?${buildBlogsQuery()}`, {
        accessToken,
      });
      setBlogs(res.data.blogs || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
      if (res.data.statusCounts) setStatusCounts(res.data.statusCounts);
      if (res.data.categories) setCategories(res.data.categories);
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Unable to fetch yoga blogs.',
      });
    } finally {
      setLoading(false);
    }
  }, [accessToken, buildBlogsQuery, sessionStatus]);

  useEffect(() => {
    if (sessionStatus === 'loading') return;
    let cancelled = false;

    apiRequest<BlogListResponse>(`/blogs?${buildBlogsQuery()}`, { accessToken })
      .then((res) => {
        if (cancelled) return;
        setBlogs(res.data.blogs || []);
        setTotal(res.data.total || 0);
        setPages(res.data.pages || 1);
        setSelectedIds(new Set());
        if (res.data.statusCounts) setStatusCounts(res.data.statusCounts);
        if (res.data.categories) setCategories(res.data.categories);
      })
      .catch((error) => {
        if (cancelled) return;
        setNotice({
          type: 'err',
          text: error instanceof Error ? error.message : 'Unable to fetch yoga blogs.',
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, buildBlogsQuery, sessionStatus]);

  const handleStatusChange = async (
    post: YogaBlogPost,
    newStatus: 'publish' | 'draft' | 'pending' | 'trash'
  ) => {
    setUpdatingId(post.id);
    setNotice(null);
    const prev = [...blogs];

    setBlogs((cur) => cur.map((b) => (b.id === post.id ? { ...b, status: newStatus } : b)));
    try {
      await apiRequest(`/blogs/${post.id}`, {
        method: 'PUT',
        accessToken,
        body: { status: newStatus },
      });
      setNotice({
        type: 'ok',
        text: `Updated "${post.title}" status to ${newStatus}.`,
      });
      void reloadBlogs();
    } catch (error) {
      setBlogs(prev);
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Failed to update status.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(
        `/blogs/${deleteTarget.id}${deleteTarget.permanent ? '?permanent=true' : ''}`,
        { method: 'DELETE', accessToken }
      );
      setNotice({
        type: 'ok',
        text: deleteTarget.permanent
          ? `Permanently deleted "${deleteTarget.title}".`
          : `Moved "${deleteTarget.title}" to trash.`,
      });
      setDeleteTarget(null);
      void reloadBlogs();
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Failed to remove post.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkStatus = async (targetStatus: 'publish' | 'draft' | 'trash') => {
    if (selectedIds.size === 0 || bulkBusy) return;
    setBulkBusy(true);
    setNotice(null);
    const ids = Array.from(selectedIds);
    try {
      await Promise.all(
        ids.map((id) =>
          apiRequest(`/blogs/${id}`, {
            method: 'PUT',
            accessToken,
            body: { status: targetStatus },
          })
        )
      );
      setNotice({
        type: 'ok',
        text: `Updated ${ids.length} article${ids.length === 1 ? '' : 's'} to ${targetStatus}.`,
      });
      setSelectedIds(new Set());
      void reloadBlogs();
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Bulk action failed.',
      });
    } finally {
      setBulkBusy(false);
    }
  };

  const allSelectedOnPage = blogs.length > 0 && blogs.every((b) => selectedIds.has(b.id));

  const toggleSelectAll = () => {
    if (allSelectedOnPage) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(blogs.map((b) => b.id)));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalViewsOnPage = useMemo(
    () => blogs.reduce((acc, b) => acc + (b.views || 0), 0),
    [blogs]
  );

  const avgReadingTime = useMemo(() => {
    if (blogs.length === 0) return 5;
    const sum = blogs.reduce((acc, b) => acc + (b.yogaDetails?.readingTimeMinutes || 5), 0);
    return Math.round(sum / blogs.length);
  }, [blogs]);

  const publishedRatio =
    statusCounts.all > 0 ? Math.round((statusCounts.published / statusCounts.all) * 100) : 0;

  const tabs: Array<{ key: StatusFilter; label: string; count: number }> = [
    { key: 'all', label: 'All', count: statusCounts.all },
    { key: 'publish', label: 'Published', count: statusCounts.published },
    { key: 'draft', label: 'Drafts', count: statusCounts.draft },
    { key: 'pending', label: 'Pending', count: statusCounts.pending },
    { key: 'trash', label: 'Trashed', count: statusCounts.trash },
  ];

  const getBadgeTone = (st: YogaBlogPost['status']) => {
    if (st === 'publish') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    if (st === 'pending') return 'border-amber-200 bg-amber-50 text-amber-800';
    if (st === 'trash') return 'border-rose-200 bg-rose-50 text-rose-700';
    return 'border-slate-200 bg-slate-100 text-slate-700';
  };

  return (
    <div className="w-full space-y-4 text-ink">
      {/* Top 4-Card Full-Width Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-2xl border border-sage/20 bg-white p-4 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
              Total Journal Posts
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage-pale/70 text-forest">
              <Layers size={15} />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink">{statusCounts.all}</span>
            <span className="text-xs font-medium text-sage">{categories.length} yoga topics</span>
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
              {statusCounts.published}
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              {publishedRatio}% live on /blog
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-sage/20 bg-white p-4 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
              Drafts &amp; Review
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <FileEdit size={15} />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink">
              {statusCounts.draft + statusCounts.pending}
            </span>
            <span className="text-xs text-ink/55">
              {statusCounts.draft} drafts · {statusCounts.pending} pending
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-sage/20 bg-white p-4 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">
              Reader Engagement
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral/15 text-coral">
              <BookOpenCheck size={15} />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink">{totalViewsOnPage}</span>
            <span className="text-xs text-ink/55">views · {avgReadingTime} min avg read</span>
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-2xs ${
            notice.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-rose-300 bg-rose-50 text-rose-900'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="opacity-65 transition hover:opacity-100"
            aria-label="Dismiss message"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Full-Width Editorial Workspace Container */}
      <div className="overflow-hidden rounded-2xl border border-sage/20 bg-white shadow-[0_12px_34px_rgba(35,59,48,0.06)]">
        {/* Top Action & Filter Bar */}
        <div className="space-y-3 border-b border-sage/15 bg-[linear-gradient(180deg,#ffffff_0%,#fbf9f4_100%)] p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            {/* Segmented Status Pills */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-sage/15 bg-[#f3efe5] p-1">
              {tabs.map((tab) => {
                const active = statusTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setStatusTab(tab.key);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-forest text-white shadow-xs'
                        : 'text-ink/70 hover:bg-white/75 hover:text-forest'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-white text-ink/60'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/dashboard/media"
                className="inline-flex items-center gap-1.5 rounded-xl border border-sage/25 bg-white px-3.5 py-2 text-xs font-semibold text-forest shadow-2xs transition hover:border-forest/40 hover:bg-sage-pale/40"
              >
                <Images size={14} className="text-sage" />
                <span>Media Gallery</span>
              </Link>
              <Link
                href="/dashboard/blog/create"
                className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white shadow-[0_8px_18px_rgba(35,59,48,0.18)] transition hover:bg-[#1a2c24]"
              >
                <FilePlus2 size={14} />
                <span>Write New Article</span>
              </Link>
            </div>
          </div>

          {/* Search & Attribute Filters Row */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setPage(1);
                  }}
                  className="min-w-[185px] appearance-none rounded-xl border border-sage/25 bg-white py-2 pl-3 pr-8 text-xs font-medium text-ink outline-none transition focus:border-forest"
                >
                  <option value="">All Yoga Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/45"
                />
              </div>

              <div className="relative">
                <select
                  value={selectedLevel}
                  onChange={(e) => {
                    setSelectedLevel(e.target.value);
                    setPage(1);
                  }}
                  className="min-w-[150px] appearance-none rounded-xl border border-sage/25 bg-white py-2 pl-3 pr-8 text-xs font-medium text-ink outline-none transition focus:border-forest"
                >
                  <option value="All Levels">All Practice Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/45"
                />
              </div>

              {(selectedCategory || selectedLevel !== 'All Levels' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('');
                    setSelectedLevel('All Levels');
                    setSearchInput('');
                    setSearchQuery('');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-sage/25 bg-sage-pale/40 px-3 py-2 text-xs font-semibold text-forest transition hover:bg-sage-pale"
                >
                  <X size={12} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                setSearchQuery(searchInput);
              }}
              className="flex w-full items-center gap-2 lg:w-auto"
            >
              <div className="relative flex-1 lg:w-72">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40"
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search yoga posts, asanas, authors..."
                  className="w-full rounded-xl border border-sage/25 bg-white py-2 pl-8 pr-8 text-xs text-ink outline-none transition focus:border-forest"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setSearchQuery('');
                      setPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-xl border border-sage/25 bg-[#f4f1e8] px-3.5 py-2 text-xs font-semibold text-forest transition hover:bg-sage-pale/70"
              >
                Search
              </button>
            </form>
          </div>

          {/* Bulk Selection Toolbar */}
          {selectedIds.size > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-forest/20 bg-forest/5 px-3.5 py-2">
              <span className="text-xs font-semibold text-forest">
                {selectedIds.size} article{selectedIds.size === 1 ? '' : 's'} selected
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={() => void handleBulkStatus('publish')}
                  className="rounded-lg bg-emerald-700 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                >
                  Publish
                </button>
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={() => void handleBulkStatus('draft')}
                  className="rounded-lg border border-sage/30 bg-white px-3 py-1 text-[11px] font-semibold text-ink transition hover:bg-sage-pale/40 disabled:opacity-50"
                >
                  Move to Draft
                </button>
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={() => void handleBulkStatus('trash')}
                  className="rounded-lg bg-rose-600 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  Move to Trash
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="rounded-lg px-2 py-1 text-[11px] font-medium text-ink/60 hover:text-ink"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Touch Cards */}
        <div className="divide-y divide-sage/15 md:hidden">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-xs text-ink/55">
              <Loader2 size={16} className="animate-spin text-forest" />
              Loading Yoga Articles...
            </div>
          ) : blogs.length === 0 ? (
            <div className="py-14 text-center text-xs text-ink/50">
              No yoga articles found for this filter.
            </div>
          ) : (
            blogs.map((b) => {
              const thumbUrl = resolveMediaUrl(b.featuredMedia);
              return (
                <div key={b.id} className="space-y-3 bg-white p-3.5">
                  <div className="flex items-start gap-3">
                    <Link
                      href={`/dashboard/blog/edit/${b.slug}`}
                      className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-sage/20 bg-sage-pale/40"
                    >
                      <img src={thumbUrl} alt={b.title} className="h-full w-full object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/dashboard/blog/edit/${b.slug}`}
                        className="line-clamp-2 text-xs font-bold leading-snug text-ink hover:text-forest"
                      >
                        {b.title}
                      </Link>
                      <p className="mt-1 text-[11px] text-ink/55">
                        {b.yogaDetails.yogaStyle} · {b.yogaDetails.practiceLevel} ·{' '}
                        {b.yogaDetails.readingTimeMinutes} min
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-sage/10 pt-2.5">
                    <div className="relative inline-flex items-center">
                      <select
                        value={b.status}
                        disabled={updatingId === b.id}
                        onChange={(e) =>
                          void handleStatusChange(
                            b,
                            e.target.value as 'publish' | 'draft' | 'pending' | 'trash'
                          )
                        }
                        className={`appearance-none rounded-lg border py-1 pl-2.5 pr-6 text-[11px] font-semibold outline-none ${getBadgeTone(
                          b.status
                        )}`}
                      >
                        <option value="publish">Published</option>
                        <option value="pending">Pending</option>
                        <option value="draft">Draft</option>
                        <option value="trash">Trash</option>
                      </select>
                      <ChevronDown
                        size={11}
                        className="pointer-events-none absolute right-1.5 text-ink/50"
                      />
                    </div>

                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/blog/${b.slug}`}
                        target="_blank"
                        className="rounded-lg border border-sage/25 bg-white p-1.5 text-ink/70"
                        title="Preview Live"
                      >
                        <Eye size={13} />
                      </Link>
                      <Link
                        href={`/dashboard/blog/edit/${b.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-forest px-3 py-1.5 text-[11px] font-semibold text-white"
                      >
                        <Edit size={11} />
                        <span>Edit</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: b.id,
                            title: b.title,
                            permanent: b.status === 'trash',
                          })
                        }
                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-600 hover:text-white"
                        title={b.status === 'trash' ? 'Delete Permanently' : 'Move to Trash'}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Full-Width Desktop Editorial Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs text-ink/80">
            <thead className="border-b border-sage/15 bg-[#f7f4ec] text-[10.5px] font-bold uppercase tracking-[0.1em] text-forest/75">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allSelectedOnPage}
                    onChange={toggleSelectAll}
                    aria-label="Select all articles on page"
                    className="h-3.5 w-3.5 rounded border-sage/40 text-forest accent-[#233b30]"
                  />
                </th>
                <th className="min-w-[360px] px-3 py-3">Article &amp; Yoga Practice</th>
                <th className="min-w-[140px] px-3 py-3">Author</th>
                <th className="min-w-[200px] px-3 py-3">Categories</th>
                <th className="min-w-[145px] px-3 py-3">Level &amp; Metrics</th>
                <th className="min-w-[125px] px-3 py-3">Status</th>
                <th className="min-w-[155px] px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/12">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-ink/60">
                      <Loader2 size={16} className="animate-spin text-forest" />
                      Loading Yoga Journal articles...
                    </span>
                  </td>
                </tr>
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-xs text-ink/50">
                    No yoga articles match this filter yet. Click{' '}
                    <strong className="text-forest">Write New Article</strong> to publish one.
                  </td>
                </tr>
              ) : (
                blogs.map((b) => {
                  const thumbUrl = resolveMediaUrl(b.featuredMedia);
                  const authorName = b.author?.name || 'Acharya Tejendra';
                  const authorInitials = authorName
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  const isChecked = selectedIds.has(b.id);

                  return (
                    <tr
                      key={b.id}
                      className={`group transition-colors ${
                        isChecked ? 'bg-sage-pale/30' : 'hover:bg-[#faf8f3]'
                      }`}
                    >
                      <td className="px-4 py-3.5 align-middle">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectRow(b.id)}
                          aria-label={`Select ${b.title}`}
                          className="h-3.5 w-3.5 rounded border-sage/40 text-forest accent-[#233b30]"
                        />
                      </td>

                      <td className="px-3 py-3.5 align-middle">
                        <div className="flex items-center gap-3.5">
                          <Link
                            href={`/dashboard/blog/edit/${b.slug}`}
                            className="relative h-12 w-[72px] shrink-0 overflow-hidden rounded-xl border border-sage/20 bg-sage-pale/40 shadow-2xs transition group-hover:border-forest/30"
                            title="Edit article"
                          >
                            <img
                              src={thumbUrl}
                              alt={b.featuredMedia?.alt || b.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/dashboard/blog/edit/${b.slug}`}
                                className="line-clamp-1 text-[13px] font-semibold text-ink transition hover:text-forest"
                              >
                                {b.title}
                              </Link>
                              {b.featured && (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                  <Sparkles size={10} />
                                  Featured
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink/55">
                              <span className="font-medium text-forest/80">
                                {b.yogaDetails.yogaStyle}
                              </span>
                              <span>·</span>
                              <span>Posted {formatShortDate(b.publishedAt || b.createdAt)}</span>
                              {b.yogaDetails.sanskritTerm && (
                                <>
                                  <span>·</span>
                                  <span className="italic text-coral">{b.yogaDetails.sanskritTerm}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 align-middle">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[10px] font-bold text-forest">
                            {authorInitials}
                          </span>
                          <span className="truncate text-xs font-medium text-ink/85">
                            {authorName}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 align-middle">
                        <div className="flex flex-wrap gap-1.5">
                          {(b.categories.length > 0 ? b.categories : ['Hatha & Alignment']).map(
                            (cat) => (
                              <span
                                key={cat}
                                className="rounded-full border border-sage/20 bg-sage-pale/55 px-2.5 py-0.5 text-[11px] font-medium text-forest"
                              >
                                {cat}
                              </span>
                            )
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 align-middle">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${getLevelBadgeClass(
                            b.yogaDetails.practiceLevel
                          )}`}
                        >
                          {b.yogaDetails.practiceLevel}
                        </span>
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-ink/55">
                          <Clock3 size={11} className="text-sage" />
                          <span>
                            {b.yogaDetails.readingTimeMinutes} min · {b.views} views
                          </span>
                        </p>
                      </td>

                      <td className="px-3 py-3.5 align-middle">
                        <div className="relative inline-flex items-center">
                          <select
                            value={b.status}
                            disabled={updatingId === b.id}
                            onChange={(e) =>
                              void handleStatusChange(
                                b,
                                e.target.value as 'publish' | 'draft' | 'pending' | 'trash'
                              )
                            }
                            className={`cursor-pointer appearance-none rounded-lg border py-1 pl-2.5 pr-7 text-[11px] font-semibold shadow-2xs outline-none transition ${getBadgeTone(
                              b.status
                            )} ${updatingId === b.id ? 'pointer-events-none opacity-50' : ''}`}
                          >
                            <option value="publish">Published</option>
                            <option value="pending">Pending</option>
                            <option value="draft">Draft</option>
                            <option value="trash">Trash</option>
                          </select>
                          <ChevronDown
                            size={12}
                            className="pointer-events-none absolute right-2 text-ink/50"
                          />
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right align-middle">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/blog/${b.slug}`}
                            target="_blank"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sage/25 bg-white text-ink/65 transition hover:border-forest/40 hover:bg-sage-pale/40 hover:text-forest"
                            title="Preview Live Article"
                          >
                            <Eye size={13} />
                          </Link>
                          <Link
                            href={`/dashboard/blog/edit/${b.slug}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-[#1a2c24]"
                            title="Edit Blog"
                          >
                            <Edit size={11} />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                id: b.id,
                                title: b.title,
                                permanent: b.status === 'trash',
                              })
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition hover:border-rose-600 hover:bg-rose-600 hover:text-white"
                            title={b.status === 'trash' ? 'Delete Permanently' : 'Move to Trash'}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-sage/15 bg-[#fbf9f4] px-4 py-3 text-xs text-ink/65 sm:flex-row">
          <div>
            Showing page <strong className="text-ink">{page}</strong> of{' '}
            <strong className="text-ink">{pages}</strong> ({total} total articles)
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sage/25 bg-white text-forest shadow-2xs transition hover:bg-sage-pale/50 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="min-w-[28px] text-center text-xs font-bold text-ink">{page}</span>
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sage/25 bg-white text-forest shadow-2xs transition hover:bg-sage-pale/50 disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Trash / Permanent Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-sage/25 bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-ink">
              {deleteTarget.permanent ? 'Permanently Delete Article?' : 'Move Article to Trash?'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink/65">
              {deleteTarget.permanent
                ? `This will permanently erase "${deleteTarget.title}" from the database.`
                : `Are you sure you want to move "${deleteTarget.title}" to Trash? You can restore it anytime from the Trashed filter tab.`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-sage/25 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-sage-pale/40"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deleting
                  ? 'Processing...'
                  : deleteTarget.permanent
                    ? 'Delete Permanently'
                    : 'Move to Trash'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
