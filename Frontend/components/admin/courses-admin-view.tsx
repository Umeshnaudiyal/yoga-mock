'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  Edit3,
  ExternalLink,
  Flame,
  GraduationCap,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../../lib/backend-api';
import {
  COURSE_PACK_OPTIONS,
  formatCoursePrice,
  getPackMeta,
  type CoursePackCategory,
  type OnlineCourse,
  type OnlineCourseCurriculumItem,
} from '../../lib/online-courses-data';
import { AdminStudioShell } from './admin-studio-shell';
import { MediaGalleryModal } from './media-gallery-modal';

interface CourseFormState {
  title: string;
  slug: string;
  subtitle: string;
  summary: string;
  description: string;
  packCategory: CoursePackCategory;
  level: OnlineCourse['level'];
  format: string;
  durationLabel: string;
  scheduleLabel: string;
  currency: 'INR' | 'USD';
  price: string;
  originalPrice: string;
  thumbnail: string;
  instructorName: string;
  highlightsText: string;
  curriculum: OnlineCourseCurriculumItem[];
  isTrending: boolean;
  isFeatured: boolean;
  status: 'published' | 'draft';
  sortOrder: string;
  seoTitle: string;
  seoDescription: string;
}

const EMPTY_FORM: CourseFormState = {
  title: '',
  slug: '',
  subtitle: '',
  summary: '',
  description: '',
  packCategory: 'monthly',
  level: 'All Levels',
  format: 'Live Online Cohort · Zoom + Replay',
  durationLabel: '1 Month · 24 Live Sessions',
  scheduleLabel: 'Mon – Sat · 06:30 AM & 07:00 PM IST',
  currency: 'INR',
  price: '2499',
  originalPrice: '3999',
  thumbnail: '/images/hero-ritesh.webp',
  instructorName: 'Acharya Ritesh',
  highlightsText:
    '24 live interactive Zoom sessions\nReal-time posture & breathing corrections\nFull HD class replay access',
  curriculum: [{ step: 'Week 1', title: '', details: '' }],
  isTrending: true,
  isFeatured: false,
  status: 'published',
  sortOrder: '0',
  seoTitle: '',
  seoDescription: '',
};

