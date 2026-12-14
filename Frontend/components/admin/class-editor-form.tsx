'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { FaqBuilder } from './faq-builder';
import { MediaGalleryModal } from './media-gallery-modal';
import { RichBlogEditor } from './rich-blog-editor';
import { apiRequest, resolveMediaUrl, type MediaAsset } from '../../lib/backend-api';
import {
  CLASS_CATEGORIES,
  CLASS_LEVELS,
  type ClassCategory,
  type ClassFaqItem,
  type ClassLevel,
  type ClassMode,
  type ClassStatus,
  type StudioClass,
} from '../../lib/classes-data';
import type { OnlineCourse } from '../../lib/online-courses-data';

interface ClassEditorFormProps {
  slugOrId?: string;
  isEdit: boolean;
}

function slugifyInput(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

export function ClassEditorForm({ slugOrId, isEdit }: ClassEditorFormProps) {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const accessToken = session?.accessToken;

  const [classId, setClassId] = useState<string | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [category, setCategory] = useState<ClassCategory>('Yoga');
  const [mode, setMode] = useState<ClassMode>('online');
  const [location, setLocation] = useState('');
  const [relatedCourseId, setRelatedCourseId] = useState('');
  const [coursesList, setCoursesList] = useState<OnlineCourse[]>([]);
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [level, setLevel] = useState<ClassLevel>('All Levels');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [scheduleLabel, setScheduleLabel] = useState('Mon – Sat · Live Online');
  const [language, setLanguage] = useState('English');
  const [instructorName, setInstructorName] = useState('Acharya Tejendra & VedantYogkulam Faculty');
  const [benefits, setBenefits] = useState<string[]>(['']);
  const [faqs, setFaqs] = useState<ClassFaqItem[]>([]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [replayIncluded, setReplayIncluded] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [status, setStatus] = useState<ClassStatus>('publish');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');

  const [mediaTarget, setMediaTarget] = useState<'featured' | 'editor' | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitNotice, setSubmitNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadExistingClass = useCallback(async () => {
    if (!isEdit || !slugOrId) return;
    if (sessionStatus === 'loading') return;

    try {
      setLoading(true);
      setLoadError(null);
      const res = await apiRequest<{ yogaClass: StudioClass }>(`/classes/${encodeURIComponent(slugOrId)}`, {
        accessToken,
      });
      const item = res.data.yogaClass;
      setClassId(item.id);
      setName(item.name || '');
      setSlug(item.slug || '');
      setSlugManuallyEdited(true);
      setCategory(item.category || 'Yoga');
      setMode(item.mode === 'offline' ? 'offline' : 'online');
      setLocation(item.location || '');
      setRelatedCourseId(item.relatedCourse?.id || item.relatedCourseId || '');
      setSummary(item.summary || '');
      setDescription(item.description || '');
      setImage(item.image || '');
      setLevel(item.level || 'All Levels');
      setDurationMinutes(item.durationMinutes || 60);
      setScheduleLabel(item.scheduleLabel || 'Mon – Sat · Live Online');
      setLanguage(item.language || 'English');
      setInstructorName(item.instructorName || 'Acharya Tejendra & VedantYogkulam Faculty');
      setBenefits(item.benefits && item.benefits.length > 0 ? item.benefits : ['']);
      setFaqs(item.faqs || []);
      setIsFeatured(Boolean(item.isFeatured));
      setReplayIncluded(item.replayIncluded !== false);
      setSortOrder(item.sortOrder || 0);
      setStatus(item.status || 'publish');
      setSeoTitle(item.seoTitle || '');
      setSeoDescription(item.seoDescription || '');
      setSeoKeywords(item.seoKeywords || '');
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load class details.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, isEdit, sessionStatus, slugOrId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadExistingClass();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadExistingClass]);

  useEffect(() => {
    if (sessionStatus === 'loading') return;
    let cancelled = false;
    apiRequest<{ courses: OnlineCourse[] }>('/courses?status=all', { accessToken })
      .then((res) => {
        if (!cancelled) setCoursesList(res.data.courses || []);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [accessToken, sessionStatus]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugManuallyEdited) {
      setSlug(slugifyInput(value));
    }
    if (fieldErrors.name) {
      setFieldErrors((prev) => ({ ...prev, name: '' }));
    }
  };

  const handleMediaSelect = (media: MediaAsset) => {
    if (mediaTarget === 'featured') {
      setImage(media.path);
    } else if (mediaTarget === 'editor') {
      const imgHtml = `<p><img src="${resolveMediaUrl(media.path)}" alt="${media.alt || media.name}" /></p>`;
      setDescription((prev) => `${prev}${imgHtml}`);
    }
    setMediaTarget(null);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (name.trim().length < 2) {
      errors.name = 'Class name must be at least 2 characters.';
    }
    if (durationMinutes < 15 || durationMinutes > 240) {
      errors.durationMinutes = 'Duration must be between 15 and 240 minutes.';
    }
    if (summary.trim().length > 320) {
      errors.summary = 'Summary must be 320 characters or fewer.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitNotice(null);

    if (!validateForm()) {
      setSubmitNotice({ type: 'err', text: 'Please fix the highlighted form errors before saving.' });
      return;
    }

    if (!accessToken) {
      setSubmitNotice({ type: 'err', text: 'Your session expired. Please sign in again.' });
      return;
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim() || slugifyInput(name),
      category,
      relatedCourseId: relatedCourseId.trim() || null,
      mode,
      location: mode === 'offline' ? location.trim() : '',
      summary: summary.trim(),
      description,
      image: image.trim(),
      level,
      durationMinutes: Number(durationMinutes) || 60,
      scheduleLabel: scheduleLabel.trim() || 'Mon – Sat · Live Online',
      language: language.trim() || 'English',
      instructorName: instructorName.trim() || 'Acharya Tejendra & VedantYogkulam Faculty',
      benefits: benefits.map((b) => b.trim()).filter(Boolean),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      isFeatured,
      replayIncluded,
      sortOrder: Number(sortOrder) || 0,
      status,
      seoTitle: seoTitle.trim(),
      seoDescription: seoDescription.trim(),
      seoKeywords: seoKeywords.trim(),
    };

    try {
      setSaving(true);
      const endpoint = isEdit && classId ? `/classes/${classId}` : '/classes';
      const method = isEdit && classId ? 'PUT' : 'POST';

      const res = await apiRequest<{ yogaClass: StudioClass }>(endpoint, {
        method,
        accessToken,
        body: JSON.stringify(payload),
      });

      const saved = res.data.yogaClass;
      setSubmitNotice({
        type: 'ok',
        text: isEdit ? `Saved changes to "${saved.name}".` : `Created "${saved.name}" successfully.`,
      });

      if (!isEdit) {
        window.setTimeout(() => {
          router.push(`/dashboard/classes/edit/${saved.slug}`);
        }, 650);
      } else if (saved.slug !== slugOrId) {
        router.replace(`/dashboard/classes/edit/${saved.slug}`);
      }
    } catch (error) {
      setSubmitNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Unable to save class. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-sage/20 bg-white py-20 text-sm font-medium text-ink/65">
        <Loader2 size={18} className="animate-spin text-forest" />
        <span>Loading class workspace...</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold">Could not load class</h2>
            <p className="text-sm">{loadError}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={loadExistingClass}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-bold text-rose-700"
              >
                <RefreshCw size={13} />
                Retry
              </button>
              <Link
                href="/dashboard/classes"
                className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-3.5 py-2 text-xs font-bold text-white"
              >
                <ArrowLeft size={13} />
                Back to Classes
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage/20 bg-white px-4 py-3 shadow-2xs">
        <Link
          href="/dashboard/classes"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-ink/70 transition hover:text-forest"
        >
          <ArrowLeft size={14} />
          <span>All Studio Classes</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isEdit && slug && (
            <Link
              href={`/classes/${slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sage/25 px-3.5 py-2 text-xs font-bold text-ink/75 transition hover:border-forest hover:text-forest"
            >
              <Eye size={13} />
              <span>Preview Live</span>
            </Link>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-sm transition hover:bg-[#1a2c24] disabled:opacity-60"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{saving ? 'Saving...' : isEdit ? 'Update Class' : 'Publish Class'}</span>
          </button>
        </div>
      </div>

      {submitNotice && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
            submitNotice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {submitNotice.type === 'ok' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{submitNotice.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
        {/* Left Main Content Column */}
        <div className="space-y-6">
          <div className="space-y-4 rounded-2xl border border-sage/20 bg-white p-5 shadow-2xs">
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.14em] text-ink/60">
                Class Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g., Hatha Vinyasa Flow"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-ink outline-none focus:border-forest ${
                  fieldErrors.name ? 'border-rose-400 bg-rose-50/40' : 'border-sage/25 bg-cream/40'
                }`}
              />
              {fieldErrors.name && <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.14em] text-ink/60">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setSlug(slugifyInput(e.target.value));
                  }}
                  placeholder="hatha-vinyasa-flow"
                  className="mt-1.5 w-full rounded-xl border border-sage/25 bg-cream/40 px-3.5 py-2 text-xs text-ink outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.14em] text-ink/60">
                  Short Tagline / Summary
                </label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="e.g., Balanced strength & breath-led stability."
                  className="mt-1.5 w-full rounded-xl border border-sage/25 bg-cream/40 px-3.5 py-2 text-xs text-ink outline-none focus:border-forest"
                />
                {fieldErrors.summary && <p className="mt-1 text-xs text-rose-600">{fieldErrors.summary}</p>}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink/60">
                Full Class Description (Rich Editorial)
              </label>
              <RichBlogEditor
                value={description}
                onChange={setDescription}
                onOpenMediaModal={() => setMediaTarget('editor')}
                placeholder="Describe posture focus, props, breathwork cadence, and who this class serves..."
              />
            </div>
          </div>

          {/* Key Practice Benefits */}
          <div className="space-y-3 rounded-2xl border border-sage/20 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-ink">Practice Benefits</h3>
                <p className="text-xs text-ink/55">Highlighted as key takeaways on the class detail page.</p>
              </div>
              <button
                type="button"
                onClick={() => setBenefits((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 rounded-lg border border-sage/25 px-2.5 py-1.5 text-xs font-bold text-forest hover:bg-sage-pale/60"
              >
                <Plus size={13} />
                Add Benefit
              </button>
            </div>
            <div className="space-y-2">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={benefit}
                    onChange={(e) =>
                      setBenefits((prev) => prev.map((b, i) => (i === index ? e.target.value : b)))
                    }
                    placeholder="e.g., Improves thoracic mobility and posture"
                    className="w-full rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                  {benefits.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setBenefits((prev) => prev.filter((_, i) => i !== index))}
                      className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                      aria-label="Remove benefit"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Schema Builder (same as Journals) */}
          <FaqBuilder faqs={faqs} onChange={setFaqs} />
        </div>

        {/* Right Settings Sidebar */}
        <div className="space-y-6">
          {/* Publishing & Classification */}
          <div className="space-y-4 rounded-2xl border border-sage/20 bg-white p-5 shadow-2xs">
            <h3 className="font-display text-base font-bold text-ink">Class Classification</h3>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                Class Format (Online / Offline) *
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(
                  [
                    ['online', 'Online Class', 'Live Zoom + Replay'],
                    ['offline', 'Offline Class', 'In-Studio / Ashram'],
                  ] as const
                ).map(([val, title, sub]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMode(val)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                      mode === val
                        ? 'border-forest bg-forest text-white shadow-2xs'
                        : 'border-sage/25 bg-cream/50 text-ink hover:border-forest/50'
                    }`}
                  >
                    <p className="text-xs font-bold">{title}</p>
                    <p
                      className={`mt-0.5 text-[10px] ${
                        mode === val ? 'text-white/75' : 'text-ink/55'
                      }`}
                    >
                      {sub}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {mode === 'offline' && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                  Studio / Ashram Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Rishikesh Ashram · Tapovan"
                  className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                Linked Course Reference (Optional)
              </label>
              <select
                value={relatedCourseId}
                onChange={(e) => setRelatedCourseId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
              >
                <option value="">None (Standalone Class)</option>
                {coursesList.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title} ({course.packCategory})
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[10.5px] text-ink/50">
                Stores a MongoDB Course reference so this class links directly to the selected course.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ClassStatus)}
                  className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                >
                  <option value="publish">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ClassCategory)}
                  className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                >
                  {CLASS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                  Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as ClassLevel)}
                  className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                >
                  {CLASS_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                  Duration (Mins)
                </label>
                <input
                  type="number"
                  min={15}
                  max={240}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                />
                {fieldErrors.durationMinutes && (
                  <p className="mt-1 text-[11px] text-rose-600">{fieldErrors.durationMinutes}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                Schedule Label
              </label>
              <input
                type="text"
                value={scheduleLabel}
                onChange={(e) => setScheduleLabel(e.target.value)}
                placeholder="Mon – Sat · 06:30 AM & 07:00 PM IST"
                className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                  Instructor
                </label>
                <input
                  type="text"
                  value={instructorName}
                  onChange={(e) => setInstructorName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/50 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-sage/15 pt-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded accent-forest"
                />
                <Sparkles size={13} className="text-coral" />
                <span>Mark as Featured Class</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={replayIncluded}
                  onChange={(e) => setReplayIncluded(e.target.checked)}
                  className="h-4 w-4 rounded accent-forest"
                />
                <span>Include 7-Day Replay Access</span>
              </label>
            </div>
          </div>

          {/* Featured Class Image */}
          <div className="space-y-3 rounded-2xl border border-sage/20 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-ink">Class Cover Image</h3>
              <button
                type="button"
                onClick={() => setMediaTarget('featured')}
                className="inline-flex items-center gap-1 rounded-lg bg-sage-pale px-2.5 py-1.5 text-xs font-bold text-forest hover:bg-sage/25"
              >
                <ImageIcon size={13} />
                Media Library
              </button>
            </div>

            {image ? (
              <div className="relative overflow-hidden rounded-xl border border-sage/20">
                <img
                  src={resolveMediaUrl(image)}
                  alt={name || 'Class cover'}
                  className="aspect-[16/10] w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="absolute right-2 top-2 rounded-lg bg-black/65 px-2 py-1 text-[10px] font-bold text-white hover:bg-black"
                >
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setMediaTarget('featured')}
                className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-sage/35 bg-cream/50 text-xs font-semibold text-ink/55 hover:border-forest hover:text-forest"
              >
                <ImageIcon size={20} />
                <span>Choose from Media Gallery</span>
              </button>
            )}

            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Or paste image URL..."
              className="w-full rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
            />
          </div>

          {/* SEO Settings */}
          <div className="space-y-3 rounded-2xl border border-sage/20 bg-white p-5 shadow-2xs">
            <h3 className="font-display text-base font-bold text-ink">SEO &amp; Search Snippet</h3>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                SEO Title
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Leave blank to use class name"
                className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                Meta Description
              </label>
              <textarea
                rows={3}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Concise summary for search engines..."
                className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/60">
                Keywords
              </label>
              <input
                type="text"
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                placeholder="hatha yoga, live online pilates, rishikesh"
                className="mt-1 w-full rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs text-ink outline-none focus:border-forest"
              />
            </div>
          </div>
        </div>
      </div>

      <MediaGalleryModal
        isOpen={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={handleMediaSelect}
        targetType={mediaTarget === 'editor' ? 'editor' : 'featured'}
      />
    </form>
  );
}
