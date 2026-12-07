'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Minus,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  apiRequest,
  type BlogCategoryItem,
  type BlogFaqItem,
  type MediaAsset,
  resolveMediaUrl,
  type YogaBlogPost,
} from '../../lib/backend-api';
import { FaqBuilder } from './faq-builder';
import { MediaGalleryModal } from './media-gallery-modal';
import { RichBlogEditor } from './rich-blog-editor';

interface BlogEditorFormProps {
  slugOrId?: string;
  isEdit?: boolean;
}

const DEFAULT_LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'] as const;

/** Two-column WordPress-style Yoga Blog Editor mirroring EducationMasters reference layout. */
export function BlogEditorForm({ slugOrId, isEdit = false }: BlogEditorFormProps) {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const accessToken = session?.accessToken;

  const [actualId, setActualId] = useState<string | null>(null);
  const [fetchingBlog, setFetchingBlog] = useState(Boolean(slugOrId));
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Core Post Fields
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [isCustomSlug, setIsCustomSlug] = useState(Boolean(slugOrId));
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'publish' | 'draft' | 'pending' | 'trash'>('publish');
  const [featured, setFeatured] = useState(false);

  // Separate Gallery Image Reference
  const [featuredMedia, setFeaturedMedia] = useState<MediaAsset | null>(null);

  // Yoga-Specific Rich Metadata
  const [yogaStyle, setYogaStyle] = useState('Hatha Yoga');
  const [practiceLevel, setPracticeLevel] =
    useState<(typeof DEFAULT_LEVELS)[number]>('All Levels');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [bestTimeToPractice, setBestTimeToPractice] = useState(
    'Early Morning · Empty Stomach'
  );
  const [sanskritTerm, setSanskritTerm] = useState('');
  const [targetFocusText, setTargetFocusText] = useState(
    'Spinal Mobility, Calm Nervous System'
  );
  const [propsText, setPropsText] = useState('Yoga Mat, Cushion');
  const [benefitsText, setBenefitsText] = useState(
    'Calms stress and settles breath\nImproves joint mobility safely'
  );
  const [precautions, setPrecautions] = useState('');

  // FAQs & Categories & Tags
  const [faqs, setFaqs] = useState<BlogFaqItem[]>([]);
  const [categoryList, setCategoryList] = useState<BlogCategoryItem[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Hatha & Alignment']);
  const [categoryTab, setCategoryTab] = useState<'all' | 'selected'>('all');
  const [categorySearch, setCategorySearch] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [tagsText, setTagsText] = useState('Pranayama, Hatha Yoga, Rishikesh');

  // SEO Controls
  const [allowIndexing, setAllowIndexing] = useState(true);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');
  const [metaDescription, setMetaDescription] = useState('');

  // Accordion collapse states
  const [collapseYoga, setCollapseYoga] = useState(false);
  const [collapseSeo, setCollapseSeo] = useState(false);
  const [collapsePublish, setCollapsePublish] = useState(false);
  const [collapseFeatured, setCollapseFeatured] = useState(false);
  const [collapseCategories, setCollapseCategories] = useState(false);
  const [collapseTags, setCollapseTags] = useState(false);

  // Media Picker Modal
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [mediaModalTarget, setMediaModalTarget] = useState<'featured' | 'editor'>('editor');

  useEffect(() => {
    apiRequest<{ categories: BlogCategoryItem[] }>('/blogs/categories')
      .then((res) => setCategoryList(res.data.categories || []))
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!slugOrId || sessionStatus === 'loading') return;

    const loadBlog = async () => {
      try {
        setFetchingBlog(true);
        const res = await apiRequest<{ blog: YogaBlogPost }>(`/blogs/${slugOrId}`, {
          accessToken,
        });
        const b = res.data.blog;
        setActualId(b.id);
        setTitle(b.title);
        setSlug(b.slug);
        setIsCustomSlug(true);
        setExcerpt(b.excerpt || '');
        setContent(b.content || '');
        setStatus(b.status);
        setFeatured(Boolean(b.featured));
        setFeaturedMedia(b.featuredMedia || null);
        setSelectedCategories(b.categories.length > 0 ? b.categories : ['Hatha & Alignment']);
        setTagsText((b.tags || []).join(', '));
        setFaqs(b.faqs || []);

        setYogaStyle(b.yogaDetails.yogaStyle || 'Hatha Yoga');
        setPracticeLevel(b.yogaDetails.practiceLevel || 'All Levels');
        setDurationMinutes(b.yogaDetails.durationMinutes || 20);
        setBestTimeToPractice(b.yogaDetails.bestTimeToPractice || 'Early Morning');
        setSanskritTerm(b.yogaDetails.sanskritTerm || '');
        setTargetFocusText((b.yogaDetails.targetFocus || []).join(', '));
        setPropsText((b.yogaDetails.propsRequired || []).join(', '));
        setBenefitsText((b.yogaDetails.benefits || []).join('\n'));
        setPrecautions(b.yogaDetails.precautions || '');

        setAllowIndexing(b.metadata.allowIndexing !== false);
        setMetaTitle(b.metadata.metaTitle || b.title);
        setMetaKeywords(b.metadata.metaKeywords || '');
        setMetaDescription(b.metadata.metaDescription || b.excerpt || '');
      } catch (err) {
        setToastMsg({
          type: 'err',
          text: err instanceof Error ? err.message : 'Unable to load blog details.',
        });
      } finally {
        setFetchingBlog(false);
      }
    };

    void loadBlog();
  }, [accessToken, sessionStatus, slugOrId]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim() || title.trim().length < 3) {
      nextErrors.title = 'Blog post title must be at least 3 characters.';
    }
    if (slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())) {
      nextErrors.slug = 'Slug may only contain lowercase letters, numbers, and hyphens.';
    }
    const plain = content.replace(/<[^>]*>/g, '').trim();
    if (!plain || plain.length < 10) {
      nextErrors.content = 'Article content is required (at least 10 characters).';
    }
    if (!metaTitle.trim()) {
      nextErrors.metaTitle = 'SEO Meta Title is required.';
    }
    if (!metaDescription.trim()) {
      nextErrors.metaDescription = 'SEO Meta Description is required.';
    }
    if (selectedCategories.length === 0) {
      nextErrors.categories = 'Select at least one Yoga category.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (overrideStatus?: 'publish' | 'draft' | 'pending' | 'trash') => {
    if (!validate()) {
      setToastMsg({
        type: 'err',
        text: 'Please complete the highlighted required fields before saving.',
      });
      return;
    }

    const submitStatus = overrideStatus || status;
    setSubmitting(true);
    setToastMsg(null);

    try {
      const splitComma = (txt: string) =>
        txt
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

      const splitLines = (txt: string) =>
        txt
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        excerpt: excerpt.trim() || undefined,
        content,
        status: submitStatus,
        featured,
        featuredMedia: featuredMedia?.id || null,
        categories: selectedCategories,
        tags: splitComma(tagsText),
        yogaDetails: {
          yogaStyle: yogaStyle.trim() || 'Hatha Yoga',
          practiceLevel,
          durationMinutes: Number(durationMinutes) || 20,
          bestTimeToPractice: bestTimeToPractice.trim(),
          sanskritTerm: sanskritTerm.trim(),
          targetFocus: splitComma(targetFocusText),
          propsRequired: splitComma(propsText),
          benefits: splitLines(benefitsText),
          precautions: precautions.trim(),
        },
        faqs: faqs.filter((f) => f.question.trim() || f.answer.trim()),
        metadata: {
          metaTitle: metaTitle.trim() || title.trim(),
          metaKeywords: metaKeywords.trim(),
          metaDescription: metaDescription.trim() || excerpt.trim(),
          allowIndexing,
        },
      };

      const targetId = actualId || slugOrId;
      await apiRequest<{ blog: YogaBlogPost }>(
        targetId ? `/blogs/${targetId}` : '/blogs',
        {
          method: targetId ? 'PUT' : 'POST',
          accessToken,
          body: payload,
        }
      );

      setToastMsg({
        type: 'ok',
        text: targetId ? 'Yoga article updated successfully!' : 'Yoga article published successfully!',
      });

      window.setTimeout(() => router.push('/dashboard/blogs'), 900);
    } catch (error) {
      setToastMsg({
        type: 'err',
        text: error instanceof Error ? error.message : 'Unable to save yoga article.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddInlineCategory = async () => {
    const clean = newCatName.trim();
    if (!clean) return;
    try {
      const res = await apiRequest<{ category: BlogCategoryItem }>('/blogs/categories', {
        method: 'POST',
        accessToken,
        body: { name: clean },
      });
      const created = res.data.category;
      setCategoryList((prev) =>
        prev.some((c) => c.name === created.name) ? prev : [created, ...prev]
      );
      setSelectedCategories((prev) =>
        prev.includes(created.name) ? prev : [...prev, created.name]
      );
      setNewCatName('');
      setShowAddCat(false);
    } catch (error) {
      setToastMsg({
        type: 'err',
        text: error instanceof Error ? error.message : 'Could not add category.',
      });
    }
  };

  const handleMediaSelected = (asset: MediaAsset) => {
    if (mediaModalTarget === 'featured') {
      setFeaturedMedia(asset);
    } else {
      const imgUrl = resolveMediaUrl(asset);
      const figHtml = `<figure><img src="${imgUrl}" alt="${asset.alt || asset.name}" />${
        asset.caption ? `<figcaption>${asset.caption}</figcaption>` : ''
      }</figure><p><br/></p>`;
      setContent((prev) => (prev ? `${prev}${figHtml}` : figHtml));
    }
  };

  const visibleCategories = categoryList.filter((c) => {
    if (categoryTab === 'selected' && !selectedCategories.includes(c.name)) return false;
    if (categorySearch.trim()) {
      return c.name.toLowerCase().includes(categorySearch.trim().toLowerCase());
    }
    return true;
  });

  return (
    <div className="w-full space-y-3 text-slate-800">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push('/dashboard/blogs')}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50"
          >
            <ArrowLeft size={13} />
            <span>Back</span>
          </button>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            {isEdit || slugOrId ? 'Edit Yoga Blog' : 'Add a New Yoga Blog'}
          </h2>
        </div>
      </div>

      {toastMsg && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-xs font-semibold ${
            toastMsg.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-rose-300 bg-rose-50 text-rose-800'
          }`}
        >
          {toastMsg.text}
        </div>
      )}

      {fetchingBlog ? (
        <div className="flex items-center justify-center gap-2 rounded border border-slate-300 bg-white py-20 text-xs text-slate-500">
          <Loader2 size={18} className="animate-spin text-[#2271b1]" />
          Loading Yoga blog workspace...
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Left Column: 9 cols */}
          <div className="space-y-3.5 lg:col-span-9">
            {/* Title Input */}
            <div className="space-y-1">
              <div
                className={`rounded border bg-white shadow-2xs ${
                  errors.title
                    ? 'border-rose-500 ring-2 ring-rose-500/20'
                    : 'border-slate-300 focus-within:border-[#2271b1]'
                }`}
              >
                <input
                  type="text"
                  value={title}
                  placeholder="Enter Yoga Blog Post Title Here"
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setTitle(nextTitle);
                    setErrors((prev) => ({ ...prev, title: '' }));
                    if (!metaTitle) setMetaTitle(nextTitle);
                    if (!isCustomSlug) {
                      setSlug(
                        nextTitle
                          .toLowerCase()
                          .trim()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '')
                      );
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-base font-semibold text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>
              {errors.title && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle size={13} />
                  <span>{errors.title}</span>
                </p>
              )}
            </div>

            {/* Permalink Bar */}
            <div className="space-y-1">
              <div
                className={`flex flex-wrap items-center gap-2 rounded border bg-white px-3.5 py-2 text-xs shadow-2xs ${
                  errors.slug ? 'border-rose-500' : 'border-slate-300'
                }`}
              >
                <span className="shrink-0 font-semibold text-slate-700">Permalink:</span>
                <span className="hidden font-mono text-slate-400 sm:inline">/blog/</span>
                <div className="flex min-w-[200px] flex-1 items-center gap-2">
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setIsCustomSlug(true);
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, '-')
                          .replace(/-+/g, '-')
                      );
                    }}
                    placeholder="yoga-practice-url-slug"
                    className="w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800 outline-none focus:border-[#2271b1] focus:bg-white"
                  />
                  {slug && (
                    <button
                      type="button"
                      onClick={() => window.open(`/blog/${slug}`, '_blank')}
                      className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#2271b1] hover:underline"
                    >
                      <span>View</span>
                      <ExternalLink size={12} />
                    </button>
                  )}
                </div>
              </div>
              {errors.slug && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle size={13} />
                  <span>{errors.slug}</span>
                </p>
              )}
            </div>

            {/* Excerpt */}
            <div className="rounded border border-slate-300 bg-white p-3 shadow-2xs">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Summary Excerpt (Shown on Journal cards)
              </label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Write a 1–2 sentence calming summary of what practitioners will learn..."
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
              />
            </div>

            {/* Rich Article Content Editor */}
            <div className="space-y-1">
              <RichBlogEditor
                value={content}
                hasError={Boolean(errors.content)}
                onOpenMediaModal={() => {
                  setMediaModalTarget('editor');
                  setShowMediaModal(true);
                }}
                onChange={(html) => {
                  setContent(html);
                  setErrors((prev) => ({ ...prev, content: '' }));
                }}
              />
              {errors.content && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle size={13} />
                  <span>{errors.content}</span>
                </p>
              )}
            </div>

            {/* Yoga Practice Blueprint (Domain-specific structured inputs) */}
            <div className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-2xs">
              <div
                onClick={() => setCollapseYoga((c) => !c)}
                className="flex cursor-pointer items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-3.5 py-2.5 hover:bg-slate-100"
              >
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-emerald-700" />
                  <h3 className="text-xs font-bold text-slate-800">
                    Yoga Practice Details (Asana, Sanskrit, Props &amp; Safety)
                  </h3>
                </div>
                {collapseYoga ? <Plus size={14} /> : <Minus size={14} />}
              </div>

              {!collapseYoga && (
                <div className="grid gap-3 p-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">Yoga Style</span>
                    <input
                      type="text"
                      value={yogaStyle}
                      onChange={(e) => setYogaStyle(e.target.value)}
                      placeholder="Hatha Yoga / Pranayama"
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">Practice Level</span>
                    <select
                      value={practiceLevel}
                      onChange={(e) =>
                        setPracticeLevel(e.target.value as (typeof DEFAULT_LEVELS)[number])
                      }
                      className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    >
                      {DEFAULT_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Practice Duration (mins)
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={240}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Best Time to Practice
                    </span>
                    <input
                      type="text"
                      value={bestTimeToPractice}
                      onChange={(e) => setBestTimeToPractice(e.target.value)}
                      placeholder="Early Morning · Empty Stomach"
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Sanskrit Name / Lineage Term
                    </span>
                    <input
                      type="text"
                      value={sanskritTerm}
                      onChange={(e) => setSanskritTerm(e.target.value)}
                      placeholder="e.g. Nāḍī Śodhana · Alternate Nostril Purification"
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Target Focus Areas (comma-separated)
                    </span>
                    <input
                      type="text"
                      value={targetFocusText}
                      onChange={(e) => setTargetFocusText(e.target.value)}
                      placeholder="Thoracic Spine, Breath Regulation, Balance"
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Props Required (comma-separated)
                    </span>
                    <input
                      type="text"
                      value={propsText}
                      onChange={(e) => setPropsText(e.target.value)}
                      placeholder="Yoga Mat, Wooden Blocks"
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-2 lg:col-span-3">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Key Practice Benefits (one benefit per line)
                    </span>
                    <textarea
                      rows={3}
                      value={benefitsText}
                      onChange={(e) => setBenefitsText(e.target.value)}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-2 lg:col-span-3">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Safety Precautions &amp; Contraindications
                    </span>
                    <textarea
                      rows={2}
                      value={precautions}
                      onChange={(e) => setPrecautions(e.target.value)}
                      placeholder="Guidance for knee sensitivity, pregnancy, or high blood pressure..."
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Structured FAQ Builder */}
            <FaqBuilder faqs={faqs} onChange={setFaqs} />

            {/* SEO Tags Accordion */}
            <div
              className={`overflow-hidden rounded-lg border bg-white shadow-2xs ${
                errors.metaTitle || errors.metaDescription
                  ? 'border-rose-500 ring-2 ring-rose-500/20'
                  : 'border-slate-300'
              }`}
            >
              <div
                onClick={() => setCollapseSeo((c) => !c)}
                className="flex cursor-pointer items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-3.5 py-2.5 hover:bg-slate-100"
              >
                <span className="text-xs font-bold text-slate-800">
                  SEO Metadata &amp; Search Snippet Preview
                </span>
                {collapseSeo ? <Plus size={14} /> : <Minus size={14} />}
              </div>

              {!collapseSeo && (
                <div className="space-y-3 p-3.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={allowIndexing}
                      onChange={(e) => setAllowIndexing(e.target.checked)}
                      className="rounded border-slate-300 text-[#2271b1]"
                    />
                    <span>Allow Search Engine Indexing (index, follow)</span>
                  </label>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Meta Title <span className="text-rose-500">*</span>{' '}
                      <span className="font-normal text-slate-400">({metaTitle.length}/60)</span>
                    </label>
                    <input
                      type="text"
                      value={metaTitle}
                      onChange={(e) => {
                        setMetaTitle(e.target.value);
                        setErrors((prev) => ({ ...prev, metaTitle: '' }));
                      }}
                      placeholder="Enter SEO Meta Title"
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                    {errors.metaTitle && (
                      <p className="text-xs text-rose-600">{errors.metaTitle}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Meta Keywords
                    </label>
                    <input
                      type="text"
                      value={metaKeywords}
                      onChange={(e) => setMetaKeywords(e.target.value)}
                      placeholder="pranayama, rishikesh yoga, breathing exercises"
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Meta Description <span className="text-rose-500">*</span>{' '}
                      <span className="font-normal text-slate-400">
                        ({metaDescription.length}/160)
                      </span>
                    </label>
                    <textarea
                      rows={3}
                      value={metaDescription}
                      onChange={(e) => {
                        setMetaDescription(e.target.value);
                        setErrors((prev) => ({ ...prev, metaDescription: '' }));
                      }}
                      placeholder="Concise search engine summary..."
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    />
                    {errors.metaDescription && (
                      <p className="text-xs text-rose-600">{errors.metaDescription}</p>
                    )}
                  </div>

                  {/* Live Google SERP Preview */}
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Google Search Preview
                    </p>
                    <p className="mt-1 truncate text-xs text-emerald-700">
                      tejyog.com &rsaquo; blog &rsaquo; {slug || 'your-yoga-article'}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-[#1a0dab]">
                      {metaTitle || title || 'TejYog Practice Guide'}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                      {metaDescription ||
                        excerpt ||
                        'Live guided yoga, meditation, and Rishikesh breathwork insights.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar Panels: 3 cols */}
          <div className="space-y-3.5 lg:col-span-3">
            {/* Panel 1: Publish */}
            <div className="rounded border border-slate-300 bg-white shadow-2xs">
              <div
                onClick={() => setCollapsePublish((c) => !c)}
                className="flex cursor-pointer items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-3.5 py-2 hover:bg-slate-100"
              >
                <span className="text-xs font-bold text-slate-800">Publish</span>
                {collapsePublish ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
              </div>

              {!collapsePublish && (
                <div className="space-y-3 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleSave('draft')}
                      className="rounded border border-[#2271b1] bg-white px-3 py-1 text-xs text-[#2271b1] hover:bg-blue-50 disabled:opacity-50"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (slug) window.open(`/blog/${slug}`, '_blank');
                      }}
                      disabled={!slug}
                      className="rounded border border-slate-300 bg-white px-3 py-1 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-45"
                    >
                      Preview
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                    <span>Status:</span>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as 'publish' | 'draft' | 'pending' | 'trash')
                      }
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                    >
                      <option value="publish">Published</option>
                      <option value="pending">Pending Review</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="rounded border-slate-300 text-[#2271b1]"
                    />
                    <span className="font-medium">Highlight as Featured Story</span>
                  </label>

                  <div className="flex justify-end border-t border-slate-200 pt-2.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleSave(status)}
                      className="rounded bg-[#28a745] px-4 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-[#218838] disabled:opacity-50"
                    >
                      {submitting
                        ? 'Saving...'
                        : isEdit || slugOrId
                          ? 'Update Blog'
                          : 'Publish Blog'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Panel 2: Featured Image (Media Gallery Reference) */}
            <div className="rounded border border-slate-300 bg-white shadow-2xs">
              <div
                onClick={() => setCollapseFeatured((c) => !c)}
                className="flex cursor-pointer items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-3.5 py-2 hover:bg-slate-100"
              >
                <span className="text-xs font-bold text-slate-800">Featured Image</span>
                {collapseFeatured ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
              </div>

              {!collapseFeatured && (
                <div className="space-y-2 p-3">
                  {featuredMedia ? (
                    <>
                      <div className="relative h-36 w-full overflow-hidden rounded border border-slate-200 bg-slate-100">
                        <img
                          src={resolveMediaUrl(featuredMedia)}
                          alt={featuredMedia.alt || featuredMedia.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="truncate text-[11px] font-medium text-slate-600">
                        {featuredMedia.name} ({featuredMedia.sizeLabel})
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setMediaModalTarget('featured');
                            setShowMediaModal(true);
                          }}
                          className="font-medium text-[#2271b1] hover:underline"
                        >
                          Replace Image
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeaturedMedia(null)}
                          className="text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMediaModalTarget('featured');
                        setShowMediaModal(true);
                      }}
                      className="flex w-full flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-slate-300 bg-slate-50/70 py-5 text-xs font-semibold text-[#2271b1] transition hover:border-[#2271b1] hover:bg-blue-50/40"
                    >
                      <ImageIcon size={20} />
                      <span>Set Featured Image</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Panel 3: Yoga Categories */}
            <div
              className={`rounded border bg-white shadow-2xs ${
                errors.categories ? 'border-rose-500 ring-2 ring-rose-500/20' : 'border-slate-300'
              }`}
            >
              <div
                onClick={() => setCollapseCategories((c) => !c)}
                className="flex cursor-pointer items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-3.5 py-2 hover:bg-slate-100"
              >
                <span className="text-xs font-bold text-slate-800">Yoga Categories</span>
                {collapseCategories ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
              </div>

              {!collapseCategories && (
                <div className="space-y-2.5 p-3">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setCategoryTab('all')}
                      className={`pb-0.5 font-medium ${
                        categoryTab === 'all'
                          ? 'border-b-2 border-slate-800 font-bold text-slate-900'
                          : 'text-slate-500'
                      }`}
                    >
                      All Categories
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategoryTab('selected')}
                      className={`pb-0.5 font-medium ${
                        categoryTab === 'selected'
                          ? 'border-b-2 border-slate-800 font-bold text-slate-900'
                          : 'text-slate-500'
                      }`}
                    >
                      Selected ({selectedCategories.length})
                    </button>
                  </div>

                  <div className="relative">
                    <Search
                      size={12}
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Filter categories..."
                      className="w-full rounded border border-slate-200 bg-slate-50 py-1 pl-7 pr-6 text-xs outline-none focus:border-[#2271b1] focus:bg-white"
                    />
                    {categorySearch && (
                      <button
                        type="button"
                        onClick={() => setCategorySearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>

                  <div className="max-h-48 space-y-1.5 overflow-y-auto rounded border border-slate-200 bg-slate-50/50 p-2">
                    {visibleCategories.map((cat) => (
                      <label
                        key={cat.id}
                        className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 hover:text-slate-900"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(cat.name)}
                          onChange={() => {
                            setErrors((prev) => ({ ...prev, categories: '' }));
                            setSelectedCategories((prev) =>
                              prev.includes(cat.name)
                                ? prev.filter((item) => item !== cat.name)
                                : [...prev, cat.name]
                            );
                          }}
                          className="rounded border-slate-300 text-[#2271b1]"
                        />
                        <span className="truncate">{cat.name}</span>
                      </label>
                    ))}
                  </div>

                  {!showAddCat ? (
                    <button
                      type="button"
                      onClick={() => setShowAddCat(true)}
                      className="text-xs font-medium text-[#2271b1] hover:underline"
                    >
                      + Add New Category
                    </button>
                  ) : (
                    <div className="space-y-1.5 border-t border-slate-100 pt-2">
                      <input
                        type="text"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="e.g. Ashtanga Vinyasa"
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs outline-none focus:border-[#2271b1]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleAddInlineCategory}
                          className="rounded bg-[#2271b1] px-2.5 py-0.5 text-xs font-medium text-white"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddCat(false);
                            setNewCatName('');
                          }}
                          className="text-xs text-slate-500 hover:underline"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Panel 4: Tags */}
            <div className="rounded border border-slate-300 bg-white shadow-2xs">
              <div
                onClick={() => setCollapseTags((c) => !c)}
                className="flex cursor-pointer items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-3.5 py-2 hover:bg-slate-100"
              >
                <span className="text-xs font-bold text-slate-800">Yoga Tags</span>
                {collapseTags ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
              </div>

              {!collapseTags && (
                <div className="space-y-2 p-3">
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="Breathwork, Flexibility, Back Care"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                  />
                  <p className="text-[11px] text-slate-400">Separate topic tags with commas.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <MediaGalleryModal
        isOpen={showMediaModal}
        onClose={() => setShowMediaModal(false)}
        onSelect={handleMediaSelected}
        targetType={mediaModalTarget}
      />
    </div>
  );
}

