'use client';

import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useSession } from 'next-auth/react';
import {
  ArrowRight,
  CheckCircle2,
  Flower2,
  HeartHandshake,
  Loader2,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/backend-api';
import { trackEvent } from '../lib/analytics';
import { FooterMandala } from './footer-enquiry-banner';
import { useMemberAuthModal } from './member-auth-modal';
import { Reveal } from './reveal';

const RATING_LABELS = [
  'Needs improvement',
  'Good start',
  'Helpful practice',
  'Great guidance',
  'Transformative experience!',
];

/**
 * Full-width animated Public Rating & Community Feedback section placed right above
 * the footer across every page, letting visitors rate the website via MemberAuthModal.
 */
export function FooterPublicRatingSection() {
  const { data: session, status } = useSession();
  const { openMemberAuth } = useMemberAuthModal();

  const [averageRating, setAverageRating] = useState(4.9);
  const [totalCount, setTotalCount] = useState(100);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedRating, setSelectedRating] = useState(5);

  const [composerMounted, setComposerMounted] = useState(false);
  const [composerEntered, setComposerEntered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const sheetCardRef = useRef<HTMLDivElement>(null);
  const dragMetaRef = useRef<{ pointerId: number; startY: number; pulledPx: number } | null>(null);

  const [programLabel, setProgramLabel] = useState('Live Online Cohort');
  const [quote, setQuote] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ averageRating: number; totalCount: number }>('/reviews')
      .then((res) => {
        if (cancelled || !res.data) return;
        if (res.data.averageRating) setAverageRating(res.data.averageRating);
        if (res.data.totalCount) setTotalCount(res.data.totalCount);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  const openComposer = useCallback(() => {
    dragMetaRef.current = null;
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = '';
    }
    setIsDragging(false);
    setComposerMounted(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setComposerEntered(true);
      });
    });
  }, []);

  const closeComposer = useCallback(() => {
    dragMetaRef.current = null;
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = '';
    }
    setIsDragging(false);
    setComposerEntered(false);
    window.setTimeout(() => {
      setComposerMounted(false);
    }, 360);
  }, []);

  useEffect(() => {
    if (!composerMounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeComposer();
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEsc);
    };
  }, [closeComposer, composerMounted]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as Element | null)?.closest('button:not([data-drag-handle])')) return;
    dragMetaRef.current = { pointerId: e.pointerId, startY: e.clientY, pulledPx: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    const pull = Math.max(0, e.clientY - meta.startY);
    meta.pulledPx = pull;
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = `translate3d(0, ${Math.round(pull)}px, 0)`;
    }
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = '';
    }
    if (meta.pulledPx >= 85) {
      closeComposer();
    }
  };

  const handleStarClick = (stars: number) => {
    setSelectedRating(stars);
    setError(null);
    setSubmitted(false);

    if (status === 'loading') return;

    if (status !== 'authenticated' || !session?.user) {
      try {
        sessionStorage.setItem('vedant_open_review_after_auth', String(stars));
      } catch {
        // Ignore storage errors
      }
      openMemberAuth({
        mode: 'register',
        subtitle: 'Create your free account or sign in to submit your rating.',
        onAuthenticated: () => {
          try {
            sessionStorage.removeItem('vedant_open_review_after_auth');
          } catch {
            // Ignore
          }
          openComposer();
        },
      });
      return;
    }

    openComposer();
  };

  const handleSwitchAccount = () => {
    try {
      sessionStorage.setItem('vedant_open_review_after_auth', String(selectedRating));
    } catch {
      // Ignore storage errors
    }
    closeComposer();
    window.setTimeout(() => {
      openMemberAuth({
        mode: 'login',
        subtitle: 'Sign in with a different Google or email account to submit your rating.',
        onAuthenticated: () => {
          try {
            sessionStorage.removeItem('vedant_open_review_after_auth');
          } catch {
            // Ignore
          }
          openComposer();
        },
      });
    }, 180);
  };

  useEffect(() => {
    if (status !== 'authenticated' || !session?.user) return;
    try {
      const pendingStars = sessionStorage.getItem('vedant_open_review_after_auth');
      if (!pendingStars) return;
      sessionStorage.removeItem('vedant_open_review_after_auth');
      const parsed = Number(pendingStars);
      const timer = window.setTimeout(() => {
        if (parsed >= 1 && parsed <= 5) {
          setSelectedRating(parsed);
        }
        openComposer();
      }, 180);
      return () => window.clearTimeout(timer);
    } catch {
      return undefined;
    }
  }, [status, session?.user, openComposer]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status !== 'authenticated' || !session?.user) {
      closeComposer();
      openMemberAuth({
        mode: 'login',
        subtitle: 'Please sign in to submit your rating.',
        onAuthenticated: () => openComposer(),
      });
      return;
    }

    if (!session.accessToken) {
      setError('Your session needs a quick refresh. Please tap "Change" above to sign in again.');
      return;
    }

    if (quote.trim().length < 3 || body.trim().length < 8) {
      setError('Please enter a short headline and a few words about your experience.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{ averageRating: number; totalCount: number }>('/reviews', {
        method: 'POST',
        accessToken: session.accessToken,
        body: {
          rating: selectedRating,
          quote: quote.trim(),
          body: body.trim(),
          programLabel: programLabel.trim() || 'Verified student',
        },
      });
      if (res.data?.averageRating) setAverageRating(res.data.averageRating);
      if (res.data?.totalCount) setTotalCount(res.data.totalCount);
      setSubmitted(true);
      trackEvent('submit_review', {
        rating: selectedRating,
        program_label: programLabel.trim() || 'Verified student',
      });
      setQuote('');
      setBody('');
      window.setTimeout(() => {
        closeComposer();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your rating right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeStars = hoveredStar || selectedRating;

  return (
    <section
      aria-label="Rate Vedant Yogkulam"
      className="relative overflow-hidden border-t border-sage/20 bg-[linear-gradient(150deg,#fbf8f1_0%,#f3ede0_55%,#ece4d4_100%)] px-3 py-9 text-ink sm:px-8 sm:py-16 lg:px-0 lg:py-20"
    >
      {/* Animated Mandala & Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 text-forest/[0.055]"
      >
        <FooterMandala className="h-[360px] w-[360px] sm:h-[440px] sm:w-[440px]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 text-coral/[0.08]"
      >
        <FooterMandala className="h-[340px] w-[340px] sm:h-[420px] sm:w-[420px]" />
      </div>
      <div
        aria-hidden="true"
        style={{ animation: 'orb-breathe 7s ease-in-out infinite' }}
        className="pointer-events-none absolute left-1/3 top-1/4 h-72 w-72 rounded-full bg-coral/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 Cols: Editorial Story & Live Rating Breakdown */}
          <Reveal className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-sage/25 bg-white px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-forest shadow-2xs">
              <Sparkles size={12} className="text-coral" />
              <span>Community Voices · Rishikesh Lineage</span>
            </span>

            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-ink sm:text-4xl lg:text-[46px]">
              Your Practice Shapes
              <span className="block text-forest">Our Living Sanctuary</span>
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70 sm:text-base">
              Whether you joined a live Hatha cohort, a 3/5/7-day workshop, or explored our online guides, your honest rating helps seekers worldwide begin with confidence.
            </p>

            {/* Live Aggregate Score + Breakdown Bars */}
            <div className="mt-5 grid grid-cols-1 items-center gap-4 rounded-xl border border-sage/20 bg-white/90 p-4 shadow-[0_14px_40px_rgba(35,59,48,0.06)] backdrop-blur-xs sm:mt-7 sm:grid-cols-12 sm:gap-6 sm:rounded-2xl sm:p-6">
              <div className="sm:col-span-5 sm:border-r sm:border-sage/15 sm:pr-5">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-extrabold tracking-tight text-forest sm:text-5xl">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-base font-semibold text-ink/45">/ 5.0</span>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className="fill-[#FFA500] text-[#FFA500] drop-shadow-[0_2px_6px_rgba(255,165,0,0.3)]"
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs font-medium text-ink/65">
                  Based on <span className="font-bold text-ink">{totalCount}+</span> verified student ratings
                </p>
              </div>

              <div className="space-y-2 sm:col-span-7">
                {[
                  { label: '5 Stars', pct: '92%' },
                  { label: '4 Stars', pct: '7%' },
                  { label: '3 Stars', pct: '1%' },
                ].map((bar) => (
                  <div key={bar.label} className="flex items-center gap-3 text-xs">
                    <span className="w-14 shrink-0 font-semibold text-ink/70">{bar.label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-sage-pale">
                      <div
                        style={{ width: bar.pct }}
                        className="h-full rounded-full bg-gradient-to-r from-[#FFA500] to-coral transition-all duration-700"
                      />
                    </div>
                    <span className="w-9 text-right font-mono text-[11px] text-ink/55">
                      {bar.pct}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Right 5 Cols: Interactive Animated Star Picker Card */}
          <Reveal delay={110} className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-xl border border-sage/25 bg-white p-4 text-center shadow-[0_22px_60px_rgba(35,59,48,0.1)] sm:rounded-2xl sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-coral/12 blur-2xl"
              />

              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sage">
                Share Your Rating
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-ink sm:text-[26px]">
                How was your experience?
              </h3>
              <p className="mt-1.5 text-xs text-ink/60 sm:text-sm">
                Tap a star below to rate Vedant Yogkulam
              </p>

              {/* Interactive Tactile Star Row */}
              <div
                className="mx-auto mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-sage/20 bg-[#faf7ef] px-4 py-2.5 shadow-inner sm:mt-6 sm:gap-2 sm:rounded-2xl sm:px-5 sm:py-3.5"
                onMouseLeave={() => setHoveredStar(0)}
              >
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const filled = starVal <= activeStars;
                  return (
                    <button
                      key={starVal}
                      type="button"
                      onMouseEnter={() => setHoveredStar(starVal)}
                      onClick={() => handleStarClick(starVal)}
                      aria-label={`Rate ${starVal} out of 5 stars`}
                      className="p-1 transition-transform duration-200 hover:scale-125 active:scale-95"
                    >
                      <Star
                        size={30}
                        className={
                          filled
                            ? 'fill-[#FFA500] text-[#FFA500] drop-shadow-[0_2px_10px_rgba(255,165,0,0.4)]'
                            : 'text-sage/35'
                        }
                      />
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-xs font-bold tracking-wide text-forest">
                {RATING_LABELS[Math.max(0, Math.min(4, activeStars - 1))]}
              </p>

              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => handleStarClick(selectedRating)}
                  className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#183829] via-[#1f4735] to-[#142d21] px-8 py-3.5 text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-[0_14px_30px_rgba(24,56,41,0.28)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(24,56,41,0.36)] active:translate-y-0"
                >
                  <span
                    aria-hidden="true"
                    style={{ animation: 'cta-auto-shine 3.2s ease-in-out infinite' }}
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  />
                  <span className="relative">
                    {status === 'authenticated' ? 'Write Your Review' : 'Sign In & Rate Now'}
                  </span>
                  <ArrowRight
                    size={15}
                    className="relative transition-transform duration-200 group-hover:translate-x-1"
                  />
                </button>
              </div>

              <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-[11px] text-ink/55">
                <ShieldCheck size={13} className="text-emerald-700" />
                <span>Quick Google or Email sign-in · Instant publishing</span>
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Sanctuary-Styled Rating Submission Modal (Matches BookingModal UX & Swipe-to-Dismiss) */}
      {composerMounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Submit Your Website Rating"
          onClick={closeComposer}
          className={`fixed inset-0 z-[95] flex items-end justify-center p-0 transition-[opacity,backdrop-filter,background-color] duration-300 md:items-center md:p-5 ${
            composerEntered
              ? 'bg-forest/55 opacity-100 backdrop-blur-[5px]'
              : 'pointer-events-none bg-forest/0 opacity-0'
          }`}
        >
          <div
            ref={sheetCardRef}
            onClick={(e) => e.stopPropagation()}
            className={`grid w-full max-w-[780px] overflow-hidden rounded-t-2xl border border-b-0 border-sage/20 bg-white text-ink shadow-[0_32px_85px_rgba(14,28,20,0.36)] will-change-transform max-md:max-h-[92dvh] md:max-h-[90dvh] md:grid-cols-[0.82fr_1.18fr] md:rounded-2xl md:border-b ${
              isDragging
                ? 'transition-none'
                : 'transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
            } ${
              composerEntered
                ? 'translate-y-0 scale-100 opacity-100'
                : 'translate-y-full opacity-0 md:translate-y-6 md:scale-[0.96]'
            }`}
          >
            {/* Desktop Sanctuary Art Aside */}
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-[linear-gradient(155deg,#183629_0%,#214c38_56%,#132b20_100%)] p-6 text-white md:flex">
              <Flower2
                size={210}
                strokeWidth={0.7}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -right-12 text-white/[0.06]"
              />
              <div className="relative z-10">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#9be0ad]">
                  <Flower2 size={20} strokeWidth={1.6} />
                </span>
                <p className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9be0ad]">
                  <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                  Share Your Journey
                </p>
                <h3 className="mt-2 font-display text-[26px] font-extrabold leading-[1.12] tracking-[-0.03em] text-white">
                  Rate your
                  <span className="block text-[#9be0ad]">yogic experience</span>
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-white/75">
                  Your authentic words help new students trust live online Hatha, Pranayama, and Rishikesh training cohorts.
                </p>

                <div className="mt-6 space-y-3 border-t border-white/12 pt-5">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#9be0ad]">
                      <HeartHandshake size={15} />
                    </span>
                    <div>
                      <p className="font-bold text-white">Verified Member Review</p>
                      <p className="text-[11px] text-white/65">Published directly under your name</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#9be0ad]">
                      <ShieldCheck size={15} />
                    </span>
                    <div>
                      <p className="font-bold text-white">Takes 20 Seconds</p>
                      <p className="text-[11px] text-white/65">Updates live community score</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 border-t border-white/10 pt-3 text-[11px] text-white/65">
                Logged in as{' '}
                <span className="font-bold text-white">{session?.user?.name || 'Member'}</span>
                {session?.user?.email && (
                  <span className="mt-0.5 block truncate text-[10.5px] text-[#9be0ad]">
                    {session.user.email}
                  </span>
                )}
              </div>
            </aside>

            {/* Right Form & Mobile Forest Header Sheet */}
            <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white">
              {/* Mobile Drag Handle + Lotus Art Header */}
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                className="relative shrink-0 cursor-grab touch-none select-none overflow-hidden bg-[linear-gradient(150deg,#183629_0%,#214c38_58%,#152f22_100%)] px-4 pb-4 pt-1.5 text-white active:cursor-grabbing md:hidden"
              >
                <Flower2
                  size={132}
                  strokeWidth={0.75}
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-7 right-6 text-white/[0.08]"
                />
                <button
                  type="button"
                  data-drag-handle="true"
                  aria-label="Swipe down to close rating popup"
                  className="relative z-10 mx-auto flex w-full cursor-grab items-center justify-center pb-2.5 pt-1.5 touch-none focus:outline-none"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${
                      isDragging ? 'w-12 bg-white/85' : 'w-10 bg-white/40'
                    }`}
                  />
                </button>
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-[19px] font-extrabold leading-[1.12] tracking-[-0.03em] text-white">
                      Rate Your Experience
                      <span className="block truncate text-xs font-medium text-[#9be0ad]">
                        {session?.user?.email || session?.user?.name || 'Member'}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeComposer}
                    aria-label="Close rating popup"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-xs transition hover:bg-white/20 active:scale-95"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Scrollable Body */}
              <div
                style={{ WebkitOverflowScrolling: 'touch' }}
                className="flex-1 touch-pan-y overscroll-contain scroll-smooth overflow-y-auto px-4 pb-5 pt-4 sm:px-6 sm:py-6"
              >
                <div className="hidden items-start justify-between gap-3 border-b border-sage/15 pb-3.5 md:flex">
                  <div>
                    <h3 className="font-display text-xl font-extrabold tracking-[-0.02em] text-ink">
                      Rate Your Experience
                    </h3>
                    <p className="mt-0.5 text-xs text-ink/60">
                      Share your stars and a brief reflection below
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeComposer}
                    aria-label="Close rating popup"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-sage/20 bg-sage-pale/60 text-ink/70 transition hover:bg-forest hover:text-white"
                  >
                    <X size={15} />
                  </button>
                </div>

                {submitted ? (
                  <div className="py-10 text-center">
                    <CheckCircle2 size={38} className="mx-auto text-emerald-700" />
                    <p className="mt-3 font-display text-lg font-bold text-forest">
                      Thank you for rating us!
                    </p>
                    <p className="mt-1 text-xs text-ink/65">
                      Your review has been saved and will appear in student testimonials.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5 md:mt-4">
                    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-sage/20 bg-[#f6f8f5] px-3 py-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {session?.user?.avatar ? (
                          <img
                            src={session.user.avatar}
                            alt={session.user.name || 'Member'}
                            className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-sage/25"
                          />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-bold text-white">
                            {(session?.user?.name || session?.user?.email || 'M')
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink/55">
                            Logged in with
                          </p>
                          <p className="truncate text-xs font-bold text-ink">
                            {session?.user?.email || session?.user?.name || 'Member'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSwitchAccount}
                        className="shrink-0 rounded-lg border border-sage/30 bg-white px-2.5 py-1.5 text-[11px] font-bold text-forest transition hover:border-forest hover:bg-forest hover:text-white active:scale-95"
                      >
                        Change
                      </button>
                    </div>

                    <div className="rounded-xl border border-sage/18 bg-[#faf7ef] px-3.5 py-2.5">
                      <span className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/65">
                        Your Star Rating *
                      </span>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <button
                              key={starVal}
                              type="button"
                              onClick={() => setSelectedRating(starVal)}
                              className="rounded-lg p-1 transition hover:scale-110 active:scale-95"
                            >
                              <Star
                                size={24}
                                className={
                                  starVal <= selectedRating
                                    ? 'fill-[#FFA500] text-[#FFA500]'
                                    : 'text-sage/30'
                                }
                              />
                            </button>
                          ))}
                        </div>
                        <span className="text-[11px] font-bold text-forest">
                          {RATING_LABELS[Math.max(0, Math.min(4, selectedRating - 1))]}
                        </span>
                      </div>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/70">
                        Program / Experience
                      </span>
                      <select
                        value={programLabel}
                        onChange={(e) => setProgramLabel(e.target.value)}
                        className="w-full rounded-xl border border-sage/25 bg-[#faf8f4] px-3 py-2.5 text-sm font-semibold text-ink outline-none focus:border-forest"
                      >
                        <option value="Live Online Cohort">Live Online Cohort</option>
                        <option value="Monthly Hatha & Pranayama">Monthly Hatha &amp; Pranayama</option>
                        <option value="90-Day Transformation">90-Day Transformation</option>
                        <option value="3/5/7-Day Workshop">3 / 5 / 7-Day Workshop</option>
                        <option value="200H Teacher Training">200H Teacher Training</option>
                        <option value="VedantYogkulam Retreats">VedantYogkulam Retreats</option>
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/70">
                        Review Headline *
                      </span>
                      <input
                        type="text"
                        required
                        value={quote}
                        onChange={(e) => setQuote(e.target.value)}
                        placeholder="e.g. Authentic Himalayan guidance & calm sessions"
                        className="w-full rounded-xl border border-sage/25 bg-[#faf8f4] px-3.5 py-2.5 text-base text-ink outline-none focus:border-forest focus:bg-white sm:text-sm"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/70">
                        Your Feedback *
                      </span>
                      <textarea
                        rows={3}
                        required
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="Tell us what you loved about the classes, website, or teachers..."
                        className="w-full rounded-xl border border-sage/25 bg-[#faf8f4] px-3.5 py-2 text-base text-ink outline-none focus:border-forest focus:bg-white sm:text-sm"
                      />
                    </label>

                    {error && (
                      <p className="rounded-xl border border-coral/35 bg-coral/10 px-3 py-2 text-xs font-medium text-coral">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_rgba(24,43,34,0.22)] transition hover:bg-[#162920] disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>Submitting Rating...</span>
                        </>
                      ) : (
                        <span>Submit Rating</span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
