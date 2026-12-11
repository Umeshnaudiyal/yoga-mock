'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  CheckCircle2,
  ExternalLink,
  Flame,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest, resolveMediaUrl, type MediaAsset } from '../../lib/backend-api';
import { formatCoursePrice, type OnlineCourse } from '../../lib/online-courses-data';
import type { PromoBanner } from '../../lib/promo-banners-data';
import { MediaGalleryModal } from './media-gallery-modal';

interface BannerFormState {
  title: string;
  subtitle: string;
  badgeText: string;
  mediaUrl: string;
  mobileMediaUrl: string;
  ctaLabel: string;
  ctaLink: string;
  linkedCourseSlug: string;
  priceLabel: string;
  originalPriceLabel: string;
  showCountdown: boolean;
  isActive: boolean;
  sortOrder: string;
}

const EMPTY_FORM: BannerFormState = {
  title: '',
  subtitle: '',
  badgeText: 'LIMITED OFFER · LIVE COHORT',
  mediaUrl: '/images/online-course-offer-desktop.gif',
  mobileMediaUrl: '/images/online-course-offer-mobile.gif',
  ctaLabel: 'Claim Offer Now',
  ctaLink: '/online-courses',
  linkedCourseSlug: '',
  priceLabel: '',
  originalPriceLabel: '',
  showCountdown: true,
  isActive: true,
  sortOrder: '0',
};

