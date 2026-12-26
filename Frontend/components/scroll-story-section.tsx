'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { isSiteLoading, SITE_LOADER_REVEAL_EVENT } from './site-loader';

const STATEMENT_WORDS = [
  { text: 'Yoga', accent: false },
  { text: 'for', accent: false },
  { text: 'every', accent: false },
  { text: 'age', accent: false },
  { text: 'and', accent: false },
  { text: 'every', accent: false },
  { text: 'body,', accent: false },
  { text: 'guided', accent: false },
  { text: 'live', accent: false },
  { text: 'by', accent: false },
  { text: 'experienced', accent: false },
  { text: 'teachers', accent: false },
  { text: 'and', accent: false },
  { text: 'shaped', accent: false },
  { text: 'around', accent: false },
  { text: 'your', accent: false },
  { text: 'goals,', accent: false },
  { text: 'so', accent: false },
  { text: 'each', accent: false },
  { text: 'practice', accent: false },
  { text: 'feels', accent: false },
  { text: 'safe,', accent: true },
  { text: 'effective', accent: true },
  { text: 'and', accent: true },
  { text: 'yours.', accent: true },
] as const;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

/**
 * Sticky scroll-driven philosophy section placed directly beneath the Hero curve:
 * - Pinned smoothly in the viewport so the user feels each step as they scroll.
 * - Left editorial statement enters upward and illuminates word-by-word (0.14 -> 1.0).
 * - Animated curvy SVG arrow draws across once the statement finishes highlighting.
 * - Right studio photo showcase and guidance glide upward into full spotlight clarity.
 */