/** Studio Admin manager for creating, pricing, discounting & publishing Online Courses & Workshops. */
export function CoursesAdminView() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  const [courses, setCourses] = useState<OnlineCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const loadCourses = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ courses: OnlineCourse[] }>('/courses?status=all', {
        accessToken,
      });
      setCourses(res.data.courses || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load online courses.');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    apiRequest<{ courses: OnlineCourse[] }>('/courses?status=all', { accessToken })
      .then((res) => {
        if (!cancelled) setCourses(res.data.courses || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load online courses.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditModal = (course: OnlineCourse) => {
    setEditingId(course.id);
    setForm({
      title: course.title,
      slug: course.slug,
      subtitle: course.subtitle,
      summary: course.summary,
      description: course.description,
      packCategory: course.packCategory,
      level: course.level,
      format: course.format,
      durationLabel: course.durationLabel,
      scheduleLabel: course.scheduleLabel,
      currency: course.currency,
      price: String(course.price),
      originalPrice: String(course.originalPrice || ''),
      thumbnail: course.thumbnail,
      instructorName: course.instructorName,
      highlightsText: (course.highlights || []).join('\n'),
      curriculum:
        course.curriculum && course.curriculum.length > 0
          ? course.curriculum
          : [{ step: 'Day 1', title: '', details: '' }],
      isTrending: Boolean(course.isTrending),
      isFeatured: Boolean(course.isFeatured),
      status: course.status,
      sortOrder: String(course.sortOrder || 0),
      seoTitle: course.seoTitle || '',
      seoDescription: course.seoDescription || '',
    });
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;

    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        subtitle: form.subtitle.trim(),
        summary: form.summary.trim(),
        description: form.description.trim(),
        packCategory: form.packCategory,
        level: form.level,
        format: form.format.trim(),
        durationLabel: form.durationLabel.trim(),
        scheduleLabel: form.scheduleLabel.trim(),
        currency: form.currency,
        price: Number(form.price || 0),
        originalPrice: Number(form.originalPrice || 0),
        thumbnail: form.thumbnail.trim() || '/images/hero-ritesh.webp',
        instructorName: form.instructorName.trim() || 'Acharya Ritesh',
        highlights: form.highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        curriculum: form.curriculum.filter((item) => item.title.trim() || item.details.trim()),
        isTrending: form.isTrending,
        isFeatured: form.isFeatured,
        status: form.status,
        sortOrder: Number(form.sortOrder || 0),
        seoTitle: form.seoTitle.trim(),
        seoDescription: form.seoDescription.trim(),
      };

      if (editingId) {
        await apiRequest(`/courses/${editingId}`, {
          method: 'PUT',
          accessToken,
          body: payload,
        });
      } else {
        await apiRequest('/courses', {
          method: 'POST',
          accessToken,
          body: payload,
        });
      }

      setEditorOpen(false);
      await loadCourses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save course.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course: OnlineCourse) => {
    if (!accessToken) return;
    if (!window.confirm(`Delete "${course.title}" permanently?`)) return;

    try {
      await apiRequest(`/courses/${course.id}`, {
        method: 'DELETE',
        accessToken,
      });
      await loadCourses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete course.');
    }
  };

  const priceNum = Number(form.price || 0);
  const mrpNum = Number(form.originalPrice || 0);
  const previewDiscount =
    mrpNum > priceNum && mrpNum > 0 ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : 0;

  return (
    <AdminStudioShell
      title="Online Courses & Workshops"
      subtitle="Manage live monthly packs, 3-month programs & 3/5/7-day online workshops"
      headerActions={
        <div className="flex items-center gap-2">
          <Link
            href="/online-courses"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink size={13} />
            <span>View Live Page</span>
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b3328] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#13251d]"
          >
            <Plus size={14} />
            <span>Add Online Course</span>
          </button>
        </div>
      }
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
          <Loader2 size={24} className="animate-spin text-emerald-800" />
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <GraduationCap size={32} className="mx-auto text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-slate-800">No online courses yet</h3>
          <p className="mt-1 text-xs text-slate-500">
            Create your first Monthly pack, 3-Month program, or Workshop.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1b3328] px-4 py-2 text-xs font-bold text-white"
          >
            <Plus size={14} />
            <span>Create Course</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => {
            const packMeta = getPackMeta(course.packCategory);
            return (
              <div
                key={course.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
              >
                <div className="relative aspect-[16/9] bg-slate-100">
                  <img
                    src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                    <span className="rounded bg-[#16271f]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                      {packMeta.shortLabel}
                    </span>
                    {course.isTrending && (
                      <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        <Flame size={10} />
                        Trending
                      </span>
                    )}
                    {course.status === 'draft' && (
                      <span className="rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        Draft
                      </span>
                    )}
                  </div>
                  {course.discountPercent > 0 && (
                    <span className="absolute right-2.5 top-2.5 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      {course.discountPercent}% OFF
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {course.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {course.summary || course.subtitle}
                  </p>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-emerald-900">
                      {formatCoursePrice(course.price, course.currency)}
                    </span>
                    {course.originalPrice > course.price && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatCoursePrice(course.originalPrice, course.currency)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2.5">
                  <Link
                    href={`/online-courses/${course.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                  >
                    <ExternalLink size={12} />
                    <span>Preview</span>
                  </Link>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(course)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Edit3 size={12} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(course)}
                      className="inline-flex items-center gap-1 rounded border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Course Modal */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-3 sm:p-6"
        >
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingId ? 'Edit Online Course' : 'Create Online Course'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold text-slate-700">Course Title *</span>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">Pack Sub-Category *</span>
                  <select
                    value={form.packCategory}
                    onChange={(e) =>
                      setForm({ ...form, packCategory: e.target.value as CoursePackCategory })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  >
                    {COURSE_PACK_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">Level</span>
                  <select
                    value={form.level}
                    onChange={(e) =>
                      setForm({ ...form, level: e.target.value as OnlineCourse['level'] })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  >
                    <option value="All Levels">All Levels</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">
                    Selling Price ({form.currency}) *
                  </span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">
                    Original MRP ({form.currency}) — Discount:{' '}
                    <span className="text-emerald-700">{previewDiscount}% OFF</span>
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">Duration Label</span>
                  <input
                    type="text"
                    value={form.durationLabel}
                    onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
                    placeholder="e.g. 3 Months · 72 Live Sessions"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">Schedule Label</span>
                  <input
                    type="text"
                    value={form.scheduleLabel}
                    onChange={(e) => setForm({ ...form, scheduleLabel: e.target.value })}
                    placeholder="Mon – Sat · 06:30 AM IST"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  />
                </label>

                <div className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold text-slate-700">Thumbnail Image URL</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.thumbnail}
                      onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaPickerOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <ImagePlus size={14} />
                      <span>Media</span>
                    </button>
                  </div>
                </div>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold text-slate-700">Short Summary</span>
                  <input
                    type="text"
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  />
                </label>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold text-slate-700">Full Description</span>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  />
                </label>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold text-slate-700">
                    Highlights (one per line)
                  </span>
                  <textarea
                    rows={3}
                    value={form.highlightsText}
                    onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-emerald-700"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">SEO Title</span>
                  <input
                    type="text"
                    value={form.seoTitle}
                    onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-emerald-700"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">Status</span>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as 'published' | 'draft' })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
                  >
                    <option value="published">Published Live</option>
                    <option value="draft">Draft</option>
                  </select>
                </label>

                <label className="flex cursor-pointer items-center gap-2 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.isTrending}
                    onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    Show TRENDING badge on this course
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b3328] px-5 py-2 text-xs font-bold text-white hover:bg-[#13251d] disabled:opacity-60"
                >
                  {saving && <Loader2 size={13} className="animate-spin" />}
                  <span>{editingId ? 'Save Changes' : 'Publish Course'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaGalleryModal
          isOpen={mediaPickerOpen}
          onClose={() => setMediaPickerOpen(false)}
          onSelect={(media) => {
            setForm((cur) => ({ ...cur, thumbnail: media.file || media.path }));
            setMediaPickerOpen(false);
          }}
        />
      )}
    </AdminStudioShell>
  );
}
