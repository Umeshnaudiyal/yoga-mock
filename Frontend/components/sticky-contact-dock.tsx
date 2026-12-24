'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CalendarCheck2, Mail, PhoneCall, X } from 'lucide-react';
import { useBookingModal } from './booking-modal';
import { trackEvent } from '../lib/analytics';

const WHATSAPP_URL =
  'https://wa.me/918445411639?text=Namaste%20VedantYogkulam%2C%20I%20would%20like%20to%20enquire%20about%20your%20yoga%20classes%20and%20online%20courses.';

function WhatsAppIcon({ className = 'h-[20px] w-[20px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.03 2C6.5 2 2 6.48 2 12c0 1.88.52 3.72 1.51 5.31L2 22l4.84-1.46A10.02 10.02 0 0 0 12.03 22C17.55 22 22 17.52 22 12S17.55 2 12.03 2Zm5.84 14.12c-.24.68-1.41 1.3-1.95 1.38-.51.07-1.15.1-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.6-1.21-3.06 0-1.45.76-2.17 1.03-2.46.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.48.12.66-.07.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
    </svg>
  );
}

/**
 * Floating quick-contact dock:
 * - Desktop (`md:`): macOS-inspired vertical glass dock pinned to the right edge.
 * - Mobile (`< md`): WhatsApp-style single bottom-right FAB that expands upward into 4 staggered action buttons.
 */
