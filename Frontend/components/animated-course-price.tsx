'use client';

import { type MutableRefObject, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { formatCoursePrice } from '../lib/online-courses-data';

const SIDE_CANNON_COLORS = ['#a786ff', '#fd8bbc', '#eca184', '#f8deb1'];

function fireSideCannons(
  inViewRef: MutableRefObject<boolean>,
  cancelRef: MutableRefObject<number | null>
) {
  const end = Date.now() + 2200;

  const frame = () => {
    if (!inViewRef.current || Date.now() > end) {
      cancelRef.current = null;
      return;
    }

    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      startVelocity: 60,
      origin: { x: 0, y: 0.5 },
      colors: SIDE_CANNON_COLORS,
    });
    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      startVelocity: 60,
      origin: { x: 1, y: 0.5 },
      colors: SIDE_CANNON_COLORS,
    });

    cancelRef.current = window.requestAnimationFrame(frame);
  };

  cancelRef.current = window.requestAnimationFrame(frame);
}

/**
 * Displays course price with either:
 * - Theatrical Special Discount choreography (`blast`): shows original MRP -> slashes it -> counts UP to the discounted price -> triggers Magic UI Side Cannons (`canvas-confetti`) while visible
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
  const elRef = useRef<HTMLSpanElement>(null);
  const animatedOnceRef = useRef(false);
  const completedRef = useRef(false);
  const inViewRef = useRef(false);
  const cannonRafRef = useRef<number | null>(null);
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

    const stopSideCannons = () => {
      if (cannonRafRef.current !== null) {
        window.cancelAnimationFrame(cannonRafRef.current);
        cannonRafRef.current = null;
      }
      confetti.reset();
      setPopActive(false);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.some((e) => e.isIntersecting);
        inViewRef.current = intersecting;

        if (!intersecting) {
          // Stop only the blast side-cannon confetti when the user scrolls away
          if (blast) {
            stopSideCannons();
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
          // Stage 3: smooth readable count-UP (0 -> discounted price over 1250ms), then Magic UI Side Cannons if still in view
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
                    fireSideCannons(inViewRef, cannonRafRef);
                    timers.push(window.setTimeout(() => setPopActive(false), 2300));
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
      if (cannonRafRef.current !== null) {
        window.cancelAnimationFrame(cannonRafRef.current);
        cannonRafRef.current = null;
      }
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
      <span className="relative inline-flex items-center justify-center">
        {popActive && (
          <span
            aria-hidden="true"
            style={{ animation: 'blast-ring 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
            className="pointer-events-none absolute inset-0 rounded-xl border-2 border-coral/80 bg-coral/10"
          />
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
