'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { formatCoursePrice } from '../lib/online-courses-data';

const CONFETTI_PARTICLES = [
  { tx: '-42px', ty: '-34px', color: '#c9785d', size: 'h-2 w-2 rounded-full' },
  { tx: '44px', ty: '-36px', color: '#059669', size: 'h-2 w-2 rounded-full' },
  { tx: '-54px', ty: '4px', color: '#eab308', size: 'h-2.5 w-1.5 rounded-sm' },
  { tx: '56px', ty: '6px', color: '#c9785d', size: 'h-2.5 w-1.5 rounded-sm' },
  { tx: '-32px', ty: '34px', color: '#10b981', size: 'h-2 w-2 rounded-full' },
  { tx: '34px', ty: '36px', color: '#f59e0b', size: 'h-2 w-2 rounded-full' },
  { tx: '0px', ty: '-44px', color: '#c9785d', size: 'h-2.5 w-2.5 rotate-45 rounded-[2px]' },
  { tx: '-20px', ty: '-40px', color: '#1e4635', size: 'h-1.5 w-1.5 rounded-full' },
  { tx: '22px', ty: '-38px', color: '#f97316', size: 'h-2 w-2 rotate-45 rounded-[2px]' },
  { tx: '4px', ty: '40px', color: '#059669', size: 'h-2 w-2 rotate-45 rounded-[2px]' },
];

const LEFT_SCREEN_CONFETTI = [
  { bottom: '16%', tx: '18vw', ty: '-52vh', rot: '340deg', delay: '0ms', color: '#ff5e5b', cls: 'h-3.5 w-1.5 rounded-xs' },
  { bottom: '24%', tx: '28vw', ty: '-62vh', rot: '460deg', delay: '25ms', color: '#facc15', cls: 'h-3 w-3 rounded-full' },
  { bottom: '12%', tx: '38vw', ty: '-46vh', rot: '310deg', delay: '45ms', color: '#10b981', cls: 'h-4 w-2 rounded-xs' },
  { bottom: '32%', tx: '24vw', ty: '-68vh', rot: '540deg', delay: '15ms', color: '#ec4899', cls: 'h-3 w-3 rotate-45 rounded-[2px]' },
  { bottom: '20%', tx: '46vw', ty: '-40vh', rot: '390deg', delay: '65ms', color: '#3b82f6', cls: 'h-2.5 w-2.5 rounded-full' },
  { bottom: '28%', tx: '34vw', ty: '-72vh', rot: '490deg', delay: '10ms', color: '#f97316', cls: 'h-3.5 w-1.5 rounded-xs' },
  { bottom: '14%', tx: '22vw', ty: '-38vh', rot: '280deg', delay: '50ms', color: '#8b5cf6', cls: 'h-3 w-3 rotate-45 rounded-[2px]' },
  { bottom: '38%', tx: '16vw', ty: '-56vh', rot: '420deg', delay: '30ms', color: '#14b8a6', cls: 'h-4 w-1.5 rounded-xs' },
  { bottom: '44%', tx: '30vw', ty: '-52vh', rot: '510deg', delay: '70ms', color: '#f59e0b', cls: 'h-2.5 w-2.5 rounded-full' },
  { bottom: '52%', tx: '20vw', ty: '-44vh', rot: '360deg', delay: '40ms', color: '#ff5e5b', cls: 'h-3.5 w-2 rounded-xs' },
  { bottom: '34%', tx: '48vw', ty: '-58vh', rot: '600deg', delay: '55ms', color: '#facc15', cls: 'h-3 w-3 rotate-45 rounded-[2px]' },
  { bottom: '18%', tx: '12vw', ty: '-44vh', rot: '270deg', delay: '20ms', color: '#10b981', cls: 'h-2.5 w-2.5 rounded-full' },
  { bottom: '58%', tx: '26vw', ty: '-36vh', rot: '440deg', delay: '85ms', color: '#ec4899', cls: 'h-3.5 w-1.5 rounded-xs' },
  { bottom: '22%', tx: '32vw', ty: '-64vh', rot: '520deg', delay: '180ms', color: '#facc15', cls: 'h-4 w-2 rounded-xs' },
  { bottom: '30%', tx: '42vw', ty: '-50vh', rot: '410deg', delay: '210ms', color: '#3b82f6', cls: 'h-3 w-3 rounded-full' },
  { bottom: '16%', tx: '26vw', ty: '-58vh', rot: '370deg', delay: '195ms', color: '#ff5e5b', cls: 'h-3 w-3 rotate-45 rounded-[2px]' },
  { bottom: '40%', tx: '36vw', ty: '-66vh', rot: '560deg', delay: '230ms', color: '#10b981', cls: 'h-3.5 w-1.5 rounded-xs' },
  { bottom: '26%', tx: '52vw', ty: '-44vh', rot: '480deg', delay: '250ms', color: '#ec4899', cls: 'h-2.5 w-2.5 rounded-full' },
  { bottom: '48%', tx: '22vw', ty: '-54vh', rot: '390deg', delay: '200ms', color: '#8b5cf6', cls: 'h-4 w-1.5 rounded-xs' },
  { bottom: '14%', tx: '40vw', ty: '-34vh', rot: '320deg', delay: '240ms', color: '#f97316', cls: 'h-3 w-3 rotate-45 rounded-[2px]' },
  { bottom: '36%', tx: '18vw', ty: '-62vh', rot: '450deg', delay: '220ms', color: '#facc15', cls: 'h-3 w-3 rounded-full' },
  { bottom: '56%', tx: '34vw', ty: '-40vh', rot: '350deg', delay: '260ms', color: '#14b8a6', cls: 'h-3.5 w-2 rounded-xs' },
  { bottom: '20%', tx: '14vw', ty: '-48vh', rot: '400deg', delay: '190ms', color: '#3b82f6', cls: 'h-3 w-1.5 rounded-xs' },
  { bottom: '42%', tx: '44vw', ty: '-56vh', rot: '540deg', delay: '275ms', color: '#ff5e5b', cls: 'h-2.5 w-2.5 rounded-full' },
];