export function StickyContactDock() {
  const pathname = usePathname();
  const { openBooking } = useBookingModal();
  const [isScrolling, setIsScrolling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const isScrollingRef = useRef(false);

  const mobileOpen = openPathname === (pathname || '/');
  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(mobileOpen) : next;
    setOpenPathname(resolved ? pathname || '/' : null);
  };

  useEffect(() => {
    let scrollEndTimer: ReturnType<typeof setTimeout> | null = null;
    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;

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
    'group relative flex h-11 w-11 items-center justify-center rounded-[14px] border border-transparent text-white shadow-[0_8px_18px_rgba(15,28,22,0.22),inset_0_1px_1px_rgba(255,255,255,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 after:pointer-events-none after:absolute after:inset-x-1 after:top-0.5 after:h-[42%] after:rounded-t-[10px] after:bg-gradient-to-b after:from-white/45 after:to-transparent';

  const tooltipClass =
    'pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-lg border border-white/25 bg-[#16271f]/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white opacity-0 shadow-[0_10px_24px_rgba(0,0,0,0.22)] backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100';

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

  const mobileActions = [
    {
      key: 'enquiry',
      label: 'Enquire Now',
      delay: mobileOpen ? '135ms' : '0ms',
      gradient: 'from-[#e0896b] via-[#c9785d] to-[#aa5338]',
      icon: <CalendarCheck2 size={19} strokeWidth={2} />,
      onClick: () => {
        trackEvent('dock_enquiry_click', { page_path: pathname || '/' });
        setMobileOpen(false);
        openBooking('1-on-1 Free Trial');
      },
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      delay: mobileOpen ? '90ms' : '30ms',
      gradient: 'from-[#3ae070] via-[#25d366] to-[#149e48]',
      icon: <WhatsAppIcon className="h-[20px] w-[20px]" />,
      href: WHATSAPP_URL,
      external: true,
      onClick: () => {
        trackEvent('dock_whatsapp_click', { page_path: pathname || '/' });
        setMobileOpen(false);
      },
    },
    {
      key: 'call',
      label: 'Call Us',
      delay: mobileOpen ? '45ms' : '60ms',
      gradient: 'from-[#34634c] via-[#234736] to-[#162d22]',
      icon: <PhoneCall size={18} strokeWidth={2} />,
      href: 'tel:+918445411639',
      onClick: () => {
        trackEvent('dock_call_click', { page_path: pathname || '/' });
        setMobileOpen(false);
      },
    },
    {
      key: 'email',
      label: 'Email Us',
      delay: mobileOpen ? '0ms' : '90ms',
      gradient: 'from-[#54aaff] via-[#2d84f5] to-[#175ec4]',
      icon: <Mail size={18} strokeWidth={2} />,
      href: 'mailto:sonukumar6267@gmail.com?subject=Yoga%20Class%20Enquiry',
      onClick: () => {
        trackEvent('dock_email_click', { page_path: pathname || '/' });
        setMobileOpen(false);
      },
    },
  ];

  return (
    <>
      {/* Desktop macOS Glass Dock (md+) */}
      <aside
        aria-label="Quick contact dock"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setHoveredIdx(null);
        }}
        className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 md:block"
      >
        <div
          className={`relative flex w-auto origin-right flex-col items-center justify-center gap-2.5 rounded-[22px] border border-white/60 bg-white/45 p-2 shadow-[0_20px_48px_rgba(18,34,26,0.18),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-2xl transition-[transform,opacity] duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
            compact ? 'scale-[0.86] opacity-90' : 'scale-100 opacity-100'
          }`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 top-0 block h-px bg-gradient-to-r from-transparent via-white to-transparent"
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
          >
            <span
              className={`${iconBaseClass} ${getScaleClass(0)} bg-gradient-to-b from-[#e0896b] via-[#c9785d] to-[#aa5338]`}
            >
              {glossSweepSpan('0.4s')}
              <span className="absolute -right-0.5 -top-0.5 z-10 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-white bg-amber-400" />
              </span>
              <CalendarCheck2
                strokeWidth={2}
                className="relative z-10 h-[19px] w-[19px] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
              />
              <span className={tooltipClass}>Enquire Now</span>
            </span>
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
          >
            <span
              className={`${iconBaseClass} ${getScaleClass(1)} bg-gradient-to-b from-[#3ae070] via-[#25d366] to-[#149e48]`}
            >
              {glossSweepSpan('1.8s')}
              <span className="relative z-10 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                <WhatsAppIcon />
              </span>
              <span className={tooltipClass}>WhatsApp Us</span>
            </span>
          </a>

          {/* Subtle Divider */}
          <span aria-hidden="true" className="my-0.5 h-px w-6 bg-ink/15" />

          {/* 3. Direct Call */}
          <a
            href="tel:+918445411639"
            aria-label="Call VedantYogkulam"
            onMouseEnter={() => setHoveredIdx(2)}
            onClick={() => trackEvent('dock_call_click', { page_path: pathname || '/' })}
            style={{ animation: 'dock-pop-in 0.48s cubic-bezier(0.34,1.56,0.64,1) 140ms both' }}
          >
            <span
              className={`${iconBaseClass} ${getScaleClass(2)} bg-gradient-to-b from-[#34634c] via-[#234736] to-[#162d22]`}
            >
              {glossSweepSpan('3.1s')}
              <PhoneCall
                strokeWidth={2}
                className="relative z-10 h-[18px] w-[18px] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"
              />
              <span className={tooltipClass}>Call +91 84454 11639</span>
            </span>
          </a>

          {/* 4. Email */}
          <a
            href="mailto:sonukumar6267@gmail.com?subject=Yoga%20Class%20Enquiry"
            aria-label="Email VedantYogkulam"
            onMouseEnter={() => setHoveredIdx(3)}
            onClick={() => trackEvent('dock_email_click', { page_path: pathname || '/' })}
            style={{ animation: 'dock-pop-in 0.48s cubic-bezier(0.34,1.56,0.64,1) 210ms both' }}
          >
            <span
              className={`${iconBaseClass} ${getScaleClass(3)} bg-gradient-to-b from-[#54aaff] via-[#2d84f5] to-[#175ec4]`}
            >
              {glossSweepSpan('4.4s')}
              <Mail
                strokeWidth={2}
                className="relative z-10 h-[18px] w-[18px] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"
              />
              <span className={tooltipClass}>Email Us</span>
            </span>
          </a>
        </div>
      </aside>

      {/* Mobile Tap-Away Backdrop */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-[1.5px] transition-opacity duration-300 md:hidden"
        />
      )}

      {/* Mobile WhatsApp-Style Single FAB + Upward Staggered Speed Dial (< md) */}
      <aside
        aria-label="Quick contact actions"
        className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 md:hidden"
      >
        {/* Upward Animated 4-Button Stack */}
        <div
          className={`flex flex-col items-end gap-2.5 ${
            mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {mobileActions.map((item, idx) => {
            const inner = (
              <>
                <span
                  style={{ transitionDelay: mobileOpen ? `${(3 - idx) * 45 + 40}ms` : '0ms' }}
                  className={`rounded-full border border-white/80 bg-white/92 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-ink shadow-[0_8px_22px_rgba(12,24,18,0.16)] backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    mobileOpen ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-b ${item.gradient} text-white shadow-[0_10px_22px_rgba(15,28,22,0.28),inset_0_1px_1px_rgba(255,255,255,0.65)] after:pointer-events-none after:absolute after:inset-x-1.5 after:top-0.5 after:h-[40%] after:rounded-t-full after:bg-gradient-to-b after:from-white/40 after:to-transparent`}
                >
                  {glossSweepSpan(`${idx * 0.9}s`)}
                  <span className="relative z-10">{item.icon}</span>
                </span>
              </>
            );

            const animStyle = {
              transitionDelay: item.delay,
            };
            const rowClass = `flex items-center gap-2.5 transition-all duration-[420ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 ${
              mobileOpen
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-6 scale-75 opacity-0'
            }`;

            if (item.href) {
              return (
                <a
                  key={item.key}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  aria-label={item.label}
                  onClick={item.onClick}
                  style={animStyle}
                  className={rowClass}
                >
                  {inner}
                </a>
              );
            }

            return (
              <button
                key={item.key}
                type="button"
                aria-label={item.label}
                onClick={item.onClick}
                style={animStyle}
                className={rowClass}
              >
                {inner}
              </button>
            );
          })}
        </div>

        {/* Single Bottom-Right Trigger Button */}
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close quick contact menu' : 'Open quick contact menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`relative flex h-13 w-13 items-center justify-center rounded-full transition-all duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90 ${
            mobileOpen
              ? 'rotate-90 bg-gradient-to-b from-[#2b4c3b] to-[#16271f] text-white shadow-[0_14px_28px_rgba(15,28,22,0.35),inset_0_1px_1px_rgba(255,255,255,0.45)]'
              : `dock-fab-float bg-gradient-to-b from-[#3ae070] via-[#25d366] to-[#149e48] text-white ${
                  compact ? 'scale-[0.88] opacity-90' : 'scale-100 opacity-100'
                }`
          }`}
        >
          {!mobileOpen && glossSweepSpan('0.6s')}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-0.5 h-[42%] rounded-t-full bg-gradient-to-b from-white/45 to-transparent"
          />
          {!mobileOpen && (
            <span className="absolute -right-0.5 -top-0.5 z-20 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-80" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-white bg-coral" />
            </span>
          )}
          <span
            className={`relative z-10 transition-all duration-300 ${
              mobileOpen ? '-rotate-90 scale-100' : 'rotate-0 scale-100'
            }`}
          >
            {mobileOpen ? (
              <X size={22} strokeWidth={2.4} />
            ) : (
              <WhatsAppIcon className="h-6 w-6" />
            )}
          </span>
        </button>
      </aside>
    </>
  );
}
