'use client';

import { type FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Flame,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest, resolveMediaUrl, type MediaAsset } from '../../lib/backend-api';
import {
  DEFAULT_COURSE_PACKS,
  formatCoursePrice,
  type CoursePackCategory,
  type CoursePackItem,
  type OnlineCourse,
  type OnlineCourseCurriculumItem,
} from '../../lib/online-courses-data';
import { MediaGalleryModal } from './media-gallery-modal';
import { RichBlogEditor } from './rich-blog-editor';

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
  showPriceDropAnimation: boolean;
  offerBadgeText: string;
  status: 'published' | 'draft';
  sortOrder: string;
  seoTitle: string;
  seoDescription: string;
}

const DEFAULT_STATE: CourseFormState = {
  title: '',
  slug: '',
  subtitle: '',
  summary: '',
  description:
    '<p>Write a detailed overview of what students will practice, learn, and experience in this live online program...</p>',
  packCategory: 'monthly',
  level: 'All Levels',
  format: 'Live Online Cohort · Zoom + Replay',
  durationLabel: '1 Month · 24 Live Sessions',
  scheduleLabel: 'Mon – Sat · 06:30 AM & 07:00 PM IST',
  currency: 'INR',
  price: '2499',
  originalPrice: '3999',
  thumbnail: '/images/hero-ritesh.webp',
  instructorName: 'Acharya Tejendra',
  highlightsText:
    '24 live interactive Zoom sessions\nReal-time posture & breathing corrections\nFlexible morning & evening batch switching\nFull HD class replay library for 30 days',
  curriculum: [{ step: 'Week 1', title: '', details: '' }],
  isTrending: true,
  isFeatured: false,
  showPriceDropAnimation: false,
  offerBadgeText: "Now or Never · Don't Miss This Cohort",
  status: 'published',
  sortOrder: '0',
  seoTitle: '',
  seoDescription: '',
};