const RIGHT_SCREEN_CONFETTI = LEFT_SCREEN_CONFETTI.map((item) => ({
  ...item,
  tx: `-${item.tx}`,
  rot: `-${item.rot}`,
}));

function ScreenConfettiCannons() {
  return (
    <div
      aria-hidden="true"
      style={{ contain: 'layout style paint' }}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {LEFT_SCREEN_CONFETTI.map((p, idx) => (
        <span
          key={`l-${idx}`}
          style={
            {
              left: '4px',
              bottom: p.bottom,
              backgroundColor: p.color,
              '--tx': p.tx,
              '--ty': p.ty,
              '--rot': p.rot,
              animation: `screen-confetti-blast 2.55s cubic-bezier(0.16, 1, 0.3, 1) ${p.delay} forwards`,
            } as CSSProperties
          }
          className={`absolute will-change-transform ${p.cls}`}
        />
      ))}
      {RIGHT_SCREEN_CONFETTI.map((p, idx) => (
        <span
          key={`r-${idx}`}
          style={
            {
              right: '4px',
              bottom: p.bottom,
              backgroundColor: p.color,
              '--tx': p.tx,
              '--ty': p.ty,
              '--rot': p.rot,
              animation: `screen-confetti-blast 2.55s cubic-bezier(0.16, 1, 0.3, 1) ${p.delay} forwards`,
            } as CSSProperties
          }
          className={`absolute will-change-transform ${p.cls}`}
        />
      ))}
    </div>
  );
}

/**
 * Displays course price with either:
 * - Theatrical Special Discount choreography (`blast`): shows original MRP -> slashes it -> counts UP to the discounted price -> blasts with left & right birthday confetti cannons
 * - Standard price-drop countdown roll (`!blast`)
 */
