'use client';

import { useSyncExternalStore } from 'react';

const MOBILE_MEDIA_QUERY = '(max-width: 1023px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeMedia(callback: () => void) {
  const mobileMq = window.matchMedia(MOBILE_MEDIA_QUERY);
  const motionMq = window.matchMedia(REDUCED_MOTION_QUERY);
  mobileMq.addEventListener('change', callback);
  motionMq.addEventListener('change', callback);
  return () => {
    mobileMq.removeEventListener('change', callback);
    motionMq.removeEventListener('change', callback);
  };
}

function getMobileVideoState() {
  if (typeof window === 'undefined') return 'desktop';
  if (!window.matchMedia(MOBILE_MEDIA_QUERY).matches) return 'desktop';
  return window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'poster' : 'video';
}

function getServerState() {
  return 'desktop';
}

/**
 * Mobile-only ambient Hero video background (<1024px) rendered in place of the desktop green backdrop.
 * Uses useSyncExternalStore so desktop viewports never download mobile video assets and SSR hydrates cleanly.
 */
export function MobileHeroVideo() {
  const mode = useSyncExternalStore(subscribeMedia, getMobileVideoState, getServerState);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden lg:hidden">
      {mode === 'video' ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/hero-mobile-poster.jpg"
          className="h-full w-full object-cover object-center"
        >
          <source src="/videos/hero-mobile.mp4" type="video/mp4" />
        </video>
      ) : mode === 'poster' ? (
        <img
          src="/images/hero-mobile-poster.jpg"
          alt=""
          className="h-full w-full object-cover object-center"
        />
      ) : null}

      {/* Deep botanical contrast scrim so hero typography stays luminous and legible over the river motion */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#112219]/78 via-[#14271d]/52 to-[#101f17]/88" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_30%_38%,rgba(16,32,24,0.58),transparent_72%)]" />
    </div>
  );
}

