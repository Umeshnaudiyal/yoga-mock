'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Flame,
  Layers,
  Share2,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { BlogFaqItem, YogaBlogPost } from '../lib/backend-api';

/** GPU-composited scroll progress bar pinned gently to the top edge on article pages. */
export function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const next = Math.min(1, Math.max(0, window.scrollY / docHeight));
      setProgress(next);
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-sage/10"
    >
      <div
        className="h-full w-full origin-left bg-gradient-to-r from-forest via-sage to-coral transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/** Mobile-only compact expandable bar putting Level, Duration, Timing & Snapshot one tap away below the featured image. */
export function MobilePracticeQuickBar({
  yogaDetails,
  insideMeta = false,
}: {
  yogaDetails: YogaBlogPost['yogaDetails'];
  insideMeta?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={
        insideMeta
          ? 'mt-2.5 border-t border-sage/12 pt-2.5'
          : 'border-b border-sage/15 bg-[#f7f4ec] lg:hidden'
      }
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className={`flex w-full items-center justify-between gap-2 text-left transition ${
          insideMeta ? 'py-0.5' : 'px-4 py-2.5 active:bg-sage-pale/50'
        }`}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px]">
          <span className="inline-flex items-center gap-1 font-bold text-forest">
            <Sparkles size={12} className="text-coral" />
            {yogaDetails.yogaStyle}
          </span>
          <span className="text-ink/30">·</span>
          <span className="inline-flex items-center gap-1 font-semibold text-ink/75">
            <Layers size={11} className="text-sage" />
            {yogaDetails.practiceLevel}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-ink/75">
            <Flame size={11} className="text-sage" />
            {yogaDetails.durationMinutes} min
          </span>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-sage/25 bg-white px-2 py-1 text-[10.5px] font-bold text-forest">
          <span>{expanded ? 'Hide Specs' : 'Practice Specs'}</span>
          <ChevronDown
            size={12}
            className={`transition-transform duration-300 ${
              expanded ? 'rotate-180 text-coral' : ''
            }`}
          />
        </span>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`space-y-3 border-t border-sage/15 text-xs ${
              insideMeta ? 'mt-2.5 pt-3' : 'px-4 pb-4 pt-3'
            }`}
          >
            <div className="flex items-center gap-2 rounded-lg border border-sage/15 bg-white px-3 py-2">
              <Sun size={13} className="shrink-0 text-coral" />
              <span className="font-semibold text-ink/65">Best Time:</span>
              <span className="font-bold text-forest">{yogaDetails.bestTimeToPractice}</span>
            </div>

            {yogaDetails.targetFocus.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/50">
                  Target Focus
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {yogaDetails.targetFocus.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-sage/20 bg-white px-2 py-0.5 text-[11px] font-medium text-forest"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {yogaDetails.propsRequired.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/50">
                  Suggested Props
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {yogaDetails.propsRequired.map((prop) => (
                    <span
                      key={prop}
                      className="rounded-md border border-coral/25 bg-coral/10 px-2 py-0.5 text-[11px] font-medium text-[#98492e]"
                    >
                      {prop}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {yogaDetails.benefits.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/50">
                  Key Benefits
                </p>
                <ul className="mt-1.5 space-y-1">
                  {yogaDetails.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs leading-5 text-ink/75">
                      <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-700" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {yogaDetails.precautions && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-300/70 bg-amber-50/90 p-2.5 text-[11.5px] leading-5 text-amber-950">
                <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-700" />
                <p>
                  <strong>Safe Guidance:</strong> {yogaDetails.precautions}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Smoothly animated interactive FAQ accordion + Share Article URL button for SSR blog detail pages. */
export function BlogFaqAccordion({
  faqs,
  embedded = false,
}: {
  faqs: BlogFaqItem[];
  embedded?: boolean;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  if (!faqs || faqs.length === 0) return null;

  return (
    <section
      className={
        embedded
          ? 'border-t border-sage/15 pt-6 sm:pt-7'
          : 'rounded-xl border border-sage/20 bg-white p-4 shadow-[0_12px_32px_rgba(35,59,48,0.05)] sm:rounded-2xl sm:p-7'
      }
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
        Student Questions
      </p>
      <h2 className="mt-1 font-display text-lg font-bold tracking-[-0.02em] text-ink sm:text-2xl">
        Frequently Asked Practice Questions
      </h2>

      <div className="mt-3 divide-y divide-sage/15">
        {faqs.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={idx} className="py-3">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-3 text-left text-[13.5px] font-semibold text-ink transition hover:text-forest sm:text-sm"
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={16}
                  className={`shrink-0 text-sage transition-transform duration-300 ease-out ${
                    open ? 'rotate-180 text-coral' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="pt-2.5 text-[13.5px] leading-6 text-ink/75 sm:text-sm">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function CopyArticleLinkButton({
  title,
  compact = false,
}: {
  title: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof window === 'undefined') return;
    if (navigator.share) {
      void navigator.share({ title, url: window.location.href }).catch(() => null);
      return;
    }
    void navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 border border-sage/25 bg-white font-semibold text-forest shadow-2xs transition hover:border-forest active:scale-[0.98] ${
        compact
          ? 'rounded-md px-2.5 py-1 text-[11px]'
          : 'rounded-lg px-3 py-1.5 text-xs sm:rounded-full'
      }`}
    >
      {copied ? <Check size={12} className="text-emerald-600" /> : <Share2 size={12} />}
      <span>{copied ? 'Copied' : compact ? 'Share' : 'Share Guide'}</span>
    </button>
  );
}
