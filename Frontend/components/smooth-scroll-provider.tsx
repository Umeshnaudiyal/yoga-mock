'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

/**
 * Global smooth inertial scroll provider (Lenis) matching Framer-style silky wheel/trackpad glide
 * while keeping mobile touch responsive and respecting reduced-motion & open dialogs.
 */
export function SmoothScrollProvider() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Let mobile/touch devices use native 60-120Hz hardware-accelerated momentum scrolling
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.05,
      autoRaf: true,
      prevent: (node) =>
        Boolean(
          node.closest(
            '[role="dialog"], [data-lenis-prevent], .overflow-y-auto, .overflow-auto'
          )
        ),
    });

    const onAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const el = document.querySelector(hash);
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -72, duration: 1.05 });
    };

    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      lenis.destroy();
    };
  }, [pathname]);

  return null;
}

