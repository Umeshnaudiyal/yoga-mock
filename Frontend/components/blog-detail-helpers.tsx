'use client';

import { useEffect, useState } from 'react';
import { Check, ChevronDown, Share2 } from 'lucide-react';
import type { BlogFaqItem } from '../lib/backend-api';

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

/** Smoothly animated interactive FAQ accordion for SSR blog detail pages. */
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
          ? 'border-t border-sage/15 pt-4 sm:pt-5'
          : 'rounded-xl border border-sage/20 bg-white p-4 shadow-[0_12px_32px_rgba(35,59,48,0.05)] sm:rounded-2xl sm:p-7'
      }
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
        Student Questions
      </p>
      <h2 className="mt-0.5 font-display text-lg font-bold tracking-[-0.02em] text-ink sm:text-2xl">
        Frequently Asked Practice Questions
      </h2>

      <div className="mt-2 divide-y divide-sage/15">
        {faqs.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={idx} className="py-2.5 last:pb-0">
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
                  <p className="pt-2 text-[13.5px] leading-6 text-ink/75 sm:text-sm">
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

/** Tactile share / copy link button for articles. */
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
