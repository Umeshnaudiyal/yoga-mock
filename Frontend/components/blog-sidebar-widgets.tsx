'use client';

import { type FormEvent, type TouchEvent, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import {
  apiRequest,
  resolveMediaUrl,
  type YogaBlogPost,
} from '../lib/backend-api';

const INTEREST_OPTIONS = [
  '1-on-1 Free Trial Session',
  'Live Group Yoga Classes',
  'Pranayama & Breathwork Coaching',
  'Yoga Teacher Training (YTTC)',
  'Posture / Health Query',
] as const;

const TIMING_OPTIONS = [
  'Morning Batch · 6:30 AM IST',
  'Mid-Morning · 9:30 AM IST',
  'Evening Batch · 6:00 PM IST',
  'Flexible · Match My Timezone',
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Sticky yoga consultation & practice query form integrated smoothly inside the white article container. */
export function BlogStickyQueryForm({
  articleTitle,
  category,
}: {
  articleTitle: string;
  category?: string;
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [programInterest, setProgramInterest] = useState<string>(INTEREST_OPTIONS[0]);
  const [preferredTiming, setPreferredTiming] = useState<string>(TIMING_OPTIONS[0]);
  const [queryText, setQueryText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const contextualNote = [
        `[Article: ${articleTitle}${category ? ` | ${category}` : ''}]`,
        queryText.trim() || 'Interested in guided guidance related to this yoga article.',
      ].join(' ');

      await apiRequest('/bookings', {
        method: 'POST',
        body: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          programInterest,
          preferredLocation: 'Live Online (Journal Query)',
          preferredTiming,
          query: contextualNote,
        },
      });

      setSubmittedName(fullName.trim().split(/\s+/)[0] || 'friend');
      setFullName('');
      setEmail('');
      setPhone('');
      setQueryText('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to send your query right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Practice Consultation Form"
      className="w-full max-w-full min-w-0 overflow-hidden rounded-md border border-sage/20 bg-white"
    >
      {/* Crisp Forest Accent Header */}
      <div className="bg-[linear-gradient(135deg,#233b30_0%,#2f5543_100%)] px-4 py-3.5 text-white">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sand">
            <Sparkles size={11} />
            Ask Our Teachers
          </span>
          <span className="rounded bg-white/15 px-2 py-0.5 text-[9.5px] font-semibold text-white/95">
            Free Guidance
          </span>
        </div>
        <h2 className="mt-1 font-display text-base font-bold leading-snug text-white">
          Need guidance on this practice?
        </h2>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-white/78">
          Send your question or reserve a complimentary 1-on-1 yoga trial with our Rishikesh teachers.
        </p>
      </div>

      {submittedName ? (
        <div className="animate-fade-up space-y-3.5 px-4 py-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-ink">
              Namaste, {submittedName}!
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink/65">
              Your practice query has been received. Acharya Tejendra&apos;s team will reply personally within 24 hours.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubmittedName(null)}
            className="inline-flex items-center gap-1.5 rounded-md border border-sage/25 bg-[#faf8f2] px-4 py-2 text-xs font-semibold text-forest transition hover:bg-sage-pale/50"
          >
            Send another question
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5 p-3 sm:space-y-3 sm:p-4">
          {errorMsg && (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] font-medium text-rose-800">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/60">
              Full Name <span className="text-coral">*</span>
            </label>
            <div className="relative">
              <User
                size={13}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sage"
              />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-md border border-sage/25 bg-[#fcfbf8] py-2.5 pl-8.5 pr-3 text-xs text-ink outline-none transition focus:border-forest focus:bg-white focus:ring-2 focus:ring-sage/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-2">
            <div className="min-w-0 space-y-1">
              <label className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/60">
                Email <span className="text-coral">*</span>
              </label>
              <div className="relative">
                <Mail
                  size={13}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-sage"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-md border border-sage/25 bg-[#fcfbf8] py-2.5 pl-7.5 pr-2.5 text-xs text-ink outline-none transition focus:border-forest focus:bg-white focus:ring-2 focus:ring-sage/15"
                />
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <label className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/60">
                WhatsApp / Phone
              </label>
              <div className="relative">
                <Phone
                  size={13}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-sage"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="w-full rounded-md border border-sage/25 bg-[#fcfbf8] py-2.5 pl-7.5 pr-2.5 text-xs text-ink outline-none transition focus:border-forest focus:bg-white focus:ring-2 focus:ring-sage/15"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-2">
            <div className="min-w-0 space-y-1">
              <label className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/60">
                Practice Goal
              </label>
              <select
                value={programInterest}
                onChange={(e) => setProgramInterest(e.target.value)}
                aria-label="Program or Practice Interest"
                className="w-full truncate rounded-md border border-sage/25 bg-[#fcfbf8] px-2.5 py-2.5 text-xs font-medium text-ink outline-none transition focus:border-forest focus:bg-white focus:ring-2 focus:ring-sage/15"
              >
                {INTEREST_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0 space-y-1">
              <label className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/60">
                Preferred Timing
              </label>
              <select
                value={preferredTiming}
                onChange={(e) => setPreferredTiming(e.target.value)}
                aria-label="Preferred Batch Timing"
                className="w-full truncate rounded-md border border-sage/25 bg-[#fcfbf8] px-2.5 py-2.5 text-xs text-ink outline-none transition focus:border-forest focus:bg-white focus:ring-2 focus:ring-sage/15"
              >
                {TIMING_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink/60">
              Your Question or Note
            </label>
            <div className="relative">
              <MessageSquare
                size={13}
                className="pointer-events-none absolute left-3 top-3 text-sage"
              />
              <textarea
                rows={4}
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Ask about posture alignment, breathing rhythm, back/knee care, or upcoming batch slots..."
                className="w-full resize-none rounded-md border border-sage/25 bg-[#fcfbf8] py-2.5 pl-8.5 pr-3 text-xs leading-relaxed text-ink outline-none transition focus:border-forest focus:bg-white focus:ring-2 focus:ring-sage/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group flex w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#1a2c24] active:scale-[0.99] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Sending Query...</span>
              </>
            ) : (
              <>
                <span>Send Query</span>
                <ArrowRight
                  size={13}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </>
            )}
          </button>
        </form>
      )}
    </section>
  );
}

/** Smooth horizontal animated Recommended Blogs Carousel seamlessly integrated in the same white container. */
export function RecommendedBlogsCarousel({ blogs }: { blogs: YogaBlogPost[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = blogs.length;

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  if (count === 0) return null;

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % count);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) < 36) return;
    if (diff > 0) goNext();
    else goPrev();
  };

  return (
    <section
      aria-label="Recommended Yoga Articles"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full max-w-full min-w-0 overflow-hidden rounded-md border border-sage/20 bg-white"
    >
      {/* Carousel Header + Controls */}
      <div className="flex items-center justify-between gap-2 border-b border-sage/15 bg-[#faf8f2] px-3.5 py-2.5">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-sage">
            Recommended Reads
          </p>
          <p className="text-xs font-bold text-ink">Explore More Guides</p>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 font-mono text-[10.5px] font-semibold text-ink/50">
            {String(activeIdx + 1).padStart(2, '0')}/{String(count).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous recommended blog"
            className="flex h-7 w-7 items-center justify-center rounded border border-sage/25 bg-white text-forest transition hover:border-forest hover:bg-forest hover:text-white active:scale-95"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next recommended blog"
            className="flex h-7 w-7 items-center justify-center rounded border border-sage/25 bg-white text-forest transition hover:border-forest hover:bg-forest hover:text-white active:scale-95"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Sliding Horizontal Track */}
      <div
        className="w-full min-w-0 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{ transform: `translateX(-${activeIdx * 100}%)` }}
        >
          {blogs.map((item) => {
            const cover = resolveMediaUrl(item.featuredMedia);
            const summary = item.metadata?.metaDescription?.trim() || item.excerpt;
            return (
              <div key={item.id} className="min-w-0 w-full shrink-0">
                <Link
                  href={`/blog/${item.slug}`}
                  className="group block focus-visible:outline-none"
                >
                  <div className="relative aspect-[16/8.5] w-full overflow-hidden bg-sage-pale/40">
                    <img
                      src={cover}
                      alt={item.featuredMedia?.alt || item.title}
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                    />
                    {item.categories[0] && (
                      <span className="absolute left-2.5 top-2.5 rounded bg-white/94 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-forest backdrop-blur-xs">
                        {item.categories[0]}
                      </span>
                    )}
                    <span className="absolute bottom-2 right-2.5 inline-flex items-center gap-1 rounded bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                      <Clock3 size={10} className="text-sand" />
                      {item.yogaDetails.readingTimeMinutes} min read
                    </span>
                  </div>

                  <div className="space-y-1.5 p-3 sm:p-3.5">
                    <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-ink transition-colors group-hover:text-forest">
                      {item.title}
                    </h3>
                    {summary && (
                      <p className="line-clamp-2 text-[12px] leading-5 text-ink/65">
                        {summary}
                      </p>
                    )}
                    <div className="flex items-center justify-between border-t border-sage/12 pt-2 text-[11px]">
                      <span className="truncate font-medium text-ink/60">
                        By {item.author?.name || 'Acharya Tejendra'}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-bold text-forest transition group-hover:text-coral">
                        Read Guide
                        <ArrowRight
                          size={12}
                          className="transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Slide Indicators + All Journal Link */}
      <div className="flex items-center justify-between border-t border-sage/12 bg-[#faf8f2] px-3.5 py-2.5">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose slide">
          {blogs.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              aria-label={`View recommended article ${idx + 1}`}
              onClick={() => setActiveIdx(idx)}
              className={`h-1.5 rounded-sm transition-all duration-300 ${
                idx === activeIdx
                  ? 'w-5 bg-forest'
                  : 'w-2 bg-sage/35 hover:bg-sage/65'
              }`}
            />
          ))}
        </div>

        <Link
          href="/blog"
          className="text-[11px] font-bold uppercase tracking-[0.1em] text-forest transition hover:text-coral"
        >
          All Articles &rarr;
        </Link>
      </div>
    </section>
  );
}
