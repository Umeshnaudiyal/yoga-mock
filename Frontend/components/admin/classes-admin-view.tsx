'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Dumbbell,
  Edit,
  Eye,
  FilePlus2,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AdminStudioShell } from './admin-studio-shell';
import { apiRequest, resolveMediaUrl } from '../../lib/backend-api';
import {
  CLASS_CATEGORIES,
  CLASS_LEVELS,
  type ClassStatusCounts,
  type StudioClass,
} from '../../lib/classes-data';

type StatusTab = 'all' | 'publish' | 'draft';

function getCategoryBadgeClass(category: string) {
  if (category === 'Pilates') return 'border-sky-200 bg-sky-50 text-sky-800';
  if (category === 'Private & duet') return 'border-amber-200 bg-amber-50 text-amber-800';
  return 'border-emerald-200 bg-emerald-50 text-emerald-700';
}

export function ClassesAdminView() {
  const { data: session, status: sessionStatus } = useSession();
  const accessToken = session?.accessToken;

  const [classes, setClasses] = useState<StudioClass[]>([]);
  const [statusCounts, setStatusCounts] = useState<ClassStatusCounts>({
    all: 0,
    publish: 0,
    draft: 0,
  });
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [statusTab, setStatusTab] = useState<StatusTab>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMode, setSelectedMode] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudioClass | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadClasses = useCallback(async () => {
    if (sessionStatus === 'loading') return;
    try {
      setLoading(true);
      setFetchError(null);
      const params = new URLSearchParams({ status: statusTab });
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (selectedMode !== 'all') params.set('mode', selectedMode);
      if (selectedLevel !== 'all') params.set('level', selectedLevel);
      if (searchQuery) params.set('search', searchQuery);

      const res = await apiRequest<{ classes: StudioClass[]; statusCounts?: ClassStatusCounts }>(
        `/classes?${params.toString()}`,
        { accessToken }
      );
      setClasses(res.data.classes || []);
      if (res.data.statusCounts) {
        setStatusCounts(res.data.statusCounts);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to load classes from server.';
      setFetchError(msg);
    } finally {
      setLoading(false);
    }
  }, [accessToken, searchQuery, selectedCategory, selectedLevel, selectedMode, sessionStatus, statusTab]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadClasses();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadClasses]);

  const featuredCount = useMemo(
    () => classes.filter((item) => item.isFeatured).length,
    [classes]
  );

  const handleToggleStatus = async (item: StudioClass) => {
    if (!accessToken) {
      setNotice({ type: 'err', text: 'Your session expired. Please sign in again.' });
      return;
    }
    const nextStatus = item.status === 'publish' ? 'draft' : 'publish';
    try {
      setUpdatingId(item.id);
      setNotice(null);
      await apiRequest(`/classes/${item.id}/status`, {
        method: 'PATCH',
        accessToken,
        body: JSON.stringify({ status: nextStatus }),
      });
      setNotice({
        type: 'ok',
        text: `"${item.name}" is now ${nextStatus === 'publish' ? 'Published' : 'Draft'}.`,
      });
      await loadClasses();
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Unable to update class status.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (!accessToken) {
      setNotice({ type: 'err', text: 'Your session expired. Please sign in again.' });
      return;
    }
    try {
      setDeleting(true);
      setNotice(null);
      await apiRequest(`/classes/${deleteTarget.id}`, {
        method: 'DELETE',
        accessToken,
      });
      setNotice({ type: 'ok', text: `Deleted "${deleteTarget.name}" permanently.` });
      setDeleteTarget(null);
      await loadClasses();
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Unable to delete class.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminStudioShell
      title="Studio Classes"
      subtitle="Manage Pilates, Yoga, and Private & Duet classes with rich editorial descriptions, FAQs, and SEO."
      headerActions={
        <Link
          href="/dashboard/classes/create"
          className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_20px_rgba(24,43,34,0.18)] transition hover:bg-[#1a2c24]"
        >
          <FilePlus2 size={14} />
          <span>Create New Class</span>
        </Link>
      }
    >
      <div className="space-y-5">
        {notice && (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              notice.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              {notice.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {notice.text}
            </span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice">
              <X size={15} />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-sage/20 bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">Total Classes</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">{statusCounts.all}</p>
          </div>
          <div className="rounded-xl border border-emerald-200/70 bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">Published</p>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-700">{statusCounts.publish}</p>
          </div>
          <div className="rounded-xl border border-amber-200/70 bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">Drafts</p>
            <p className="mt-1 font-display text-2xl font-bold text-amber-700">{statusCounts.draft}</p>
          </div>
          <div className="rounded-xl border border-sage/20 bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-coral">Featured</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">{featuredCount}</p>
          </div>
        </div>

        {/* Filters & Search Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-sage/20 bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              ['all', `All (${statusCounts.all})`],
              ['publish', `Published (${statusCounts.publish})`],
              ['draft', `Drafts (${statusCounts.draft})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusTab(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  statusTab === key
                    ? 'bg-forest text-white shadow-2xs'
                    : 'bg-cream text-ink/70 hover:bg-sage-pale hover:text-forest'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex min-w-[200px] flex-1 items-center sm:w-60 sm:flex-none">
              <Search size={14} className="pointer-events-none absolute left-3 text-ink/40" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search classes..."
                className="w-full rounded-lg border border-sage/25 bg-cream/60 py-2 pl-8 pr-3 text-xs text-ink outline-none focus:border-forest"
              />
            </label>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-sage/25 bg-cream/60 px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
            >
              <option value="all">All Categories</option>
              {CLASS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value)}
              className="rounded-lg border border-sage/25 bg-cream/60 px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
            >
              <option value="all">Online &amp; Offline</option>
              <option value="online">Online Classes</option>
              <option value="offline">Offline Classes</option>
            </select>

            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="rounded-lg border border-sage/25 bg-cream/60 px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
            >
              <option value="all">All Levels</option>
              {CLASS_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Fetch Error State */}
        {fetchError && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-bold">Failed to load classes</p>
                <p className="text-xs text-rose-700/85">{fetchError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadClasses}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <RefreshCw size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loading / Empty / List Table */}
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-sage/20 bg-white py-16 text-sm font-medium text-ink/65">
            <Loader2 size={18} className="animate-spin text-forest" />
            <span>Loading studio classes...</span>
          </div>
        ) : classes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sage/35 bg-white px-6 py-14 text-center">
            <Dumbbell size={28} className="mx-auto text-sage" />
            <h3 className="mt-3 font-display text-lg font-bold text-ink">No classes match your filters</h3>
            <p className="mt-1 text-xs text-ink/60">
              Create a new Yoga, Pilates, or Private &amp; Duet class or adjust your active filters.
            </p>
            <Link
              href="/dashboard/classes/create"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-forest px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white"
            >
              <FilePlus2 size={13} />
              Create New Class
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-sage/20 bg-white shadow-2xs">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-sage/15 bg-cream/70 text-[11px] font-bold uppercase tracking-[0.14em] text-ink/55">
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Level &amp; Duration</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage/12">
                  {classes.map((item) => (
                    <tr key={item.id} className="transition hover:bg-cream/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveMediaUrl(item.image, '/images/hero-ritesh.webp')}
                            alt={item.name}
                            className="h-12 w-16 shrink-0 rounded-lg border border-sage/15 object-cover"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-display text-sm font-bold text-ink">{item.name}</p>
                              {item.isFeatured && (
                                <span className="inline-flex items-center gap-1 rounded bg-coral/15 px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-coral">
                                  <Sparkles size={9} />
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs text-ink/55">{item.summary || item.slug}</p>
                            {item.relatedCourse && (
                              <p className="mt-0.5 truncate text-[10.5px] font-semibold text-forest">
                                Course: {item.relatedCourse.title}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getCategoryBadgeClass(
                              item.category
                            )}`}
                          >
                            {item.category}
                          </span>
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                              item.mode === 'offline'
                                ? 'border-coral/35 bg-coral/10 text-coral'
                                : 'border-forest/25 bg-sage-pale/70 text-forest'
                            }`}
                          >
                            {item.mode === 'offline' ? 'Offline' : 'Online'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-ink">{item.level}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink/55">
                          <Clock3 size={11} className="text-coral" />
                          {item.durationMinutes} mins · {item.scheduleLabel}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() => handleToggleStatus(item)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                            item.status === 'publish'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          }`}
                        >
                          {updatingId === item.id ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                item.status === 'publish' ? 'bg-emerald-600' : 'bg-amber-600'
                              }`}
                            />
                          )}
                          {item.status === 'publish' ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/classes/${item.slug}`}
                            target="_blank"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sage/20 text-ink/70 transition hover:border-forest hover:text-forest"
                            title="View public class page"
                          >
                            <Eye size={14} />
                          </Link>
                          <Link
                            href={`/dashboard/classes/edit/${item.slug}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-sage/20 px-2.5 text-xs font-semibold text-forest transition hover:border-forest hover:bg-sage-pale/60"
                          >
                            <Edit size={13} />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 transition hover:bg-rose-50"
                            title="Delete class"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List View */}
            <div className="divide-y divide-sage/15 md:hidden">
              {classes.map((item) => (
                <div key={item.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={resolveMediaUrl(item.image, '/images/hero-ritesh.webp')}
                      alt={item.name}
                      className="h-16 w-20 shrink-0 rounded-lg border border-sage/15 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${getCategoryBadgeClass(
                            item.category
                          )}`}
                        >
                          {item.category}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                            item.mode === 'offline'
                              ? 'border-coral/35 bg-coral/10 text-coral'
                              : 'border-forest/25 bg-sage-pale/70 text-forest'
                          }`}
                        >
                          {item.mode === 'offline' ? 'Offline' : 'Online'}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            item.status === 'publish'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {item.status === 'publish' ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-sm font-bold text-ink">{item.name}</h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-ink/60">{item.summary}</p>
                      {item.relatedCourse && (
                        <p className="mt-0.5 truncate text-[10.5px] font-semibold text-forest">
                          Course: {item.relatedCourse.title}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={updatingId === item.id}
                      onClick={() => handleToggleStatus(item)}
                      className="rounded-lg border border-sage/25 px-2.5 py-1.5 text-[11px] font-bold text-ink/75"
                    >
                      {item.status === 'publish' ? 'Move to Draft' : 'Publish'}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/dashboard/classes/edit/${item.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-forest px-3 py-1.5 text-[11px] font-bold text-white"
                      >
                        <Edit size={12} />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center justify-center rounded-lg border border-rose-200 p-1.5 text-rose-600"
                        aria-label="Delete class"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-sage/20 bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-ink">Delete Class?</h3>
            <p className="mt-2 text-sm text-ink/70">
              Are you sure you want to permanently delete <strong>{deleteTarget.name}</strong>? This action cannot be
              undone.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-sage/25 px-4 py-2 text-xs font-bold text-ink/75 hover:bg-cream"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting && <Loader2 size={13} className="animate-spin" />}
                Delete Class
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminStudioShell>
  );
}

