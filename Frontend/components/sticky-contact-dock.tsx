'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CalendarCheck2, Mail, PhoneCall } from 'lucide-react';
import { useBookingModal } from './booking-modal';
import { trackEvent } from '../lib/analytics';

const WHATSAPP_URL =
  'https://wa.me/918445411639?text=Namaste%20VedantYogkulam%2C%20I%20would%20like%20to%20enquire%20about%20your%20yoga%20classes%20and%20online%20courses.';

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="h-[20px] w-[20px]"
    >
      <path d="M12.03 2C6.5 2 2 6.48 2 12c0 1.88.52 3.72 1.51 5.31L2 22l4.84-1.46A10.02 10.02 0 0 0 12.03 22C17.55 22 22 17.52 22 12S17.55 2 12.03 2Zm5.84 14.12c-.24.68-1.41 1.3-1.95 1.38-.51.07-1.15.1-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.6-1.21-3.06 0-1.45.76-2.17 1.03-2.46.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.48.12.66-.07.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
    </svg>
  );
}

/**
 * macOS Dock-inspired glossy glassmorphic floating action bar pinned to the right edge
 * for instant Enquiry, WhatsApp, Call, and Email access across public pages.
 */
export function StickyContactDock() {
  const pathname = usePathname();
  const { openBooking } = useBookingModal();
  const [isScrolling, setIsScrolling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const isScrollingRef = useRef(false);

  useEffect(() => {
    let scrollEndTimer: ReturnType<typeof setTimeout> | null = null;
    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;

      // Ignore subpixel / tiny momentum-tail ticks when already settled
      if (!isScrollingRef.current && delta < 6) {
        return;
      }

      if (!isScrollingRef.current) {
        isScrollingRef.current = true;
        setIsScrolling(true);
      }

      if (scrollEndTimer) clearTimeout(scrollEndTimer);
      scrollEndTimer = setTimeout(() => {
        isScrollingRef.current = false;
        setIsScrolling(false);
      }, 420);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollEndTimer) clearTimeout(scrollEndTimer);
    };
  }, []);

  // Keep admin studio and login screens distraction-free
  if (pathname?.startsWith('/dashboard') || pathname === '/login') {
    return null;
  }

  const compact = isScrolling && !isHovered;

  const getScaleClass = (idx: number) => {
    if (hoveredIdx === idx) return 'md:-translate-x-1.5 md:scale-[1.24] z-20';
    if (hoveredIdx !== null && Math.abs(hoveredIdx - idx) === 1) {
      return 'md:-translate-x-0.5 md:scale-[1.09] z-10';
    }
    return '';
  };

  const iconBaseClass =
    'group relative flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_2px_6px_rgba(15,28,22,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 md:h-11 md:w-11 md:rounded-[14px] md:backdrop-blur-none md:border-transparent md:text-white md:shadow-[0_8px_18px_rgba(15,28,22,0.22),inset_0_1px_1px_rgba(255,255,255,0.65)] md:after:pointer-events-none md:after:absolute md:after:inset-x-1 md:after:top-0.5 md:after:h-[42%] md:after:rounded-t-[10px] md:after:bg-gradient-to-b md:after:from-white/45 md:after:to-transparent';

  const mobileItemWrapClass =
    'flex flex-col items-center justify-center gap-0.5 px-0.5 md:flex-none md:px-0';
  const mobileLabelClass =
    'text-[9px] font-semibold tracking-[0.02em] text-ink/90 md:hidden';

  const tooltipClass =
    'pointer-events-none absolute right-[calc(100%+12px)] top-1/2 hidden -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-lg border border-white/25 bg-[#16271f]/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white opacity-0 shadow-[0_10px_24px_rgba(0,0,0,0.22)] backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 md:block';

  const glossSweepSpan = (delay: string) => (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <span
        style={{ animation: `dock-gloss-sweep 5.2s ease-in-out ${delay} infinite` }}
        className="absolute -inset-2 bg-gradient-to-r from-transparent via-white/55 to-transparent"
      />
    </span>
  );

  return (
    <aside
      aria-label="Quick contact dock"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredIdx(null);
      }}
      className="fixed bottom-2.5 z-40 max-md:left-1/2 max-md:-translate-x-1/2 md:bottom-auto md:right-4 md:top-1/2 md:-translate-y-1/2"
    >
      <div
        className={`relative flex w-auto origin-bottom flex-row items-center justify-center gap-2 rounded-full border border-white/75 bg-white/55 px-3 py-1.5 shadow-[0_12px_32px_rgba(12,24,18,0.18),0_2px_8px_rgba(12,24,18,0.08),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.35)] ring-1 ring-black/[0.04] backdrop-blur-2xl backdrop-saturate-150 transition-[transform,opacity] duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform md:origin-right md:flex-col md:gap-2.5 md:rounded-[22px] md:border-white/60 md:bg-white/45 md:p-2 md:shadow-[0_20px_48px_rgba(18,34,26,0.18),inset_0_1px_1px_rgba(255,255,255,0.9)] md:ring-0 md:backdrop-saturate-100 ${
          compact ? 'scale-[0.86] opacity-90' : 'scale-100 opacity-100'
        }`}
      >
        {/* Top iOS/macOS glass specular rim */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-0 block h-px bg-gradient-to-r from-transparent via-white/95 to-transparent md:inset-x-3 md:via-white"
        />

        {/* 1. Enquiry / Free Trial */}
        <button
          type="button"
          aria-label="Enquire Now"
          onMouseEnter={() => setHoveredIdx(0)}
          onClick={() => {
            trackEvent('dock_enquiry_click', { page_path: pathname || '/' });
            openBooking('1-on-1 Free Trial');
          }}
          style={{ animation: 'dock-pop-in 0.48s cubic-bezier(0.34,1.56,0.64,1) both' }}
          className={mobileItemWrapClass}
        >
          <span
            style={{ animationDelay: '0.4s' }}
            className={`dock-mobile-wave ${iconBaseClass} ${getScaleClass(0)} border-coral/25 bg-coral/12 text-coral hover:bg-coral hover:text-white md:bg-gradient-to-b md:from-[#e0896b] md:via-[#c9785d] md:to-[#aa5338]`}
          >
            {glossSweepSpan('0.4s')}
            <span className="absolute right-0 top-0 z-10 flex h-2 w-2 md:-right-0.5 md:-top-0.5 md:h-2.5 md:w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75 md:bg-amber-300" />
              <span className="relative inline-flex h-2 w-2 rounded-full border border-white bg-coral md:h-2.5 md:w-2.5 md:bg-amber-400" />
            </span>
            <CalendarCheck2
              strokeWidth={2}
              className="relative z-10 h-[20px] w-[20px] transition-transform duration-300 group-hover:scale-110 md:h-[19px] md:w-[19px] md:group-hover:-rotate-6"
            />
            <span className={tooltipClass}>Enquire Now</span>
          </span>
          <span className={mobileLabelClass}>Enquire</span>
        </button>

        {/* 2. WhatsApp */}
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          onMouseEnter={() => setHoveredIdx(1)}
          onClick={() => trackEvent('dock_whatsapp_click', { page_path: pathname || '/' })}
          style={{ animation: 'dock-pop-in 0.48s cubic-bezier(0.34,1.56,0.64,1) 70ms both' }}
          className={mobileItemWrapClass}
        >
          <span
            style={{ animationDelay: '1.1s' }}
            className={`dock-mobile-wave ${iconBaseClass} ${getScaleClass(1)} border-emerald-500/25 bg-emerald-500/12 text-emerald-600 hover:bg-emerald-500 hover:text-white md:bg-gradient-to-b md:from-[#3ae070] md:via-[#25d366] md:to-[#149e48]`}
          >
            {glossSweepSpan('1.8s')}
            <span className="relative z-10 transition-transform duration-300 group-hover:scale-110 md:group-hover:rotate-6">
              <WhatsAppIcon />
            </span>
            <span className={tooltipClass}>WhatsApp Us</span>
          </span>
          <span className={mobileLabelClass}>WhatsApp</span>
        </a>

        {/* Subtle Divider */}
        <span
          aria-hidden="true"
          className="h-6 w-px bg-sage/20 md:my-0.5 md:h-px md:w-6 md:bg-ink/15"
        />

        {/* 3. Direct Call */}
        <a
          href="tel:+918445411639"
          aria-label="Call VedantYogkulam"
          onMouseEnter={() => setHoveredIdx(2)}
          onClick={() => trackEvent('dock_call_click', { page_path: pathname || '/' })}
          style={{ animation: 'dock-pop-in 0.48s cubic-bezier(0.34,1.56,0.64,1) 140ms both' }}
          className={mobileItemWrapClass}
        >
          <span
            style={{ animationDelay: '1.8s' }}
            className={`dock-mobile-wave ${iconBaseClass} ${getScaleClass(2)} border-forest/20 bg-forest/10 text-forest hover:bg-forest hover:text-white md:bg-gradient-to-b md:from-[#34634c] md:via-[#234736] md:to-[#162d22]`}
          >
            {glossSweepSpan('3.1s')}
            <PhoneCall
              strokeWidth={2}
              className="relative z-10 h-[19px] w-[19px] transition-transform duration-300 group-hover:scale-110 md:h-[18px] md:w-[18px] md:group-hover:-rotate-12"
            />
            <span className={tooltipClass}>Call +91 84454 11639</span>
          </span>
          <span className={mobileLabelClass}>Call</span>
        </a>

        {/* 4. Email */}
        <a
          href="mailto:sonukumar6267@gmail.com?subject=Yoga%20Class%20Enquiry"
          aria-label="Email VedantYogkulam"
          onMouseEnter={() => setHoveredIdx(3)}
          onClick={() => trackEvent('dock_email_click', { page_path: pathname || '/' })}
          style={{ animation: 'dock-pop-in 0.48s cubic-bezier(0.34,1.56,0.64,1) 210ms both' }}
          className={mobileItemWrapClass}
        >
          <span
            style={{ animationDelay: '2.5s' }}
            className={`dock-mobile-wave ${iconBaseClass} ${getScaleClass(3)} border-sky-500/25 bg-sky-500/12 text-sky-600 hover:bg-sky-600 hover:text-white md:bg-gradient-to-b md:from-[#54aaff] md:via-[#2d84f5] md:to-[#175ec4]`}
          >
            {glossSweepSpan('4.4s')}
            <Mail
              strokeWidth={2}
              className="relative z-10 h-[19px] w-[19px] transition-transform duration-300 group-hover:scale-110 md:h-[18px] md:w-[18px] md:group-hover:rotate-6"
            />
            <span className={tooltipClass}>Email Us</span>
          </span>
          <span className={mobileLabelClass}>Email</span>
        </a>
      </div>
    </aside>
  );
}