/** Full-page WordPress/Studio-style Course Editor powered by RichBlogEditor & Media Gallery. */
export function CourseEditorForm({
  courseSlug,
  isEdit = false,
}: {
  courseSlug?: string;
  isEdit?: boolean;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  const [courseId, setCourseId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseFormState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(Boolean(isEdit && courseSlug));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [packs, setPacks] = useState<CoursePackItem[]>(DEFAULT_COURSE_PACKS);
  const [addingPackOpen, setAddingPackOpen] = useState(false);
  const [newPackName, setNewPackName] = useState('');
  const [creatingPack, setCreatingPack] = useState(false);

  const [mediaModalMode, setMediaModalMode] = useState<'thumbnail' | 'editor' | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ packs: CoursePackItem[] }>('/courses/packs')
      .then((res) => {
        if (!cancelled && res.data.packs?.length) {
          setPacks(res.data.packs);
        }
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreatePack = async () => {
    const trimmed = newPackName.trim();
    if (!trimmed || !accessToken) return;
    setCreatingPack(true);
    setError(null);
    try {
      const res = await apiRequest<{ pack: CoursePackItem; packs: CoursePackItem[] }>(
        '/courses/packs',
        {
          method: 'POST',
          accessToken,
          body: { name: trimmed, shortLabel: trimmed },
        }
      );
      if (res.data.packs?.length) setPacks(res.data.packs);
      if (res.data.pack?.slug) {
        setForm((cur) => ({ ...cur, packCategory: res.data.pack.slug }));
      }
      setNewPackName('');
      setAddingPackOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create pack.');
    } finally {
      setCreatingPack(false);
    }
  };

  useEffect(() => {
    if (!isEdit || !courseSlug || !accessToken) return;
    let cancelled = false;

    apiRequest<{ course: OnlineCourse }>(`/courses/${encodeURIComponent(courseSlug)}`, {
      accessToken,
    })
      .then((res) => {
        if (cancelled) return;
        const c = res.data.course;
        setCourseId(c.id);
        setForm({
          title: c.title,
          slug: c.slug,
          subtitle: c.subtitle || '',
          summary: c.summary || '',
          description: c.description || '',
          packCategory: c.packCategory,
          level: c.level,
          format: c.format,
          durationLabel: c.durationLabel,
          scheduleLabel: c.scheduleLabel,
          currency: c.currency,
          price: String(c.price),
          originalPrice: String(c.originalPrice || ''),
          thumbnail: c.thumbnail || '/images/hero-ritesh.webp',
          instructorName: c.instructorName || 'Acharya Tejendra',
          highlightsText: (c.highlights || []).join('\n'),
          curriculum:
            c.curriculum && c.curriculum.length > 0
              ? c.curriculum
              : [{ step: 'Day 1', title: '', details: '' }],
          isTrending: Boolean(c.isTrending),
          isFeatured: Boolean(c.isFeatured),
          showPriceDropAnimation: Boolean(c.showPriceDropAnimation),
          offerBadgeText: c.offerBadgeText || "Now or Never · Don't Miss This Cohort",
          status: c.status,
          sortOrder: String(c.sortOrder || 0),
          seoTitle: c.seoTitle || '',
          seoDescription: c.seoDescription || '',
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load course details.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, courseSlug, isEdit]);

  const handleMediaSelect = (media: MediaAsset) => {
    const resolved = media.file || media.path;
    if (mediaModalMode === 'thumbnail') {
      setForm((cur) => ({ ...cur, thumbnail: resolved }));
    } else if (mediaModalMode === 'editor') {
      const imgUrl = resolveMediaUrl(media);
      const alt = (media.alt || media.name || 'Yoga practice').replace(/"/g, '&quot;');
      setForm((cur) => ({
        ...cur,
        description: `${cur.description}<p><img src="${imgUrl}" alt="${alt}" /></p>`,
      }));
    }
    setMediaModalMode(null);
  };

  const addCurriculumRow = () => {
    setForm((cur) => ({
      ...cur,
      curriculum: [
        ...cur.curriculum,
        { step: `Module ${cur.curriculum.length + 1}`, title: '', details: '' },
      ],
    }));
  };

  const updateCurriculumRow = (
    idx: number,
    field: keyof OnlineCourseCurriculumItem,
    value: string
  ) => {
    setForm((cur) => ({
      ...cur,
      curriculum: cur.curriculum.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };

  const removeCurriculumRow = (idx: number) => {
    setForm((cur) => ({
      ...cur,
      curriculum: cur.curriculum.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    if (!form.title.trim()) {
      setError('Course title is required.');
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        subtitle: form.subtitle.trim(),
        summary: form.summary.trim(),
        description: form.description,
        packCategory: form.packCategory,
        level: form.level,
        format: form.format.trim(),
        durationLabel: form.durationLabel.trim(),
        scheduleLabel: form.scheduleLabel.trim(),
        currency: form.currency,
        price: Number(form.price || 0),
        originalPrice: Number(form.originalPrice || 0),
        thumbnail: form.thumbnail.trim() || '/images/hero-ritesh.webp',
        instructorName: form.instructorName.trim() || 'Acharya Tejendra',
        highlights: form.highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        curriculum: form.curriculum.filter((row) => row.title.trim() || row.details.trim()),
        isTrending: form.isTrending,
        isFeatured: form.isFeatured,
        showPriceDropAnimation: form.showPriceDropAnimation,
        offerBadgeText: form.offerBadgeText.trim(),
        status: form.status,
        sortOrder: Number(form.sortOrder || 0),
        seoTitle: form.seoTitle.trim(),
        seoDescription: form.seoDescription.trim(),
      };

      if (isEdit && courseId) {
        const res = await apiRequest<{ course: OnlineCourse }>(`/courses/${courseId}`, {
          method: 'PUT',
          accessToken,
          body: payload,
        });
        setNotice('Online course updated successfully.');
        if (res.data.course.slug !== courseSlug) {
          router.replace(`/dashboard/courses/edit/${res.data.course.slug}`);
        }
      } else {
        const res = await apiRequest<{ course: OnlineCourse }>('/courses', {
          method: 'POST',
          accessToken,
          body: payload,
        });
        router.push(`/dashboard/courses/edit/${res.data.course.slug}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save online course.');
    } finally {
      setSaving(false);
    }
  };

  const priceNum = Number(form.price || 0);
  const mrpNum = Number(form.originalPrice || 0);
  const discountPercent =
    mrpNum > priceNum && mrpNum > 0 ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : 0;
  const savings = Math.max(0, mrpNum - priceNum);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-sage/20 bg-white py-24">
        <Loader2 size={24} className="animate-spin text-forest" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-ink">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage/20 bg-white px-4 py-3 shadow-2xs">
        <Link
          href="/dashboard/courses"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:text-coral"
        >
          <ArrowLeft size={14} />
          <span>Back to All Online Courses</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isEdit && form.slug && (
            <Link
              href={`/online-courses/${form.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sage/25 bg-[#f7f5ee] px-3.5 py-2 text-xs font-semibold text-forest transition hover:bg-sage-pale/50"
            >
              <ExternalLink size={13} />
              <span>View Live Course</span>
            </Link>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#13251d] disabled:opacity-60"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{isEdit ? 'Save Changes' : 'Publish Course'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      {/* 12-Column WordPress-Style Course Editor Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Main Content Column (8 cols) */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">
                Course Title *
              </span>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Daily Live Hatha & Pranayama Membership"
                className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-4 py-3 font-display text-xl font-bold text-ink outline-none focus:border-forest focus:bg-white"
              />
            </label>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">URL Slug (optional)</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="auto-generated-from-title"
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest focus:bg-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">Tagline / Subtitle</span>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="Consistent morning & evening live guidance"
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest focus:bg-white"
                />
              </label>
            </div>

            <label className="mt-4 block space-y-1">
              <span className="text-xs font-semibold text-ink/70">Short Summary (for Cards &amp; Previews)</span>
              <textarea
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="1–2 line persuasive overview highlighted on the courses catalog..."
                className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3.5 py-2.5 text-sm text-ink outline-none focus:border-forest focus:bg-white"
              />
            </label>
          </div>

          {/* Rich Text Program Overview Editor (Same Editor as Yoga Blogs!) */}
          <div className="rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Full Program Overview &amp; Details
                </h2>
                <p className="text-xs text-ink/55">
                  Use headings, bullet lists, and Media Gallery images just like Yoga Blogs
                </p>
              </div>
            </div>

            <RichBlogEditor
              value={form.description}
              onChange={(html) => setForm((cur) => ({ ...cur, description: html }))}
              onOpenMediaModal={() => setMediaModalMode('editor')}
              placeholder="Write comprehensive course details, benefits, who should join, and daily schedule..."
            />
          </div>

          {/* Curriculum & Progression Builder */}
          <div className="rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-ink">
                  Curriculum &amp; Progression
                </h2>
                <p className="text-xs text-ink/55">
                  Break down weeks or workshop days (Day 1, Week 1, Month 1...)
                </p>
              </div>
              <button
                type="button"
                onClick={addCurriculumRow}
                className="inline-flex items-center gap-1 rounded-lg border border-sage/30 bg-[#f7f5ee] px-3 py-1.5 text-xs font-bold text-forest hover:bg-sage-pale"
              >
                <Plus size={13} />
                <span>Add Step</span>
              </button>
            </div>

            <div className="space-y-3">
              {form.curriculum.map((row, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-sage/20 bg-[#faf8f2] p-3.5"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <input
                      type="text"
                      value={row.step}
                      onChange={(e) => updateCurriculumRow(idx, 'step', e.target.value)}
                      placeholder="Day 1 / Week 1"
                      className="rounded-lg border border-sage/25 bg-white px-3 py-1.5 text-xs font-bold text-forest outline-none sm:col-span-3"
                    />
                    <input
                      type="text"
                      value={row.title}
                      onChange={(e) => updateCurriculumRow(idx, 'title', e.target.value)}
                      placeholder="Module Title"
                      className="rounded-lg border border-sage/25 bg-white px-3 py-1.5 text-xs font-semibold text-ink outline-none sm:col-span-8"
                    />
                    <button
                      type="button"
                      onClick={() => removeCurriculumRow(idx)}
                      aria-label="Remove curriculum step"
                      className="flex items-center justify-center rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 sm:col-span-1"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={row.details}
                    onChange={(e) => updateCurriculumRow(idx, 'details', e.target.value)}
                    placeholder="What students learn or practice in this step..."
                    className="mt-2.5 w-full rounded-lg border border-sage/25 bg-white px-3 py-1.5 text-xs text-ink outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Highlights & SEO Box */}
          <div className="rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <h2 className="font-display text-base font-bold text-ink">
              Key Highlights &amp; SEO Metadata
            </h2>

            <label className="mt-3 block space-y-1">
              <span className="text-xs font-semibold text-ink/70">
                Course Highlights Checklist (one per line)
              </span>
              <textarea
                rows={4}
                value={form.highlightsText}
                onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3.5 py-2.5 text-xs text-ink outline-none focus:border-forest focus:bg-white"
              />
            </label>

            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-sage/15 pt-4">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">SEO Title</span>
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  placeholder="Custom Google Search Title (optional)"
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest focus:bg-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">SEO Meta Description</span>
                <textarea
                  rows={2}
                  value={form.seoDescription}
                  onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                  placeholder="Compelling Google Search snippet (~155 characters)..."
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest focus:bg-white"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Sidebar Settings Column (4 cols) */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Publish & Visibility Card */}
          <div className="rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-forest">
              Publish &amp; Visibility
            </h3>

            <div className="mt-3.5 space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">Status</span>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as 'published' | 'draft' })
                  }
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                >
                  <option value="published">Published Live</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-sage/20 bg-[#faf8f2] px-3.5 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Flame size={13} className="text-coral" />
                  Mark as TRENDING
                </span>
                <input
                  type="checkbox"
                  checked={form.isTrending}
                  onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                  className="h-4 w-4 rounded border-sage/30"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-sage/20 bg-[#faf8f2] px-3.5 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Sparkles size={13} className="text-forest" />
                  Featured Course
                </span>
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="h-4 w-4 rounded border-sage/30"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#c9785d]/25 bg-[#fff8f4] px-3.5 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Sparkles size={13} className="text-coral" />
                  Special Discount Blast &amp; Pops
                </span>
                <input
                  type="checkbox"
                  checked={form.showPriceDropAnimation}
                  onChange={(e) =>
                    setForm({ ...form, showPriceDropAnimation: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-sage/30"
                />
              </label>

              {form.showPriceDropAnimation && (
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-ink/70">
                    Offer Urgency Strip Text
                  </span>
                  <input
                    type="text"
                    value={form.offerBadgeText}
                    onChange={(e) => setForm({ ...form, offerBadgeText: e.target.value })}
                    placeholder="Now or Never · Don't Miss This Cohort"
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                </label>
              )}

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-sm transition hover:bg-[#13251d] disabled:opacity-60"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                <span>{isEdit ? 'Update Course' : 'Publish Course'}</span>
              </button>
            </div>
          </div>

          {/* Pack Category & Pricing Card */}
          <div className="rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-forest">
              Pack &amp; Pricing
            </h3>

            <div className="mt-3.5 space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink/70">Pack Sub-Category *</span>
                  <button
                    type="button"
                    onClick={() => setAddingPackOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-forest hover:text-coral"
                  >
                    <Plus size={12} />
                    <span>{addingPackOpen ? 'Cancel' : 'Add New Pack'}</span>
                  </button>
                </div>

                <select
                  value={form.packCategory}
                  onChange={(e) =>
                    setForm({ ...form, packCategory: e.target.value as CoursePackCategory })
                  }
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                >
                  {packs.map((opt) => (
                    <option key={opt.slug} value={opt.slug}>
                      {opt.name}
                    </option>
                  ))}
                </select>

                {addingPackOpen && (
                  <div className="flex items-center gap-2 rounded-xl border border-sage/25 bg-[#f7f5ee] p-2">
                    <input
                      type="text"
                      value={newPackName}
                      onChange={(e) => setNewPackName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleCreatePack();
                        }
                      }}
                      placeholder="e.g. 6 Months Transformation"
                      className="min-w-0 flex-1 rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-xs text-ink outline-none focus:border-forest"
                    />
                    <button
                      type="button"
                      disabled={creatingPack || !newPackName.trim()}
                      onClick={() => void handleCreatePack()}
                      className="shrink-0 rounded-lg bg-forest px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#13251d] disabled:opacity-50"
                    >
                      {creatingPack ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink/70">Currency</span>
                  <select
                    value={form.currency}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value as 'INR' | 'USD' })
                    }
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-2.5 py-2 text-xs font-semibold text-ink outline-none"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </label>

                <label className="col-span-2 block space-y-1">
                  <span className="text-xs font-semibold text-ink/70">Selling Price *</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs font-bold text-forest outline-none focus:border-forest"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">Original MRP (Before Discount)</span>
                <input
                  type="number"
                  min={0}
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                />
              </label>

              {discountPercent > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                  Live Discount Preview: {discountPercent}% OFF · Save{' '}
                  {formatCoursePrice(savings, form.currency)}
                </div>
              )}
            </div>
          </div>

          {/* Schedule & Batch Metadata */}
          <div className="rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-forest">
              Schedule &amp; Level
            </h3>

            <div className="mt-3.5 space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">Duration Label</span>
                <input
                  type="text"
                  value={form.durationLabel}
                  onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">Schedule Label</span>
                <input
                  type="text"
                  value={form.scheduleLabel}
                  onChange={(e) => setForm({ ...form, scheduleLabel: e.target.value })}
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">Practice Level</span>
                <select
                  value={form.level}
                  onChange={(e) =>
                    setForm({ ...form, level: e.target.value as OnlineCourse['level'] })
                  }
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                >
                  <option value="All Levels">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/70">Lead Instructor</span>
                <input
                  type="text"
                  value={form.instructorName}
                  onChange={(e) => setForm({ ...form, instructorName: e.target.value })}
                  className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                />
              </label>
            </div>
          </div>

          {/* Course Thumbnail Picker */}
          <div className="rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-forest">
              Course Thumbnail
            </h3>

            <div className="mt-3 overflow-hidden rounded-xl border border-sage/20 bg-[#ebe5d5]">
              <img
                src={resolveMediaUrl(form.thumbnail, '/images/hero-ritesh.webp')}
                alt="Course thumbnail preview"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={form.thumbnail}
                onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                className="min-w-0 flex-1 rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none"
              />
              <button
                type="button"
                onClick={() => setMediaModalMode('thumbnail')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-sage/30 bg-[#f7f5ee] px-3 py-2 text-xs font-bold text-forest hover:bg-sage-pale"
              >
                <ImagePlus size={14} />
                <span>Media</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {mediaModalMode !== null && (
        <MediaGalleryModal
          isOpen={true}
          onClose={() => setMediaModalMode(null)}
          onSelect={handleMediaSelect}
        />
      )}
    </form>
  );
}