export function AnimatedCoursePrice({
  price,
  originalPrice,
  currency,
  blast = false,
  onRevealComplete,
  className = '',
  strikeClassName = 'text-sm font-semibold text-ink/45 line-through',
  popColorClassName = 'text-emerald-700 drop-shadow-[0_4px_14px_rgba(16,185,129,0.28)]',
}: {
  price: number;
  originalPrice: number;
  currency: 'INR' | 'USD';
  blast?: boolean;
  onRevealComplete?: () => void;
  className?: string;
  strikeClassName?: string;
  popColorClassName?: string;
}) {
  const hasDiscount = originalPrice > price && originalPrice > 0;
  const [displayPrice, setDisplayPrice] = useState(price);
  const [dropping, setDropping] = useState(false);
  const [blastStage, setBlastStage] = useState<'original' | 'slashing' | 'revealed'>(
    blast && hasDiscount ? 'original' : 'revealed'
  );
  const [popActive, setPopActive] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const elRef = useRef<HTMLSpanElement>(null);
  const animatedOnceRef = useRef(false);
  const completedRef = useRef(false);
  const inViewRef = useRef(false);
  const onRevealRef = useRef(onRevealComplete);

  useEffect(() => {
    onRevealRef.current = onRevealComplete;
  }, [onRevealComplete]);

  useEffect(() => {
    if (!hasDiscount) return;
    const node = elRef.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    const timers: number[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.some((e) => e.isIntersecting);
        inViewRef.current = intersecting;
        setIsInView(intersecting);

        if (!intersecting) {
          // Only stop the blast confetti animation when user scrolls away
          if (blast) {
            setPopActive(false);
          }
          return;
        }

        if (animatedOnceRef.current) return;
        animatedOnceRef.current = true;

        if (blast) {
          // Stage 1: hold original price (700ms) -> Stage 2: slash across it (650ms)
          timers.push(
            window.setTimeout(() => {
              setBlastStage('slashing');
            }, 700)
          );
          // Stage 3: smooth readable count-UP (0 -> discounted price over 1250ms), then blast & pops only if still in view
          timers.push(
            window.setTimeout(() => {
              setDisplayPrice(0);
              setBlastStage('revealed');
              const countDuration = 1250;
              const start = performance.now();

              const countUpTick = (now: number) => {
                const t = Math.min(1, (now - start) / countDuration);
                const eased = 1 - Math.pow(1 - t, 2.2);
                setDisplayPrice(Math.round(price * eased));
                if (t < 1) {
                  rafId = window.requestAnimationFrame(countUpTick);
                } else {
                  setDisplayPrice(price);
                  completedRef.current = true;
                  if (inViewRef.current) {
                    setPopActive(true);
                    timers.push(window.setTimeout(() => setPopActive(false), 2850));
                  }
                  onRevealRef.current?.();
                }
              };

              rafId = window.requestAnimationFrame(countUpTick);
            }, 1350)
          );
          return;
        }

        observer.disconnect();
        setDropping(true);
        const duration = 1100;
        const start = performance.now();
        const delta = originalPrice - price;

        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplayPrice(Math.round(originalPrice - delta * eased));
          if (t < 1) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            setDisplayPrice(price);
            setDropping(false);
            completedRef.current = true;
            onRevealRef.current?.();
          }
        };

        rafId = window.requestAnimationFrame(tick);
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      if (!completedRef.current) {
        animatedOnceRef.current = false;
      }
    };
  }, [blast, hasDiscount, originalPrice, price]);

  if (blast && hasDiscount && blastStage !== 'revealed') {
    return (
      <span ref={elRef} className="relative inline-flex items-baseline gap-2">
        <span
          className={`relative inline-block tabular-nums transition-opacity duration-300 ${
            blastStage === 'slashing' ? 'opacity-55' : 'opacity-100'
          } ${className}`}
        >
          {formatCoursePrice(originalPrice, currency)}
          {blastStage === 'slashing' && (
            <span
              aria-hidden="true"
              style={{
                transformOrigin: 'left center',
                animation: 'price-slash-cut 0.62s cubic-bezier(0.22, 1, 0.36, 1) forwards',
              }}
              className="pointer-events-none absolute left-[-4%] right-[-4%] top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-coral shadow-[0_0_8px_rgba(201,120,93,0.65)]"
            />
          )}
        </span>
      </span>
    );
  }

  return (
    <span ref={elRef} className="relative inline-flex items-baseline gap-2">
      {popActive && isInView && <ScreenConfettiCannons />}

      <span className="relative inline-flex items-center justify-center">
        {popActive && isInView && (
          <>
            <span
              aria-hidden="true"
              style={{ animation: 'blast-ring 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
              className="pointer-events-none absolute inset-0 rounded-xl border-2 border-coral/80 bg-coral/10"
            />
            {CONFETTI_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                style={
                  {
                    '--tx': p.tx,
                    '--ty': p.ty,
                    backgroundColor: p.color,
                    animation: 'confetti-pop 0.95s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                  } as CSSProperties
                }
                className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${p.size}`}
              />
            ))}
          </>
        )}

        <span
          style={
            popActive
              ? { animation: 'price-blast-pop 0.85s cubic-bezier(0.34, 1.56, 0.64, 1)' }
              : undefined
          }
          className={`relative z-10 inline-block tabular-nums will-change-transform transition-colors duration-200 ${
            dropping ? 'scale-105 text-[#b55e43]' : ''
          } ${popActive ? popColorClassName : ''} ${className}`}
        >
          {formatCoursePrice(displayPrice, currency)}
        </span>
      </span>

      {hasDiscount && (
        <span className={strikeClassName}>{formatCoursePrice(originalPrice, currency)}</span>
      )}
    </span>
  );
}

