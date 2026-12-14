'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { FooterMandala } from './footer-enquiry-banner';

export const SITE_LOADER_REVEAL_EVENT = 'site-loader:reveal';

export function isSiteLoading(): boolean {
  return (
    typeof document !== 'undefined' &&
    document.documentElement.dataset.siteLoading === 'true'
  );
}

/** Soft pastel light-green sanctuary loading overlay visual shared by SiteLoader and app/loading. */
export function LoaderCanvas({ fading = false }: { fading?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading VEDANTYOGKULAM"
      className={`fixed inset-0 z-[120] grid grid-rows-[1fr_auto_1fr] items-center justify-items-center overflow-hidden bg-[linear-gradient(155deg,#ebf4ec_0%,#f4f9f4_50%,#e0eee2_100%)] px-5 transition-opacity duration-[300ms] ease-out will-change-[opacity] select-none ${
        fading ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(226,200,159,0.28),transparent_42%),radial-gradient(circle_at_50%_50%,rgba(128,170,136,0.26),transparent_62%),radial-gradient(circle_at_18%_20%,rgba(226,200,159,0.22),transparent_48%),radial-gradient(circle_at_84%_82%,rgba(142,211,159,0.24),transparent_48%)]"
      />

      {/* Top balanced spacer row */}
      <div aria-hidden="true" className="row-start-1" />

      {/* Center row: refined lotus mandala aligned cleanly around the spinner medallion */}
      <div className="relative z-10 row-start-2 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <div className="relative flex items-center justify-center">
            <span className="pointer-events-none absolute h-[240px] w-[240px] rounded-full bg-[radial-gradient(circle,rgba(226,200,159,0.20)_0%,rgba(128,170,136,0.14)_44%,transparent_72%)] sm:h-[320px] sm:w-[320px]" />
            <span className="pointer-events-none absolute h-[210px] w-[210px] rounded-full border border-[#235c3d]/[0.07] sm:h-[268px] sm:w-[268px]" />
            <FooterMandala
              animate={false}
              className="h-[340px] w-[340px] text-[#235c3d]/[0.11] drop-shadow-[0_0_16px_rgba(35,92,61,0.08)] sm:h-[460px] sm:w-[460px]"
            />
          </div>
        </div>

        <div className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(128,170,136,0.32),transparent_68%)]"
          />

          <div className="relative h-24 w-24 sm:h-28 sm:w-28" aria-hidden="true">
            <svg viewBox="0 0 120 120" className="h-full w-full">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="rgba(35, 92, 61, 0.16)"
                strokeWidth="2.4"
              />
            </svg>

            <div
              className="absolute inset-0 will-change-transform"
              style={{ animation: 'orbit-cw 1.5s linear infinite' }}
            >
              <svg viewBox="0 0 120 120" className="h-full w-full">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#235c3d"
                  strokeWidth="3"
                  strokeDasharray="96 240"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div
              className="absolute inset-0 will-change-transform"
              style={{ animation: 'orbit-ccw 2.2s linear infinite' }}
            >
              <svg viewBox="0 0 120 120" className="h-full w-full">
                <circle
                  cx="60"
                  cy="60"
                  r="45"
                  fill="none"
                  stroke="#6e9878"
                  strokeWidth="1.8"
                  strokeDasharray="62 220"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="absolute flex h-[74px] w-[74px] items-center justify-center rounded-full border border-sand/40 bg-gradient-to-br from-[#1b3629] to-[#11241b] shadow-[0_14px_34px_rgba(25,56,42,0.26)] sm:h-20 sm:w-20">
            <img
              src="/images/logo-mark-light.png"
              alt="VEDANTYOGKULAM crest"
              className="h-12 w-12 object-contain sm:h-13 sm:w-13"
            />
          </div>
        </div>
      </div>

      {/* Bottom balanced row: crisp label centered beneath the mandala core */}
      <div className="relative z-10 row-start-3 flex flex-col items-center self-start pt-6 text-center sm:pt-8">
        <div className="flex items-center justify-center gap-2 rounded-full bg-white/65 px-4 py-1 shadow-[0_6px_20px_rgba(35,92,61,0.08)] backdrop-blur-sm">
          <p className="font-display text-sm font-bold tracking-[-0.015em] text-[#173827] sm:text-[15px]">
            VEDANTYOGKULAM
          </p>
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            <span className="animate-dot-wave will-change-transform h-1.5 w-1.5 rounded-full bg-[#235c3d]" />
            <span className="animate-dot-wave will-change-transform h-1.5 w-1.5 rounded-full bg-[#4c7d5c] [animation-delay:180ms]" />
            <span className="animate-dot-wave will-change-transform h-1.5 w-1.5 rounded-full bg-[#80a888] [animation-delay:360ms]" />
          </span>
        </div>

        <p className="mt-2 text-[11px] font-medium tracking-[0.04em] text-[#235c3d]/80 drop-shadow-[0_1px_6px_rgba(244,249,244,0.9)] sm:text-xs">
          Breathe in calm · Preparing your space
        </p>

        <div
          aria-hidden="true"
          className="mt-3.5 h-[2.5px] w-28 overflow-hidden rounded-full bg-[#235c3d]/15 sm:w-32"
        >
          <div className="animate-shimmer-slide will-change-transform h-full w-14 rounded-full bg-gradient-to-r from-[#80a888] via-[#235c3d] to-[#80a888]" />
        </div>
      </div>
    </div>
  );
}

/** Global sanctuary loader shown on initial boot and seamlessly between internal route changes. */
export function SiteLoader() {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(true);
  const [isFading, setIsFading] = useState(false);

  const prevPathnameRef = useRef(pathname);
  const startedAtRef = useRef(0);
  const isTransitioningRef = useRef(true);
  const fadeTimerRef = useRef<number | null>(null);
  const fadeFrameRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);

  const clearAllTimers = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (fadeFrameRef.current !== null) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const revealPage = useCallback(() => {
    document.documentElement.dataset.siteLoading = 'false';
    window.dispatchEvent(new Event(SITE_LOADER_REVEAL_EVENT));
  }, []);

  const scheduleDismiss = useCallback(
    (minDwellMs: number) => {
      if (!isTransitioningRef.current) return;
      isTransitioningRef.current = false;

      if (failsafeTimerRef.current !== null) {
        window.clearTimeout(failsafeTimerRef.current);
        failsafeTimerRef.current = null;
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const effectiveDwell = prefersReducedMotion ? 40 : minDwellMs;
      const fadeDurationMs = prefersReducedMotion ? 60 : 200;
      const revealOffsetMs = prefersReducedMotion ? 10 : 40;
      const elapsed = performance.now() - startedAtRef.current;
      const delayBeforeFade = Math.max(0, effectiveDwell - elapsed);

      fadeTimerRef.current = window.setTimeout(() => {
        fadeTimerRef.current = null;
        fadeFrameRef.current = window.requestAnimationFrame(() => {
          fadeFrameRef.current = null;
          setIsFading(true);
          revealTimerRef.current = window.setTimeout(() => {
            revealTimerRef.current = null;
            revealPage();
          }, revealOffsetMs);
          unmountTimerRef.current = window.setTimeout(() => {
            setIsMounted(false);
            revealPage();
            unmountTimerRef.current = null;
          }, fadeDurationMs);
        });
      }, delayBeforeFade);
    },
    [revealPage]
  );

  const beginRouteLoader = useCallback(() => {
    clearAllTimers();
    isTransitioningRef.current = true;
    startedAtRef.current = performance.now();
    document.documentElement.dataset.siteLoading = 'true';
    setIsMounted(true);
    setIsFading(false);

    // Wait for actual route change instead of dismissing early onto the old page;
    // only recover after a generous safety window if navigation stalls.
    failsafeTimerRef.current = window.setTimeout(() => {
      scheduleDismiss(120);
    }, 6000);
  }, [clearAllTimers, scheduleDismiss]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }

    isTransitioningRef.current = true;
    document.documentElement.dataset.siteLoading = 'true';
    startedAtRef.current = performance.now();

    const handleInitialLoad = () => scheduleDismiss(200);
    failsafeTimerRef.current = window.setTimeout(handleInitialLoad, 500);

    if (document.readyState !== 'loading') {
      handleInitialLoad();
    } else {
      document.addEventListener('DOMContentLoaded', handleInitialLoad, { once: true });
      window.addEventListener('load', handleInitialLoad, { once: true });
    }

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute('data-booking-modal')) return;
      if (anchor.hasAttribute('download')) return;
      if (anchor.target && anchor.target !== '_self') return;

      const rawHref = anchor.getAttribute('href');
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:')
      ) {
        return;
      }

      let resolvedUrl: URL;
      try {
        resolvedUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (resolvedUrl.origin !== window.location.origin) return;
      if (
        resolvedUrl.pathname === window.location.pathname &&
        resolvedUrl.search === window.location.search
      ) {
        return;
      }

      beginRouteLoader();
    };

    const handlePopState = () => {
      beginRouteLoader();
    };

    document.addEventListener('click', handleDocumentClick, true);
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.removeEventListener('DOMContentLoaded', handleInitialLoad);
      window.removeEventListener('load', handleInitialLoad);
      document.removeEventListener('click', handleDocumentClick, true);
      window.removeEventListener('popstate', handlePopState);
      clearAllTimers();
      document.documentElement.dataset.siteLoading = 'false';
    };
  }, [beginRouteLoader, clearAllTimers, scheduleDismiss]);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (!isTransitioningRef.current) {
        isTransitioningRef.current = true;
        startedAtRef.current = performance.now();
        document.documentElement.dataset.siteLoading = 'true';
      }

      const routeTimer = window.setTimeout(() => {
        scheduleDismiss(120);
      }, 16);

      return () => window.clearTimeout(routeTimer);
    }
  }, [pathname, scheduleDismiss]);

  useEffect(() => {
    if (!isMounted || isFading) return;

    let unmountWatchdogTimer: number | null = null;
    const watchdogTimer = window.setTimeout(() => {
      isTransitioningRef.current = false;
      setIsFading(true);
      revealPage();
      unmountWatchdogTimer = window.setTimeout(() => {
        setIsMounted(false);
      }, 220);
    }, 6500);

    return () => {
      window.clearTimeout(watchdogTimer);
      if (unmountWatchdogTimer !== null) {
        window.clearTimeout(unmountWatchdogTimer);
      }
    };
  }, [isMounted, isFading, revealPage]);

  if (!isMounted) return null;

  return <LoaderCanvas fading={isFading} />;
}
