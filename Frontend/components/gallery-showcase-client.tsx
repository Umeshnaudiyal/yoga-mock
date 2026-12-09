'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Search, SlidersHorizontal, X } from 'lucide-react';
import { resolveMediaUrl, type MediaAsset } from '../lib/backend-api';
import { Reveal } from './reveal';

/** Cleanly format raw uppercase chapter metadata (e.g. "CHAPTER 01 · GANGA DAWN SADHANA") into crisp filter labels. */
function formatChapterLabel(raw: string): string {
  const cleaned = raw.replace(/^chapter\s*\d*\s*[·:\-\u2014|\/]*\s*/i, '').trim();
  const base = cleaned || raw.trim();
  return base
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/** Editorial alternating 7/5 & 5/7 asymmetric gallery grid matching clean print-archive design. */
export function GalleryShowcaseClient({ items }: { items: MediaAsset[] }) {
  const [activeChapter, setActiveChapter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [draftChapter, setDraftChapter] = useState<string>('all');
  const [draftSearch, setDraftSearch] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const openMobileFilters = () => {
    setDraftChapter(activeChapter);
    setDraftSearch(searchQuery);
    setMobileFilterOpen(true);
  };

  const applyMobileFilters = () => {
    setActiveChapter(draftChapter);
    setSearchQuery(draftSearch);
    setMobileFilterOpen(false);
  };

  const resetAllFilters = () => {
    setActiveChapter('all');
    setSearchQuery('');
    setDraftChapter('all');
    setDraftSearch('');
    setMobileFilterOpen(false);
  };

  const activeFilterCount = (activeChapter !== 'all' ? 1 : 0) + (searchQuery.trim() ? 1 : 0);

  const chapterCounts = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((item) => {
      const ch = item.gallerySubtitle?.trim();
      if (ch) counts.set(ch, (counts.get(ch) || 0) + 1);
    });
    return Array.from(counts.entries());
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesChapter =
        activeChapter === 'all' || (item.gallerySubtitle || '').trim() === activeChapter;
      if (!matchesChapter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.caption || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.gallerySubtitle || '').toLowerCase().includes(q)
      );
    });
  }, [activeChapter, items, searchQuery]);

  // Group into pairs so every row alternates 7/5 and 5/7 columns cleanly
  const pairedRows = useMemo(() => {
    const rows: MediaAsset[][] = [];
    for (let i = 0; i < filteredItems.length; i += 2) {
      rows.push(filteredItems.slice(i, i + 2));
    }
    return rows;
  }, [filteredItems]);

  const activeLightboxItem =
    lightboxIndex !== null && filteredItems[lightboxIndex] ? filteredItems[lightboxIndex] : null;

  const stepLightbox = useCallback(
    (delta: 1 | -1) => {
      if (filteredItems.length <= 1) return;
      setLightboxIndex((cur) => {
        if (cur === null) return 0;
        return (cur + delta + filteredItems.length) % filteredItems.length;
      });
    },
    [filteredItems.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, stepLightbox]);

  return (
    <section className="bg-[#eee9dd] px-3 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-20 lg:px-0 lg:pt-22">
      <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        {/* Clean Editorial Index Header */}
        <div className="flex flex-col gap-3 border-b border-ink/12 pb-3.5 sm:flex-row sm:items-end sm:justify-between sm:pb-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-forest">
                Archive &amp; Visual Index
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-ink sm:mt-1.5 sm:text-4xl lg:text-[44px]">
                Sanctuary Gallery &amp; Practice
              </h1>
            </div>

            <Link
              href="/#sanctuary-book-gallery"
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-ink/15 bg-white/85 px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-forest transition hover:border-forest hover:bg-forest hover:text-white sm:hidden"
            >
              <ArrowLeft size={12} />
              <span>Book</span>
            </Link>
          </div>

          <Link
            href="/#sanctuary-book-gallery"
            className="hidden shrink-0 items-center gap-1.5 rounded-md border border-ink/15 bg-white/85 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-forest transition hover:border-forest hover:bg-forest hover:text-white sm:inline-flex"
          >
            <ArrowLeft size={13} />
            <span>Back to Book View</span>
          </Link>
        </div>

        {/* Mobile Filter Trigger Bar (< md) */}
        <div className="mt-4 flex items-center gap-2.5 md:hidden">
          <button
            type="button"
            onClick={openMobileFilters}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-xs font-bold text-ink shadow-2xs transition active:scale-95"
          >
            <SlidersHorizontal size={14} className="text-forest" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <label className="relative flex min-w-0 flex-1 items-center">
            <Search size={14} className="pointer-events-none absolute left-3 text-ink/45" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search moments..."
              className="w-full rounded-lg border border-ink/15 bg-white py-2 pl-9 pr-3 text-base text-ink outline-none placeholder:text-ink/45 focus:border-forest"
            />
          </label>
        </div>

        {/* Desktop Aligned Filter Bar (md+) */}
        <div className="mt-4 hidden items-center justify-between gap-3 rounded-lg border border-ink/10 bg-[#f8f6ef] px-3 py-2 shadow-[0_4px_14px_rgba(24,43,34,0.04)] md:flex">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveChapter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                activeChapter === 'all'
                  ? 'bg-forest text-white shadow-2xs'
                  : 'text-ink/70 hover:bg-white hover:text-forest'
              }`}
            >
              All <span className="opacity-70">({items.length})</span>
            </button>

            {chapterCounts.map(([chapter, count]) => (
              <button
                key={chapter}
                type="button"
                onClick={() => setActiveChapter(chapter)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  activeChapter === chapter
                    ? 'bg-forest font-semibold text-white shadow-2xs'
                    : 'text-ink/70 hover:bg-white hover:text-forest'
                }`}
              >
                {formatChapterLabel(chapter)}{' '}
                <span className="opacity-65">({count})</span>
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <label className="relative flex w-56 items-center">
              <Search size={13} className="pointer-events-none absolute left-3 text-ink/45" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search moments, poses..."
                className="w-full rounded-md border border-ink/15 bg-white py-1.5 pl-8 pr-3 text-xs text-ink outline-none transition placeholder:text-ink/40 focus:border-forest"
              />
            </label>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="rounded-md border border-ink/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink/70 transition hover:border-coral hover:text-coral"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Alternating 7/5 & 5/7 Asymmetric Editorial Photo Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-xl border border-ink/15 bg-white/50 p-10 text-center sm:mt-14 sm:p-12">
            <p className="font-display text-xl font-semibold text-ink">No matching photographs</p>
            <p className="mt-1.5 text-sm text-ink/60">
              Try clearing your filter or search keyword.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-8 sm:mt-6 sm:space-y-12">
            {pairedRows.map((row, rowIdx) => {
              const evenRow = rowIdx % 2 === 0;
              return (
                <div
                  key={`row-${rowIdx}`}
                  className="grid grid-cols-1 gap-x-8 gap-y-9 md:grid-cols-12 md:gap-y-12"
                >
                  {row.map((item, colIdx) => {
                    const globalIdx = rowIdx * 2 + colIdx;
                    const isWide =
                      row.length === 1 ? true : evenRow ? colIdx === 0 : colIdx === 1;
                    const colSpanClass = isWide ? 'md:col-span-7' : 'md:col-span-5';
                    const mobileAspect = globalIdx % 2 === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]';
                    const src = resolveMediaUrl(item);

                    return (
                      <Reveal
                        key={item.id || `${src}-${globalIdx}`}
                        delay={colIdx * 70}
                        className={colSpanClass}
                      >
                        <figure className="group flex flex-col">
                          <button
                            type="button"
                            onClick={() => setLightboxIndex(globalIdx)}
                            aria-label={`View ${item.name} in full size`}
                            className="relative block w-full overflow-hidden rounded-xl border border-ink/15 bg-[#dfdad0] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                          >
                            <img
                              src={src}
                              alt={item.alt || item.name}
                              loading="lazy"
                              decoding="async"
                              className={`w-full object-cover object-center transition duration-500 group-hover:scale-[1.025] md:aspect-auto ${mobileAspect} sm:h-[300px] lg:h-[340px]`}
                            />
                          </button>

                          <figcaption className="mt-3 sm:mt-4">
                            <p className="text-[10.5px] font-semibold tracking-wide text-forest sm:text-[11px]">
                              <span>{item.gallerySubtitle || 'Sanctuary Archive'}</span>
                              <span className="mx-1.5 text-ink/30 sm:mx-2">·</span>
                              <span className="text-ink/55">Rishikesh Lineage</span>
                            </p>

                            <h2 className="mt-1 font-display text-lg font-bold leading-snug tracking-[-0.02em] text-ink sm:mt-1.5 sm:text-[23px]">
                              <button
                                type="button"
                                onClick={() => setLightboxIndex(globalIdx)}
                                className="text-left transition hover:text-forest"
                              >
                                {item.name}
                              </button>
                            </h2>

                            <p className="mt-1.5 line-clamp-3 text-[13.5px] leading-relaxed text-ink/68 sm:mt-2 sm:text-sm">
                              {item.caption ||
                                item.description ||
                                item.alt ||
                                'Captured during live daily practice and traditional Vedic study in Rishikesh.'}
                            </p>

                            <button
                              type="button"
                              onClick={() => setLightboxIndex(globalIdx)}
                              className="mt-2.5 inline-flex items-center gap-1.5 py-1 text-xs font-bold text-ink transition hover:gap-2.5 hover:text-forest sm:mt-3"
                            >
                              <span>View Photograph</span>
                              <ArrowRight size={13} />
                            </button>
                          </figcaption>
                        </figure>
                      </Reveal>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Bottom-to-Top 80vh Filter Sheet (< md) */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter gallery"
          onClick={() => setMobileFilterOpen(false)}
          className="fixed inset-0 z-[125] flex items-end bg-black/50 md:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up flex h-[80vh] w-full flex-col overflow-hidden rounded-t-2xl bg-[#fbf9f4] shadow-2xl"
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-ink/20" />
            </div>

            <div className="flex items-center justify-between border-b border-ink/10 px-5 pb-3.5 pt-1">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">Filter Gallery</h2>
                <p className="text-xs text-ink/55">
                  Choose a chapter or search studio moments
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink/15 bg-white text-ink/70"
              >
                <X size={16} />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/55">
                  Search Keyword
                </p>
                <label className="relative mt-2 flex items-center">
                  <Search size={15} className="pointer-events-none absolute left-3 text-ink/45" />
                  <input
                    type="search"
                    value={draftSearch}
                    onChange={(e) => setDraftSearch(e.target.value)}
                    placeholder="Search posture, ganga, breath..."
                    className="w-full rounded-lg border border-ink/15 bg-white py-2.5 pl-9 pr-3 text-base text-ink outline-none focus:border-forest"
                  />
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/55">
                    Gallery Chapters
                  </p>
                  <span className="text-[11px] font-medium text-ink/50">
                    {chapterCounts.length + 1} options
                  </span>
                </div>

                <div className="mt-2.5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftChapter('all')}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold transition ${
                      draftChapter === 'all'
                        ? 'border-forest bg-forest text-white'
                        : 'border-ink/15 bg-white text-ink/80'
                    }`}
                  >
                    <span>All Moments ({items.length})</span>
                    {draftChapter === 'all' && <Check size={14} />}
                  </button>

                  {chapterCounts.map(([chapter, count]) => (
                    <button
                      key={chapter}
                      type="button"
                      onClick={() => setDraftChapter(chapter)}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold transition ${
                        draftChapter === chapter
                          ? 'border-forest bg-forest text-white'
                          : 'border-ink/15 bg-white text-ink/80'
                      }`}
                    >
                      <span>
                        {formatChapterLabel(chapter)} ({count})
                      </span>
                      {draftChapter === chapter && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-ink/10 bg-white px-5 py-3.5">
              <button
                type="button"
                onClick={resetAllFilters}
                className="rounded-lg border border-ink/20 bg-white px-4 py-2.5 text-xs font-bold text-ink"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={applyMobileFilters}
                className="flex-1 rounded-lg bg-forest py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Swipeable Clean Lightbox Modal */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.name}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#0f1d17]/94 p-2.5 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX;
              const diff = endX - touchStartX;
              if (Math.abs(diff) > 45) {
                stepLightbox(diff < 0 ? 1 : -1);
              }
              setTouchStartX(null);
            }}
            className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#16271f] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
              <div className="min-w-0">
                {activeLightboxItem.gallerySubtitle && (
                  <p className="truncate text-[9.5px] font-bold uppercase tracking-[0.16em] text-sand sm:text-[10px]">
                    {activeLightboxItem.gallerySubtitle}
                  </p>
                )}
                <h3 className="truncate font-display text-sm font-semibold sm:text-lg">
                  {activeLightboxItem.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black/50 p-2 sm:p-6">
              <img
                src={resolveMediaUrl(activeLightboxItem)}
                alt={activeLightboxItem.alt || activeLightboxItem.name}
                className="max-h-[58vh] w-auto rounded-lg object-contain sm:max-h-[65vh]"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md border border-white/25 bg-black/55 text-white transition hover:bg-forest sm:left-5 sm:flex"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md border border-white/25 bg-black/55 text-white transition hover:bg-forest sm:right-5 sm:flex"
                  >
                    <ArrowRight size={16} />
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-white/10 px-4 py-3 sm:px-6 sm:py-3.5">
              <p className="text-xs leading-relaxed text-white/80 sm:text-sm">
                {activeLightboxItem.caption ||
                  activeLightboxItem.description ||
                  activeLightboxItem.alt}
              </p>

              {filteredItems.length > 1 && lightboxIndex !== null && (
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 sm:hidden">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <ArrowLeft size={13} />
                    <span>Prev</span>
                  </button>
                  <span className="font-mono text-[11px] text-white/65">
                    {lightboxIndex + 1} / {filteredItems.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <span>Next</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
