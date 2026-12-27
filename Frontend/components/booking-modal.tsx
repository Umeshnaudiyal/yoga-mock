'use client';

import {
  CSSProperties,
  FormEvent,
  PointerEvent as ReactPointerEvent,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getProviders, signIn, useSession } from 'next-auth/react';
import {
  ArrowRight,
  Check,
  Flower2,
  LoaderCircle,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { COUNTRY_OPTIONS, CountryOption, DialPhoneInput } from './country-dial';
import { CustomSelect, CustomSelectOption } from './custom-select';
import { apiRequest, type EnquiryFormOptionsResponse } from '../lib/backend-api';
import { trackEvent } from '../lib/analytics';

type BookingContextValue = {
  openBooking: (defaultInterest?: string) => void;
  closeBooking: () => void;
};

const BookingModalContext = createContext<BookingContextValue>({
  openBooking: () => { },
  closeBooking: () => { },
});

export function useBookingModal() {
  return useContext(BookingModalContext);
}

const INTEREST_OPTIONS: readonly CustomSelectOption[] = [
  { value: '1-on-1 Free Trial', label: '1-on-1 Trial', hint: 'Personal intro session' },
  { value: 'Live Group Classes', label: 'Live Group', hint: 'Small weekly cohorts' },
  { value: 'Ashtanga Vinyasa YTTC', label: 'Ashtanga YTTC', hint: 'Teacher certification' },
  { value: '200 Hour Teacher Training', label: '200-Hr YTTC', hint: 'RYT-200 foundation' },
  { value: 'Beginner Yoga Journey', label: 'Beginner Yoga', hint: 'Guided first steps' },
  { value: 'VedantYogkulam Retreats', label: 'Retreats', hint: 'Himalayan immersions' },
];

const LOCATION_OPTIONS: readonly CustomSelectOption[] = [
  { value: 'Live Online', label: 'Live Online', hint: 'Worldwide via Zoom' },
  { value: 'Rishikesh, India', label: 'Rishikesh, India', hint: 'Chandreswar Nagar campus' },
  { value: 'Hybrid Program', label: 'Hybrid Program', hint: 'Online + Rishikesh' },
];

const DATE_OPTIONS: readonly CustomSelectOption[] = [
  { value: 'Flexible · Next available', label: 'Flexible · Next available', hint: 'Fastest batch match' },
  { value: 'Morning Window', label: 'Morning Window', hint: 'Sunrise & early slots' },
  { value: 'Midday / Afternoon', label: 'Midday / Afternoon', hint: 'Daytime schedule' },
  { value: 'Evening Window', label: 'Evening Window', hint: 'After-work relaxation' },
  { value: 'Weekend Batch', label: 'Weekend Batch', hint: 'Saturday & Sunday' },
  { value: 'Upcoming Monthly Intake', label: 'Upcoming Monthly Intake', hint: 'YTTC & retreats' },
];

type ModalFields = {
  fullName: string;
  email: string;
  phone: string;
  interest: string;
  location: string;
  preferredDates: string;
  goalNote: string;
  consent: boolean;
};

type RequiredModalKey = 'fullName' | 'email' | 'phone';

const INITIAL_MODAL_FIELDS: ModalFields = {
  fullName: '',
  email: '',
  phone: '',
  interest: '1-on-1 Free Trial',
  location: 'Live Online',
  preferredDates: '',
  goalNote: '',
  consent: true,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXIT_DURATION_MS = 680;

function fieldBoxClass(hasError?: boolean) {
  return `rounded-lg border px-3 py-2 transition-all duration-300 focus-within:bg-white focus-within:ring-2 sm:rounded-xl sm:px-3.5 sm:py-2 ${hasError
      ? 'border-coral/70 bg-coral/[0.04] ring-2 ring-coral/15 focus-within:border-coral'
      : 'border-sage/18 bg-sage-pale/45 hover:border-sage/35 focus-within:border-forest/45 focus-within:ring-sage/15'
    }`;
}

function revealMotion(entered: boolean, delayMs: number): {
  className: string;
  style: CSSProperties;
} {
  return {
    className: `transition-[opacity,transform] duration-[680ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${entered ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`,
    style: { transitionDelay: entered ? `${delayMs}ms` : '0ms' },
  };
}

/** Global enquiry popup modal with serene slow animations and scroll-behavior management. */
export function BookingModalProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session, update: updateSession } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isEntered, setIsEntered] = useState(false);
  const [sheetHeightPx, setSheetHeightPx] = useState<number | null>(null);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<
    'phone' | 'interest' | 'location' | 'dates' | null
  >(null);
  const [fields, setFields] = useState<ModalFields>(INITIAL_MODAL_FIELDS);
  const [dialCountry, setDialCountry] = useState<CountryOption>(COUNTRY_OPTIONS[0]);
  const [errors, setErrors] = useState<Partial<Record<RequiredModalKey, string>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showManualIdentity, setShowManualIdentity] = useState(false);
  const [programOptions, setProgramOptions] = useState<readonly CustomSelectOption[]>(INTEREST_OPTIONS);
  const [locationOptions, setLocationOptions] = useState<readonly CustomSelectOption[]>(LOCATION_OPTIONS);

  const closeTimerRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const sheetCardRef = useRef<HTMLDivElement>(null);
  const dragMetaRef = useRef<{
    pointerId: number;
    startY: number;
    startHeight: number;
    lastHeight: number;
    moved: boolean;
  } | null>(null);

  const clearScheduledMotion = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearScheduledMotion();
  }, [clearScheduledMotion]);

  useEffect(() => {
    let active = true;
    getProviders()
      .then((providers) => {
        if (active && providers?.google) {
          setGoogleAvailable(true);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<EnquiryFormOptionsResponse>('/bookings/form-options')
      .then((res) => {
        if (!active) return;
        if (res.data.programOptions?.length) {
          setProgramOptions(res.data.programOptions);
        }
        if (res.data.locationOptions?.length) {
          setLocationOptions(res.data.locationOptions);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  const effectiveFullName = fields.fullName || session?.user?.name || '';
  const effectiveEmail = fields.email || session?.user?.email || '';
  const isVerifiedSessionStep = Boolean(session?.user?.email) && !showManualIdentity;

  const handleGoogleVerifyClick = useCallback(() => {
    if (typeof window === 'undefined') return;
    setGoogleLoading(true);
    setSubmitError(null);

    const width = 480;
    const height = 620;
    const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
    const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
    const popup = window.open(
      '/google-verify',
      'vedantGoogleVerify',
      `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
    );

    if (!popup) {
      const returnUrl = `${window.location.pathname}?openEnquiry=1`;
      void signIn('google', { callbackUrl: returnUrl });
      return;
    }

    let settled = false;
    let channel: BroadcastChannel | null = null;

    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      window.clearInterval(closedPoll);
      if (channel) channel.close();
    };

    const completeVerification = () => {
      if (settled) return;
      settled = true;
      cleanup();
      void updateSession().finally(() => {
        setGoogleLoading(false);
        setShowManualIdentity(false);
        window.setTimeout(() => {
          document.getElementById('modal-phone')?.focus();
        }, 80);
      });
    };

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'vedant-google-verified') {
        completeVerification();
      }
    };

    window.addEventListener('message', onMessage);
    try {
      channel = new BroadcastChannel('vedant-google-verify');
      channel.onmessage = (event) => {
        if (event.data?.type === 'vedant-google-verified') {
          completeVerification();
        }
      };
    } catch {
      // BroadcastChannel unsupported fallback
    }

    const closedPoll = window.setInterval(() => {
      if (popup.closed) {
        cleanup();
        setGoogleLoading(false);
      }
    }, 400);
  }, [updateSession]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('openEnquiry') !== '1') return;
    params.delete('openEnquiry');
    const cleanSearch = params.toString();
    const nextUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);
    const raf = window.requestAnimationFrame(() => {
      setIsMounted(true);
      setIsOpen(true);
      setIsEntered(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [pathname]);

  useEffect(() => {
    const handleSamePageAnchorClick = (event: globalThis.MouseEvent) => {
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
      if (anchor.target && anchor.target !== '_self') return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || !rawHref.includes('#') || rawHref === '#') return;

      let resolvedUrl: URL;
      try {
        resolvedUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (
        resolvedUrl.origin !== window.location.origin ||
        resolvedUrl.pathname !== window.location.pathname ||
        !resolvedUrl.hash ||
        resolvedUrl.hash === '#'
      ) {
        return;
      }

      const targetId = decodeURIComponent(resolvedUrl.hash.slice(1));
      const destination = document.getElementById(targetId);
      if (!destination) return;

      event.preventDefault();
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      destination.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });

      if (window.location.hash !== resolvedUrl.hash) {
        window.history.replaceState(null, '', resolvedUrl.hash);
      }
    };

    document.addEventListener('click', handleSamePageAnchorClick, true);
    return () => document.removeEventListener('click', handleSamePageAnchorClick, true);
  }, []);

  const openBooking = useCallback(
    (defaultInterest?: string) => {
      clearScheduledMotion();
      dragMetaRef.current = null;
      if (sheetCardRef.current) {
        sheetCardRef.current.style.transform = '';
      }
      setIsDraggingSheet(false);
      setSheetHeightPx(null);
      setStatus('idle');
      setErrors({});
      trackEvent('open_booking_modal', {
        interest: defaultInterest || '1-on-1 Free Trial',
      });

      const user = session?.user;
      let matchedDial: CountryOption | null = null;
      let strippedPhone = '';
      if (user?.phone) {
        const rawPhone = user.phone.trim();
        const foundCountry = [...COUNTRY_OPTIONS]
          .sort((a, b) => b.dial.length - a.dial.length)
          .find((opt) => rawPhone.startsWith(opt.dial));
        if (foundCountry) {
          matchedDial = foundCountry;
          strippedPhone = rawPhone.slice(foundCountry.dial.length).replace(/^[\s-]+/, '');
        } else {
          strippedPhone = rawPhone;
        }
      }
      if (matchedDial) {
        setDialCountry(matchedDial);
      }

      setFields((prev) => ({
        ...prev,
        ...(defaultInterest ? { interest: defaultInterest } : {}),
        fullName: prev.fullName || user?.name || '',
        email: prev.email || user?.email || '',
        phone: prev.phone || strippedPhone || '',
      }));
      setIsMounted(true);
      setIsOpen(true);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        setIsEntered(true);
        return;
      }

      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = window.requestAnimationFrame(() => {
          setIsEntered(true);
          frameRef.current = null;
        });
      });
    },
    [clearScheduledMotion, session]
  );

  const closeBooking = useCallback(() => {
    clearScheduledMotion();
    dragMetaRef.current = null;
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = '';
    }
    setIsDraggingSheet(false);
    setActiveDropdown(null);
    setIsOpen(false);
    setIsEntered(false);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsMounted(false);
      setSheetHeightPx(null);
      return;
    }

    closeTimerRef.current = window.setTimeout(() => {
      setIsMounted(false);
      setSheetHeightPx(null);
      closeTimerRef.current = null;
    }, EXIT_DURATION_MS);
  }, [clearScheduledMotion]);

  const toggleSheetDetent = useCallback(() => {
    const vh = window.innerHeight;
    const currentHeight = sheetCardRef.current?.getBoundingClientRect().height ?? vh * 0.85;
    const isNearFull = currentHeight >= vh * 0.8;
    setSheetHeightPx(Math.round(vh * (isNearFull ? 0.56 : 0.94)));
  }, []);

  const handleSheetPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const target = event.target as Element | null;
    if (target?.closest('a, button:not([data-drag-handle])')) return;

    const cardRect = sheetCardRef.current?.getBoundingClientRect();
    if (!cardRect) return;

    dragMetaRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startHeight: cardRect.height,
      lastHeight: cardRect.height,
      moved: false,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDraggingSheet(true);
  }, []);

  const handleSheetPointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== event.pointerId) return;

    const dragDownPx = event.clientY - meta.startY;
    if (!meta.moved && Math.abs(dragDownPx) > 5) {
      meta.moved = true;
    }

    if (dragDownPx > 0) {
      // GPU-accelerated downward pull-to-dismiss (zero layout reflow)
      meta.lastHeight = -dragDownPx;
      if (sheetCardRef.current) {
        sheetCardRef.current.style.transform = `translate3d(0, ${Math.round(dragDownPx)}px, 0)`;
      }
      return;
    }

    // Dragging upward expands the sheet smoothly
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = '';
    }
    const vh = window.innerHeight;
    const nextHeight = Math.round(Math.min(vh * 0.96, Math.max(meta.startHeight, meta.startHeight - dragDownPx)));
    meta.lastHeight = nextHeight;
    if (sheetCardRef.current) {
      sheetCardRef.current.style.setProperty('--sheet-h', `${nextHeight}px`);
    }
  }, []);

  const handleSheetPointerEnd = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const meta = dragMetaRef.current;
      if (!meta || meta.pointerId !== event.pointerId) return;

      dragMetaRef.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      setIsDraggingSheet(false);

      const target = event.target as Element | null;
      if (!meta.moved) {
        if (sheetCardRef.current) {
          sheetCardRef.current.style.transform = '';
        }
        if (target?.closest('[data-drag-handle]')) {
          toggleSheetDetent();
        }
        return;
      }

      // Easy swipe-down dismiss: pulling down >= 85px closes smoothly without getting stuck
      if (meta.lastHeight < 0) {
        const pulledDownPx = -meta.lastHeight;
        if (sheetCardRef.current) {
          sheetCardRef.current.style.transform = '';
        }
        if (pulledDownPx >= 85) {
          closeBooking();
        }
        return;
      }

      const vh = window.innerHeight;
      if (meta.lastHeight / vh >= 0.85) {
        setSheetHeightPx(Math.round(vh * 0.94));
      } else {
        setSheetHeightPx(Math.round(vh * 0.88));
      }
    },
    [closeBooking, toggleSheetDetent]
  );

  useEffect(() => {
    if (!isMounted) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBooking();
    };

    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPadding = document.body.style.paddingRight;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = `${scrollbarGap}px`;
    }

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevBodyPadding;
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMounted, closeBooking]);

  const updateField = <K extends keyof ModalFields>(key: K, value: ModalFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<Record<RequiredModalKey, string>> = {};
    if (!effectiveFullName.trim()) nextErrors.fullName = 'Please enter your name.';
    if (fields.phone.replace(/\D/g, '').length < 6) {
      nextErrors.phone = 'Please enter your phone number.';
    }
    if (!EMAIL_RE.test(effectiveEmail.trim())) nextErrors.email = 'Please enter your email address.';

    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus('submitting');
    try {
      await apiRequest('/bookings', {
        method: 'POST',
        accessToken: session?.accessToken,
        body: {
          fullName: effectiveFullName.trim(),
          email: effectiveEmail.trim(),
          phone: `${dialCountry.dial} ${fields.phone.trim()}`.trim(),
          programInterest: fields.interest,
          preferredLocation: fields.location,
          preferredTiming: fields.preferredDates || 'Flexible Timing',
          query: fields.goalNote.trim(),
          source: 'booking_modal',
        },
      });
      trackEvent('generate_lead', {
        lead_source: 'booking_modal',
        program_interest: fields.interest,
        preferred_location: fields.location,
      });
      setStatus('submitted');
    } catch (error) {
      setStatus('idle');
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not submit your enquiry right now. Please try again or reach us on WhatsApp.'
      );
    }
  };

  const handleResetAndClose = () => {
    closeBooking();
    window.setTimeout(() => {
      setFields(INITIAL_MODAL_FIELDS);
      setDialCountry(COUNTRY_OPTIONS[0]);
      setErrors({});
      setStatus('idle');
    }, EXIT_DURATION_MS);
  };

  const asideHeaderReveal = revealMotion(isEntered, 120);
  const asideFooterReveal = revealMotion(isEntered, 460);
  const formHeaderReveal = revealMotion(isEntered, 140);
  const fieldNameReveal = revealMotion(isEntered, 200);
  const fieldPhoneReveal = revealMotion(isEntered, 260);
  const fieldEmailReveal = revealMotion(isEntered, 320);
  const fieldProgramReveal = revealMotion(isEntered, 380);
  const fieldDatesReveal = revealMotion(isEntered, 440);
  const fieldQueryReveal = revealMotion(isEntered, 500);
  const fieldActionReveal = revealMotion(isEntered, 560);

  return (
    <BookingModalContext.Provider value={{ openBooking, closeBooking }}>
      {children}

      {isMounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Begin your yogic journey"
          aria-hidden={!isOpen}
          onClick={closeBooking}
          className={`fixed inset-0 z-[90] flex items-end justify-center p-0 transition-[opacity,backdrop-filter,background-color] duration-[720ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:items-center md:p-5 ${isEntered
              ? 'pointer-events-auto bg-forest/55 opacity-100 backdrop-blur-[5px]'
              : 'pointer-events-none bg-forest/0 opacity-0 backdrop-blur-none'
            }`}
        >
          <div
            ref={sheetCardRef}
            onClick={(event) => event.stopPropagation()}
            style={
              sheetHeightPx !== null
                ? ({ ['--sheet-h' as string]: `${sheetHeightPx}px` } as CSSProperties)
                : undefined
            }
            className={`grid w-full max-w-[850px] overflow-hidden rounded-t-2xl border border-b-0 border-sage/20 bg-white shadow-[0_32px_85px_rgba(14,28,20,0.36)] will-change-[transform,opacity,height] max-md:h-[var(--sheet-h,88dvh)] max-md:max-h-[96dvh] max-md:grid-rows-[minmax(0,1fr)] md:max-h-[93dvh] md:grid-cols-[0.86fr_1.14fr] md:rounded-2xl md:border-b ${isDraggingSheet
                ? 'transition-none'
                : 'transition-[height,opacity,transform] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
              } ${isEntered
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-full opacity-0 md:translate-y-9 md:scale-[0.96]'
              }`}
          >
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-[linear-gradient(155deg,#19382a_0%,#214c38_55%,#163023_100%)] p-7 text-white md:flex">
              <Flower2
                size={210}
                strokeWidth={0.7}
                aria-hidden="true"
                className="animate-float-slow pointer-events-none absolute -bottom-12 -right-12 text-white/[0.06]"
              />

              <div className="relative z-10">
                <div className={asideHeaderReveal.className} style={asideHeaderReveal.style}>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-sand backdrop-blur-xs">
                    <Flower2 size={20} strokeWidth={1.6} />
                  </span>

                  <p className="mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9be0ad]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#9be0ad]" />
                    <span>Admissions &amp; Sessions Open 2026–27</span>
                  </p>

                  <h3 className="mt-2.5 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-white">
                    Begin your <span className="text-[#8ed39f]">yogic journey</span>
                  </h3>

                  <p className="mt-3 text-[13px] leading-5 text-white/78">
                    Tell us the class, training batch, or intro session that suits you. Our team
                    replies personally with schedule, fees, and stay details.
                  </p>
                </div>

                <div className="mt-6 divide-y divide-white/10 border-t border-white/10">
                  {[
                    {
                      icon: ShieldCheck,
                      title: 'Yoga Alliance Certified',
                      detail: 'RYT-100, 200, 300 & 500 programs',
                    },
                    {
                      icon: Users,
                      title: 'Small Personal Batches',
                      detail: 'Real-time posture & breath guidance',
                    },
                    {
                      icon: Sun,
                      title: 'Satvik Living & Online',
                      detail: 'Practice live globally or in Rishikesh',
                    },
                  ].map(({ icon: Icon, title, detail }, index) => {
                    const rowReveal = revealMotion(isEntered, 220 + index * 85);
                    return (
                      <div
                        key={title}
                        className={`flex items-center gap-3 py-3 ${rowReveal.className}`}
                        style={rowReveal.style}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/8 text-[#9be0ad]">
                          <Icon size={15} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white">{title}</p>
                          <p className="text-[11px] text-white/65">{detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                className={`relative z-10 mt-5 border-t border-white/10 pt-4 ${asideFooterReveal.className}`}
                style={asideFooterReveal.style}
              >
                <p className="mb-2.5 text-[11px] font-medium text-white/65">Rather talk first?</p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="https://wa.me/918445411639"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-forest shadow-sm transition hover:bg-sand"
                  >
                    <MessageCircle size={13} className="text-[#235c3d]" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href="tel:+918445411639"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/16"
                  >
                    <Phone size={12} />
                    <span>+91 84454 11639</span>
                  </a>
                </div>
              </div>
            </aside>

            <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white md:max-h-[93dvh]">
              <div
                onPointerDown={handleSheetPointerDown}
                onPointerMove={handleSheetPointerMove}
                onPointerUp={handleSheetPointerEnd}
                onPointerCancel={handleSheetPointerEnd}
                className="relative shrink-0 touch-none select-none overflow-hidden bg-[linear-gradient(150deg,#183629_0%,#214c38_58%,#152f22_100%)] px-4 pb-4 pt-1 text-white md:hidden cursor-grab active:cursor-grabbing"
              >
                <Flower2
                  size={136}
                  strokeWidth={0.75}
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-7 right-6 text-white/[0.08]"
                />
                <button
                  type="button"
                  data-drag-handle="true"
                  onClick={(event) => {
                    if (event.detail === 0) toggleSheetDetent();
                  }}
                  aria-label="Drag up or down to resize, or activate to toggle enquiry sheet height"
                  className="relative z-10 mx-auto flex w-full cursor-grab items-center justify-center pb-2.5 pt-2 touch-none focus:outline-none active:cursor-grabbing"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${isDraggingSheet ? 'w-12 bg-white/80' : 'w-10 bg-white/40 hover:bg-white/65'
                      }`}
                  />
                </button>
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-[19px] font-extrabold leading-[1.12] tracking-[-0.03em] text-white">
                      Begin your
                      <span className="block text-[#8ed39f]">yogic journey</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href="https://wa.me/918445411639"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Chat on WhatsApp"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#235c3d] shadow-md transition active:scale-95"
                    >
                      <MessageCircle size={17} strokeWidth={2} />
                    </a>
                    <a
                      href="tel:+918445411639"
                      aria-label="Call +91 84454 11639"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-xs transition hover:bg-white/20 active:scale-95"
                    >
                      <Phone size={15} strokeWidth={2} />
                    </a>
                    <button
                      type="button"
                      onClick={closeBooking}
                      aria-label="Close booking popup"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-xs transition hover:bg-white/20 active:scale-95"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div
                style={{ WebkitOverflowScrolling: 'touch' }}
                className="flex-1 touch-pan-y overscroll-contain scroll-smooth overflow-y-auto px-3.5 pb-5 pt-3.5 sm:px-6 sm:py-5 md:px-7 md:py-6"
              >
                <div
                  className={`hidden items-start justify-between gap-3 md:flex ${formHeaderReveal.className}`}
                  style={formHeaderReveal.style}
                >
                  <div>
                    <h2
                      id="booking-modal-title"
                      className="font-display text-[22px] font-extrabold tracking-[-0.025em] text-ink"
                    >
                      Reserve your spot
                    </h2>
                    <p className="mt-0.5 text-[13px] text-ink/58">
                      Limited seats in upcoming live classes and training batches.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeBooking}
                    aria-label="Close booking popup"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sage/20 bg-sage-pale/60 text-ink/70 transition hover:bg-forest hover:text-white"
                  >
                    <X size={15} />
                  </button>
                </div>

                {status === 'submitted' ? (
                  <div className="animate-fade-up py-7 text-center sm:py-10">
                    <span className="animate-soft-pulse mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-sand">
                      <Check size={24} strokeWidth={2.5} />
                    </span>
                    <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
                      Enquiry confirmed
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-extrabold text-ink">
                      Namaste, {effectiveFullName.trim().split(/\s+/)[0] || 'friend'}.
                    </h3>
                    <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-ink/65 sm:text-sm">
                      Thank you for reaching out. Our team will connect on WhatsApp (
                      {dialCountry.dial} {fields.phone.trim()}) and{' '}
                      <span className="font-semibold text-forest">{effectiveEmail}</span> within 24
                      hours.
                    </p>

                    <dl className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-2.5 rounded-xl border border-sage/15 bg-sage-pale/45 p-3.5 text-left text-xs">
                      <div>
                        <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink/45">
                          Program
                        </dt>
                        <dd className="mt-0.5 truncate font-semibold text-ink">{fields.interest}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink/45">
                          Location
                        </dt>
                        <dd className="mt-0.5 truncate font-semibold text-ink">{fields.location}</dd>
                      </div>
                    </dl>

                    <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={handleResetAndClose}
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-sage sm:w-auto"
                      >
                        <span>Done</span>
                        <Check size={14} />
                      </button>
                      <Link
                        href="/classes"
                        onClick={closeBooking}
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-sage/25 px-5 py-2 text-xs font-bold uppercase tracking-[0.1em] text-forest transition hover:bg-sage-pale sm:w-auto"
                      >
                        <span>Browse classes</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="mt-0 space-y-2.5 sm:space-y-3 md:mt-4">
                    {/* 1-Click Google Email Verification Bar / Step 2 Verified Identity */}
                    {session?.user?.email ? (
                      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/75 px-3.5 py-2.5 text-[11px]">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-2xs">
                            <Check size={13} strokeWidth={2.8} />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-bold text-emerald-950">
                                {effectiveFullName || 'Verified Guest'}
                              </span>
                              <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                                {session.user.provider === 'google' ? 'Google Verified' : 'Verified'}
                              </span>
                            </div>
                            <p className="truncate text-[11px] text-emerald-800/85">
                              {effectiveEmail}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowManualIdentity((v) => !v)}
                          className="shrink-0 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[10px] font-bold text-emerald-800 transition hover:bg-emerald-100"
                        >
                          {showManualIdentity ? 'Compact' : 'Edit'}
                        </button>
                      </div>
                    ) : (
                      googleAvailable && (
                        <div className="space-y-2.5 pb-0.5">
                          <button
                            type="button"
                            disabled={googleLoading}
                            onClick={handleGoogleVerifyClick}
                            className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-left shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_24px_rgba(15,23,42,0.1)] active:translate-y-0 disabled:opacity-60"
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white shadow-2xs ring-1 ring-slate-200/80">
                                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                                  <path
                                    fill="#4285F4"
                                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                                  />
                                  <path
                                    fill="#34A853"
                                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                                  />
                                  <path
                                    fill="#FBBC05"
                                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                                  />
                                  <path
                                    fill="#EA4335"
                                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                                  />
                                </svg>
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-[13px] font-semibold text-slate-900">
                                  {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
                                </span>
                                <span className="block truncate text-[10.5px] text-slate-500">
                                  Instant email verification &amp; auto-fill
                                </span>
                              </span>
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-semibold text-slate-700 transition-colors group-hover:bg-forest group-hover:text-white">
                              <span>Verify</span>
                              <ArrowRight size={11} className="transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </button>

                          <div className="flex items-center gap-2.5 px-1">
                            <span className="h-px flex-1 bg-sage/15" />
                            <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink/40">
                              or enter details
                            </span>
                            <span className="h-px flex-1 bg-sage/15" />
                          </div>
                        </div>
                      )
                    )}

                    {!isVerifiedSessionStep && (
                      <div className={fieldNameReveal.className} style={fieldNameReveal.style}>
                        <div className={fieldBoxClass(Boolean(errors.fullName))}>
                          <label
                            htmlFor="modal-name"
                            className="block text-[10px] font-semibold tracking-[0.02em] text-ink/60"
                          >
                            Full Name <span className="text-coral">*</span>
                          </label>
                          <input
                            id="modal-name"
                            type="text"
                            size={1}
                            autoComplete="name"
                            placeholder="Your Name"
                            value={effectiveFullName}
                            onChange={(event) => updateField('fullName', event.target.value)}
                            className="mt-0.5 w-full bg-transparent text-[13px] font-medium text-ink placeholder:text-ink/40 focus:outline-none sm:text-sm"
                          />
                        </div>
                        {errors.fullName && (
                          <p className="mt-1 text-[11px] font-medium text-coral">{errors.fullName}</p>
                        )}
                      </div>
                    )}

                    <div
                      className={`relative ${activeDropdown === 'phone' ? 'z-50' : 'z-20'} ${fieldPhoneReveal.className}`}
                      style={fieldPhoneReveal.style}
                    >
                      <div className={fieldBoxClass(Boolean(errors.phone))}>
                        <label
                          htmlFor="modal-phone"
                          className="block text-[10px] font-semibold tracking-[0.02em] text-ink/60"
                        >
                          Mobile No <span className="text-coral">*</span>
                        </label>
                        <div className="mt-0.5">
                          <DialPhoneInput
                            id="modal-phone"
                            value={fields.phone}
                            dialCountry={dialCountry}
                            placeholder="Phone number"
                            hasError={Boolean(errors.phone)}
                            compact
                            onPhoneChange={(val) => updateField('phone', val)}
                            onDialSelect={setDialCountry}
                            onOpenChange={(isMenuOpen) =>
                              setActiveDropdown(isMenuOpen ? 'phone' : null)
                            }
                          />
                        </div>
                      </div>
                      {errors.phone && (
                        <p className="mt-1 text-[11px] font-medium text-coral">{errors.phone}</p>
                      )}
                    </div>

                    {!isVerifiedSessionStep && (
                      <div className={fieldEmailReveal.className} style={fieldEmailReveal.style}>
                        <div className={fieldBoxClass(Boolean(errors.email))}>
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="modal-email"
                              className="block text-[10px] font-semibold tracking-[0.02em] text-ink/60"
                            >
                              Email ID <span className="text-coral">*</span>
                            </label>
                            {session?.user?.email &&
                              effectiveEmail.trim().toLowerCase() === session.user.email.toLowerCase() && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                                  <Check size={9} strokeWidth={3} />
                                  Verified
                                </span>
                              )}
                          </div>
                          <input
                            id="modal-email"
                            type="email"
                            size={1}
                            autoComplete="email"
                            placeholder="Your email address"
                            value={effectiveEmail}
                            onChange={(event) => updateField('email', event.target.value)}
                            className="mt-0.5 w-full bg-transparent text-[13px] font-medium text-ink placeholder:text-ink/40 focus:outline-none sm:text-sm"
                          />
                        </div>
                        {errors.email && (
                          <p className="mt-1 text-[11px] font-medium text-coral">{errors.email}</p>
                        )}
                      </div>
                    )}

                    <div
                      className={`grid grid-cols-2 gap-2.5 ${activeDropdown === 'interest' || activeDropdown === 'location'
                          ? 'relative z-50'
                          : 'relative z-10'
                        } ${fieldProgramReveal.className}`}
                      style={fieldProgramReveal.style}
                    >
                      <div className={fieldBoxClass(false)}>
                        <label
                          htmlFor="modal-interest"
                          className="block text-[10px] font-semibold tracking-[0.02em] text-ink/60"
                        >
                          Program Interest
                        </label>
                        <div className="mt-0.5">
                          <CustomSelect
                            id="modal-interest"
                            ariaLabel="Program Interest"
                            value={fields.interest}
                            options={programOptions}
                            compact
                            onChange={(val) => updateField('interest', val)}
                            onOpenChange={(isMenuOpen) =>
                              setActiveDropdown(isMenuOpen ? 'interest' : null)
                            }
                          />
                        </div>
                      </div>

                      <div className={fieldBoxClass(false)}>
                        <label
                          htmlFor="modal-location"
                          className="block text-[10px] font-semibold tracking-[0.02em] text-ink/60"
                        >
                          Preferred Location
                        </label>
                        <div className="mt-0.5">
                          <CustomSelect
                            id="modal-location"
                            ariaLabel="Preferred Location"
                            value={fields.location}
                            options={locationOptions}
                            align="right"
                            compact
                            onChange={(val) => updateField('location', val)}
                            onOpenChange={(isMenuOpen) =>
                              setActiveDropdown(isMenuOpen ? 'location' : null)
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div
                      className={`${fieldBoxClass(false)} ${activeDropdown === 'dates' ? 'relative z-50' : 'relative z-10'
                        } ${fieldDatesReveal.className}`}
                      style={fieldDatesReveal.style}
                    >
                      <label
                        htmlFor="modal-dates"
                        className="block text-[10px] font-semibold tracking-[0.02em] text-ink/60"
                      >
                        Preferred Dates &amp; Timing
                      </label>
                      <div className="mt-0.5">
                        <CustomSelect
                          id="modal-dates"
                          ariaLabel="Preferred Dates and Timing"
                          value={fields.preferredDates}
                          options={DATE_OPTIONS}
                          placeholder="Choose your timing"
                          compact
                          onChange={(val) => updateField('preferredDates', val)}
                          onOpenChange={(isMenuOpen) =>
                            setActiveDropdown(isMenuOpen ? 'dates' : null)
                          }
                        />
                      </div>
                    </div>

                    <div
                      className={`${fieldBoxClass(false)} ${fieldQueryReveal.className}`}
                      style={fieldQueryReveal.style}
                    >
                      <label
                        htmlFor="modal-goal"
                        className="block text-[10px] font-semibold tracking-[0.02em] text-ink/60"
                      >
                        Your Query
                      </label>
                      <textarea
                        id="modal-goal"
                        rows={2}
                        value={fields.goalNote}
                        onChange={(event) => updateField('goalNote', event.target.value)}
                        placeholder="Dates, schedule, goals, or anything you'd like to know"
                        className="mt-0.5 min-h-[48px] w-full resize-none bg-transparent text-[13px] text-ink placeholder:text-ink/40 focus:outline-none sm:min-h-[56px] sm:text-sm"
                      />
                    </div>

                    <div className={`space-y-2.5 ${fieldActionReveal.className}`} style={fieldActionReveal.style}>
                      {submitError && (
                        <p
                          role="alert"
                          className="rounded-lg border border-coral/30 bg-coral/10 px-3 py-2 text-[11px] font-medium text-coral"
                        >
                          {submitError}
                        </p>
                      )}

                      <label className="flex cursor-pointer items-start gap-2.5 pt-0.5 text-[11px] leading-4 text-ink/55">
                        <input
                          type="checkbox"
                          checked={fields.consent}
                          onChange={(event) => updateField('consent', event.target.checked)}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-sage/35 accent-[#233b30]"
                        />
                        <span>
                          By sending this enquiry, you consent to receiving session updates and batch
                          details via WhatsApp and email.
                        </span>
                      </label>

                      <button
                        type="submit"
                        disabled={status === 'submitting'}
                        className="group inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#235c3d] px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_28px_rgba(35,92,61,0.28)] transition hover:bg-forest disabled:cursor-wait disabled:opacity-80"
                      >
                        <span>{status === 'submitting' ? 'Sending enquiry...' : 'Send Enquiry'}</span>
                        {status === 'submitting' ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <ArrowRight
                            size={15}
                            className="transition-transform group-hover:translate-x-0.5"
                          />
                        )}
                      </button>

                      <p className="pt-0.5 text-center text-[11px] text-ink/55">
                        Prefer a full page?{' '}
                        <Link
                          href="/contact"
                          onClick={closeBooking}
                          className="font-bold text-[#235c3d] transition hover:text-forest"
                        >
                          Open the enquiry page →
                        </Link>
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </BookingModalContext.Provider>
  );
}