/** Studio CMS manager for dynamic homepage promo banners (supports animated GIFs and images). */
export function BannersAdminView() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [courses, setCourses] = useState<OnlineCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BannerFormState>(EMPTY_FORM);
  const [mediaModalTarget, setMediaModalTarget] = useState<'desktop' | 'mobile' | null>(null);

  const refreshBanners = useCallback(() => {
    if (!accessToken) return;
    apiRequest<{ banners: PromoBanner[] }>('/banners?all=true', { accessToken })
      .then((res) => {
        setBanners(res.data?.banners || []);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load promo banners.');
      })
      .finally(() => setLoading(false));
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;

    Promise.all([
      apiRequest<{ banners: PromoBanner[] }>('/banners?all=true', { accessToken }),
      apiRequest<{ courses: OnlineCourse[] }>('/courses?all=true', { accessToken }),
    ])
      .then(([bannerRes, courseRes]) => {
        if (cancelled) return;
        setBanners(bannerRes.data?.banners || []);
        setCourses(courseRes.data?.courses || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load banners.');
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
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (banner: PromoBanner) => {
    setEditingId(banner.id);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || '',
      badgeText: banner.badgeText || '',
      mediaUrl: banner.mediaUrl || '/images/online-course-offer-desktop.gif',
      mobileMediaUrl: banner.mobileMediaUrl || '',
      ctaLabel: banner.ctaLabel || 'Claim Offer Now',
      ctaLink: banner.ctaLink || '/online-courses',
      linkedCourseSlug: banner.linkedCourseSlug || '',
      priceLabel: banner.priceLabel || '',
      originalPriceLabel: banner.originalPriceLabel || '',
      showCountdown: banner.showCountdown !== false,
      isActive: banner.isActive !== false,
      sortOrder: String(banner.sortOrder ?? 0),
    });
    setError(null);
    setModalOpen(true);
  };

  const handleLinkCourse = (slug: string) => {
    const matched = courses.find((c) => c.slug === slug);
    if (!matched) {
      setForm((cur) => ({ ...cur, linkedCourseSlug: '' }));
      return;
    }

    setForm((cur) => ({
      ...cur,
      linkedCourseSlug: matched.slug,
      ctaLink: `/online-courses/${matched.slug}`,
      priceLabel: formatCoursePrice(matched.price, matched.currency),
      originalPriceLabel:
        matched.originalPrice > matched.price
          ? formatCoursePrice(matched.originalPrice, matched.currency)
          : '',
      title: cur.title.trim() ? cur.title : matched.title,
      subtitle: cur.subtitle.trim() ? cur.subtitle : matched.summary || matched.subtitle,
    }));
  };

  const handleMediaSelect = (media: MediaAsset) => {
    const resolved = media.file || media.path;
    if (mediaModalTarget === 'mobile') {
      setForm((cur) => ({ ...cur, mobileMediaUrl: resolved }));
    } else {
      setForm((cur) => ({ ...cur, mediaUrl: resolved }));
    }
    setMediaModalTarget(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    if (!form.title.trim()) {
      setError('Banner title is required.');
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        badgeText: form.badgeText.trim(),
        mediaUrl: form.mediaUrl.trim() || '/images/online-course-offer-desktop.gif',
        mobileMediaUrl: form.mobileMediaUrl.trim(),
        ctaLabel: form.ctaLabel.trim() || 'Claim Offer Now',
        ctaLink: form.ctaLink.trim() || '/online-courses',
        linkedCourseSlug: form.linkedCourseSlug.trim(),
        priceLabel: form.priceLabel.trim(),
        originalPriceLabel: form.originalPriceLabel.trim(),
        showCountdown: form.showCountdown,
        isActive: form.isActive,
        sortOrder: Number(form.sortOrder || 0),
      };

      if (editingId) {
        await apiRequest<{ banner: PromoBanner }>(`/banners/${editingId}`, {
          method: 'PUT',
          accessToken,
          body: payload,
        });
        setNotice('Promo banner updated.');
      } else {
        await apiRequest<{ banner: PromoBanner }>('/banners', {
          method: 'POST',
          accessToken,
          body: payload,
        });
        setNotice('Promo banner created.');
      }

      setModalOpen(false);
      refreshBanners();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save promo banner.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (banner: PromoBanner) => {
    if (!accessToken) return;
    try {
      await apiRequest(`/banners/${banner.id}`, {
        method: 'PUT',
        accessToken,
        body: {
          title: banner.title,
          subtitle: banner.subtitle,
          badgeText: banner.badgeText,
          mediaUrl: banner.mediaUrl,
          mobileMediaUrl: banner.mobileMediaUrl || '',
          ctaLabel: banner.ctaLabel,
          ctaLink: banner.ctaLink,
          linkedCourseSlug: banner.linkedCourseSlug,
          priceLabel: banner.priceLabel,
          originalPriceLabel: banner.originalPriceLabel,
          showCountdown: banner.showCountdown,
          isActive: !banner.isActive,
          sortOrder: banner.sortOrder,
        },
      });
      refreshBanners();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update banner status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!accessToken || !window.confirm('Delete this promo banner permanently?')) return;
    try {
      await apiRequest(`/banners/${id}`, { method: 'DELETE', accessToken });
      setNotice('Promo banner deleted.');
      refreshBanners();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete banner.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage/20 bg-white px-5 py-4 shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest">
            Homepage Offer Banners &amp; GIFs
          </p>
          <p className="mt-0.5 text-xs text-ink/60">
            Active banners rotate live on the homepage right above Online Courses. Supports `.gif`, `.webp`, `.png`, and `.jpg` up to 4 MB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sage/25 bg-[#f7f5ee] px-3.5 py-2 text-xs font-semibold text-forest transition hover:bg-sage-pale/50"
          >
            <ExternalLink size={13} />
            <span>View Homepage</span>
          </a>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#13251d]"
          >
            <Plus size={14} />
            <span>Add Promo Banner / GIF</span>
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

      {/* Banners Table / Cards */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-sage/20 bg-white py-16">
          <Loader2 size={24} className="animate-spin text-forest" />
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sage/30 bg-white p-10 text-center">
          <Sparkles size={26} className="mx-auto text-coral" />
          <h3 className="mt-2 font-display text-lg font-bold text-ink">No promo banners yet</h3>
          <p className="mt-1 text-xs text-ink/60">
            Create your first animated GIF or course price-drop banner for the homepage.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-xs font-bold text-white"
          >
            <Plus size={14} />
            <span>Create Promo Banner</span>
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-sage/20 bg-white shadow-[0_6px_22px_rgba(35,59,48,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-sage/15 bg-[#f7f5ee] text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/65">
                <tr>
                  <th className="px-4 py-3.5">Banner / GIF</th>
                  <th className="px-4 py-3.5">Offer Headline</th>
                  <th className="px-4 py-3.5">Price Callout</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage/10">
                {banners.map((banner) => {
                  const mediaSrc = resolveMediaUrl(banner.mediaUrl, '/images/hero-ritesh.webp');
                  const isGif = /\.gif(\?.*)?$/i.test(mediaSrc);

                  return (
                    <tr key={banner.id} className="hover:bg-[#fbfaf6]">
                      <td className="px-4 py-3">
                        <div className="relative h-14 w-24 overflow-hidden rounded-lg border border-sage/20 bg-[#ebe5d5]">
                          <img
                            src={mediaSrc}
                            alt={banner.title}
                            className="h-full w-full object-cover"
                          />
                          {isGif && (
                            <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
                              GIF
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        {banner.badgeText && (
                          <span className="inline-flex items-center gap-1 rounded bg-coral/12 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-coral">
                            <Flame size={9} />
                            {banner.badgeText}
                          </span>
                        )}
                        <p className="mt-1 font-display text-sm font-bold text-ink">
                          {banner.title}
                        </p>
                        <p className="line-clamp-1 max-w-sm text-[11px] text-ink/60">
                          {banner.ctaLink}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        {banner.priceLabel ? (
                          <div>
                            <span className="font-display text-sm font-extrabold text-forest">
                              {banner.priceLabel}
                            </span>
                            {banner.originalPriceLabel && (
                              <span className="ml-1.5 text-[11px] text-ink/45 line-through">
                                {banner.originalPriceLabel}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-ink/45">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(banner)}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] transition ${
                            banner.isActive
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {banner.isActive ? 'Live on Home' : 'Paused'}
                        </button>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(banner)}
                            className="inline-flex items-center gap-1 rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-forest hover:bg-sage-pale/40"
                          >
                            <Pencil size={12} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(banner.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Banner Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-sage/20 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-sage/15 pb-3.5">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  {editingId ? 'Edit Promo Banner' : 'Create Promo Banner / GIF'}
                </h2>
                <p className="text-xs text-ink/60">
                  Link an online course for automatic price-drop fill or upload an animated GIF from Media Gallery.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-ink/60 hover:bg-sage-pale/40"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {/* Quick Course Linker */}
              <div className="rounded-xl border border-sage/20 bg-[#f7f5ee] p-3.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-forest">
                    Quick-Link to Online Course (Optional)
                  </span>
                  <select
                    value={form.linkedCourseSlug}
                    onChange={(e) => handleLinkCourse(e.target.value)}
                    className="w-full rounded-xl border border-sage/25 bg-white px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                  >
                    <option value="">-- Custom Banner / No Course Linked --</option>
                    {courses.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.title} ({formatCoursePrice(c.price, c.currency)})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-semibold text-ink/75">Banner Headline *</span>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="New Year Hatha Cohort — Price Drop Offer"
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3.5 py-2.5 text-xs font-semibold text-ink outline-none focus:border-forest focus:bg-white"
                  />
                </label>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-semibold text-ink/75">Subtitle / Description</span>
                  <textarea
                    rows={2}
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="Limited seats open for live interactive Zoom sessions with replay access."
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3.5 py-2 text-xs text-ink outline-none focus:border-forest focus:bg-white"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink/75">Top Offer Badge</span>
                  <input
                    type="text"
                    value={form.badgeText}
                    onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                    placeholder="NOW OR NEVER · PRICE DROP"
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink/75">Sort Order</span>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink/75">Offer Price Label</span>
                  <input
                    type="text"
                    value={form.priceLabel}
                    onChange={(e) => setForm({ ...form, priceLabel: e.target.value })}
                    placeholder="₹2,499"
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs font-bold text-forest outline-none focus:border-forest"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink/75">Original Strikethrough Price</span>
                  <input
                    type="text"
                    value={form.originalPriceLabel}
                    onChange={(e) => setForm({ ...form, originalPriceLabel: e.target.value })}
                    placeholder="₹3,999"
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink/75">CTA Button Label</span>
                  <input
                    type="text"
                    value={form.ctaLabel}
                    onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs font-semibold text-ink outline-none focus:border-forest"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-ink/75">CTA Destination Link</span>
                  <input
                    type="text"
                    value={form.ctaLink}
                    onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                    placeholder="/online-courses"
                    className="w-full rounded-xl border border-sage/25 bg-[#fbfaf6] px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                </label>
              </div>

              {/* Desktop & Mobile GIF / Image Pickers */}
              <div className="space-y-3 rounded-xl border border-sage/20 bg-[#fbfaf6] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">
                    1. Desktop Banner Image or GIF (Recommended 1440×400)
                  </span>
                  <button
                    type="button"
                    onClick={() => setMediaModalTarget('desktop')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-forest/25 bg-white px-3 py-1.5 text-[11px] font-bold text-forest hover:bg-sage-pale/40"
                  >
                    <ImagePlus size={13} />
                    <span>Upload / Choose Desktop GIF</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
                  <div className="overflow-hidden rounded-lg border border-sage/20 bg-[#ebe5d5] sm:col-span-5">
                    <img
                      src={resolveMediaUrl(form.mediaUrl, '/images/online-course-offer-desktop.gif')}
                      alt="Desktop banner preview"
                      className="aspect-[16/6] w-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <input
                      type="text"
                      value={form.mediaUrl}
                      onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
                      placeholder="/images/online-course-offer-desktop.gif"
                      className="w-full rounded-xl border border-sage/25 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                    />
                    <p className="mt-1 text-[11px] text-ink/55">
                      Shown on tablet &amp; desktop screens. Supports `.gif` up to 4 MB.
                    </p>
                  </div>
                </div>

                <div className="border-t border-sage/15 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink">
                      2. Mobile Banner Image or GIF (Optional · Recommended 800×440)
                    </span>
                    <button
                      type="button"
                      onClick={() => setMediaModalTarget('mobile')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-forest/25 bg-white px-3 py-1.5 text-[11px] font-bold text-forest hover:bg-sage-pale/40"
                    >
                      <ImagePlus size={13} />
                      <span>Upload / Choose Mobile GIF</span>
                    </button>
                  </div>

                  <div className="mt-2 grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
                    <div className="overflow-hidden rounded-lg border border-sage/20 bg-[#ebe5d5] sm:col-span-5">
                      <img
                        src={resolveMediaUrl(
                          form.mobileMediaUrl || form.mediaUrl,
                          '/images/online-course-offer-mobile.gif'
                        )}
                        alt="Mobile banner preview"
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <input
                        type="text"
                        value={form.mobileMediaUrl}
                        onChange={(e) => setForm({ ...form, mobileMediaUrl: e.target.value })}
                        placeholder="Optional — falls back to desktop banner if blank"
                        className="w-full rounded-xl border border-sage/25 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                      />
                      <p className="mt-1 text-[11px] text-ink/55">
                        Dedicated mobile creative for phones (&lt; 768px).
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-sage/20 bg-[#faf8f2] px-3.5 py-2.5">
                  <span className="text-xs font-bold text-ink">Show Midnight Countdown</span>
                  <input
                    type="checkbox"
                    checked={form.showCountdown}
                    onChange={(e) => setForm({ ...form, showCountdown: e.target.checked })}
                    className="h-4 w-4 rounded border-sage/30"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-sage/20 bg-[#faf8f2] px-3.5 py-2.5">
                  <span className="text-xs font-bold text-ink">Active on Homepage</span>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="h-4 w-4 rounded border-sage/30"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-sage/15 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-sage/25 px-4 py-2 text-xs font-semibold text-ink/70 hover:bg-sage-pale/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#13251d] disabled:opacity-60"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  <span>{editingId ? 'Save Changes' : 'Publish Banner'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaGalleryModal
        isOpen={mediaModalTarget !== null}
        onClose={() => setMediaModalTarget(null)}
        onSelect={handleMediaSelect}
      />
    </div>
  );
}