export function ScrollStorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const leftStageRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const desktopShaftRef = useRef<SVGPathElement>(null);
  const desktopHeadRef = useRef<SVGPathElement>(null);
  const mobileShaftRef = useRef<SVGPathElement>(null);
  const mobileHeadRef = useRef<SVGPathElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const rightCopyRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastProgress = -1;
    const lastWordOpacity: string[] = [];

    const applyProgress = (rawProgress: number) => {
      const p = reducedMotion ? 1 : clamp01(rawProgress);
      if (Math.abs(p - lastProgress) < 0.001) return;
      lastProgress = p;
      const totalWords = STATEMENT_WORDS.length;

      // Subtle upward settle for the left editorial block as scroll enters (0 -> 0.16)
      const leftLiftT = smoothstep(p / 0.16);
      if (leftStageRef.current) {
        const liftY = (1 - leftLiftT) * 20;
        leftStageRef.current.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0)`;
      }

      // Phase 1 (0.04 -> 0.51): crisp sequential word-by-word illumination (~1 word window)
      for (let i = 0; i < totalWords; i += 1) {
        const wordEl = wordRefs.current[i];
        if (!wordEl) continue;

        const start = 0.04 + (i / totalWords) * 0.45;
        const end = start + 0.02;
        const t = smoothstep((p - start) / (end - start));
        const nextOpacity = (0.12 + 0.88 * t).toFixed(2);
        if (lastWordOpacity[i] !== nextOpacity) {
          lastWordOpacity[i] = nextOpacity;
          wordEl.style.opacity = nextOpacity;
        }
      }

      if (progressBarRef.current) {
        const barT = smoothstep((p - 0.05) / 0.47);
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, barT).toFixed(3)})`;
      }

      // Phase 2 (0.48 -> 0.72): organic curvy SVG arrow draws from left phrase to image
      const shaftT = smoothstep((p - 0.48) / 0.17);
      const headT = smoothstep((p - 0.63) / 0.09);

      const updateArrow = (shaft: SVGPathElement | null, head: SVGPathElement | null) => {
        if (shaft) {
          shaft.style.strokeDashoffset = (1 - shaftT).toFixed(4);
          shaft.style.opacity = (shaftT > 0.01 ? 1 : 0).toString();
        }
        if (head) {
          head.style.strokeDashoffset = (1 - headT).toFixed(4);
          head.style.opacity = (headT > 0.02 ? 1 : 0).toString();
        }
      };

      updateArrow(desktopShaftRef.current, desktopHeadRef.current);
      updateArrow(mobileShaftRef.current, mobileHeadRef.current);

      // Phase 3 (0.64 -> 0.96): right image & guidance finish right as sticky unpins cleanly
      const cardT = smoothstep((p - 0.64) / 0.28);
      if (rightCardRef.current) {
        const opacity = 0.24 + 0.76 * cardT;
        const translateY = (1 - cardT) * 16;
        const scale = 0.97 + 0.03 * cardT;
        rightCardRef.current.style.opacity = opacity.toFixed(3);
        rightCardRef.current.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }

      const copyT = smoothstep((p - 0.72) / 0.24);
      if (rightCopyRef.current) {
        const opacity = 0.22 + 0.78 * copyT;
        const translateY = (1 - copyT) * 10;
        rightCopyRef.current.style.opacity = opacity.toFixed(3);
        rightCopyRef.current.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      }
    };

    const measureAndPaint = () => {
      rafId = 0;
      if (reducedMotion) {
        applyProgress(1);
        return;
      }

      const rect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Skip DOM work completely when off-screen
      if (rect.bottom < -80 || rect.top > vh + 80) {
        return;
      }

      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) {
        const startY = vh * 0.88;
        const endY = vh * 0.18;
        applyProgress((startY - rect.top) / Math.max(startY - endY, 200));
        return;
      }

      if (stickyStageRef.current) {
        // Exact desktop unpin coordinate so completion aligns directly with unpinning (zero dead ticks)
        const startY = vh * 0.44;
        const unpinTop = 72 + stickyStageRef.current.offsetHeight - sectionEl.offsetHeight;
        const span = Math.max(startY - unpinTop, 220);
        applyProgress((startY - rect.top) / span);
      }
    };

    const schedulePaint = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(measureAndPaint);
    };

    measureAndPaint();

    const handleReveal = () => {
      schedulePaint();
    };

    if (isSiteLoading()) {
      window.addEventListener(SITE_LOADER_REVEAL_EVENT, handleReveal, { once: true });
    }

    window.addEventListener('scroll', schedulePaint, { passive: true });
    window.addEventListener('resize', schedulePaint, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener(SITE_LOADER_REVEAL_EVENT, handleReveal);
      window.removeEventListener('scroll', schedulePaint);
      window.removeEventListener('resize', schedulePaint);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Our guided yoga philosophy"
      className="relative bg-cream lg:min-h-[108vh]"
    >
      {/* Natural flow on mobile (zero sticky lag); concise sticky stage on desktop */}
      <div
        ref={stickyStageRef}
        className="relative px-4 pb-5 pt-4 sm:px-8 sm:pb-8 sm:pt-5 lg:sticky lg:top-[72px] lg:flex lg:min-h-[calc(100svh-72px)] lg:items-start lg:px-0 lg:pb-5 lg:pt-4"
      >
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <div className="relative grid items-start gap-2 sm:gap-5 lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-14">
            {/* Left column: original larger editorial scale + sticky scroll illumination + curvy arrow */}
            <div
              ref={leftStageRef}
              style={{ transform: 'translate3d(0, 28px, 0)' }}
              className="relative will-change-transform motion-reduce:!transform-none lg:col-span-6"
            >
              {/* <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-forest/12 bg-white/85 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-forest/80 shadow-xs sm:mb-5">
                <Sparkles size={12} className="text-coral" />
                Mindful Foundation
              </div> */}

              <h2 className="font-serif text-[clamp(1.6rem,4vw,3.55rem)] font-normal leading-[1.18] tracking-[-0.02em] text-forest sm:leading-[1.16]">
                {STATEMENT_WORDS.map((word, index) => (
                  <span
                    key={`${word.text}-${index}`}
                    ref={(el) => {
                      wordRefs.current[index] = el;
                    }}
                    style={{ opacity: 0.12 }}
                    className={`transition-opacity duration-150 ease-out motion-reduce:!opacity-100 ${word.accent ? 'italic text-coral' : 'text-forest'
                      }`}
                  >
                    {word.text}
                    {index < STATEMENT_WORDS.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </h2>

              <div className="mt-3 flex items-center gap-3 sm:mt-5">
                <div className="h-[2.5px] w-28 overflow-hidden rounded-full bg-forest/12 sm:w-32">
                  <div
                    ref={progressBarRef}
                    style={{ transform: 'scaleX(0.06)', transformOrigin: 'left center' }}
                    className="h-full w-full rounded-full bg-gradient-to-r from-forest via-sage to-coral transition-transform duration-150"
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-forest/50">
                  Scroll to reveal
                </span>
              </div>

              {/* Desktop animated curvy SVG arrow flowing toward the full-height studio photo */}
              <div
                aria-hidden="true"
                className="pointer-events-none mt-3 hidden lg:flex lg:justify-end lg:pr-2 xl:-mr-12"
              >
                <svg
                  viewBox="0 0 260 105"
                  fill="none"
                  className="h-22 w-60 text-coral xl:h-26 xl:w-72"
                >
                  <path
                    ref={desktopShaftRef}
                    pathLength={1}
                    d="M 10 86 C 58 106, 98 18, 140 46 C 172 68, 134 94, 124 68 C 114 38, 184 18, 242 42"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }}
                  />
                  <path
                    ref={desktopHeadRef}
                    pathLength={1}
                    d="M 228 31 L 245 43 L 226 53"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }}
                  />
                </svg>
              </div>
            </div>

            {/* Mobile / tablet downward curvy arrow */}
            <div aria-hidden="true" className="flex justify-center py-0 lg:hidden">
              <svg viewBox="0 0 90 68" fill="none" className="h-9 w-12 text-coral sm:h-14 sm:w-18">
                <path
                  ref={mobileShaftRef}
                  pathLength={1}
                  d="M 32 5 C 12 22, 68 32, 46 58"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }}
                />
                <path
                  ref={mobileHeadRef}
                  pathLength={1}
                  d="M 37 49 L 46 60 L 56 48"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }}
                />
              </svg>
            </div>

            {/* Right column: uncompressed 4:3 studio photo + guidance & CTA */}
            <div className="lg:col-span-6">
              <div
                ref={rightCardRef}
                style={{
                  opacity: 0.2,
                  transform: 'translate3d(0, 26px, 0) scale(0.96)',
                }}
                className="group relative overflow-hidden rounded-[18px] border border-forest/12 bg-white p-2 shadow-[0_14px_36px_rgba(35,59,48,0.1)] transition-[box-shadow] duration-300 will-change-[transform,opacity] hover:shadow-[0_28px_72px_rgba(201,120,93,0.18)] motion-reduce:!transform-none motion-reduce:!opacity-100 sm:rounded-[26px] sm:p-3 lg:shadow-[0_24px_64px_rgba(35,59,48,0.12)]"
              >
                <div className="relative overflow-hidden rounded-[14px] bg-forest/10 sm:rounded-[20px]">
                  <img
                    src="/images/practice-balance.jpg"
                    alt="Practitioner holding an elevated Mayurasana balance pose on wooden yoga blocks in front of a saffron Om mural"
                    className="aspect-[4/3] w-full object-cover object-center transition duration-700 group-hover:scale-[1.025]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#18271f]/80 via-[#18271f]/30 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 py-3.5 text-white sm:px-5 sm:py-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sand">
                        Strength · Breath · Alignment
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tracking-[-0.01em] text-white sm:text-[15px]">
                        Guided posture progression at every level
                      </p>
                    </div>
                    <span className="hidden rounded-full border border-white/25 bg-black/25 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/95 backdrop-blur-sm sm:inline-flex">
                      Studio Practice
                    </span>
                  </div>
                </div>
              </div>

              <div
                ref={rightCopyRef}
                style={{
                  opacity: 0.18,
                  transform: 'translate3d(0, 16px, 0)',
                }}
                className="mt-3 flex flex-col items-start justify-between gap-2.5 will-change-[transform,opacity] sm:mt-5 sm:flex-row sm:items-end sm:gap-3.5 lg:px-1 motion-reduce:!transform-none motion-reduce:!opacity-100"
              >
                <p className="max-w-md text-[13px] leading-5 text-ink/75 sm:text-[15px] sm:leading-6">
                  Whether you&apos;re a beginner finding steadiness or an experienced yogi refining arm balances and pranayama, our live sessions nurture flexibility, focus, and mindful self-care.
                </p>
                <Link
                  href="/about"
                  className="group inline-flex shrink-0 items-center gap-2 border-b border-forest/40 pb-1 text-xs font-bold uppercase tracking-[0.16em] text-forest transition hover:border-coral hover:text-coral"
                >
                  Why VEDANTYOGKULAM
                  <ArrowRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
