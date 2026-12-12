'use client';

import { type FormEvent, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Tag,
  Timer,
} from 'lucide-react';
import { AnimatedCoursePrice } from './animated-course-price';
import { useBookingModal } from './booking-modal';
import { apiRequest } from '../lib/backend-api';
import { formatCoursePrice, getPackMeta, type OnlineCourse } from '../lib/online-courses-data';

function useOfferCountdown(): string {
  const [label, setLabel] = useState('Limited Batch');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setLabel(
        `${String(hrs).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(
          secs
        ).padStart(2, '0')}s left`
      );
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return label;
}

/**
 * Unboxed editorial price spotlight for mobile/hero above-the-fold clarity,
 * triggering the slash -> count-up -> birthday blast animation on special offers.
 */
export function HeroInlinePriceSpotlight({
  course,
  previewBlast = false,
}: {
  course: OnlineCourse;
  previewBlast?: boolean;
}) {
  const { openBooking } = useBookingModal();
  const hasDiscount = course.originalPrice > course.price && course.discountPercent > 0;
  const savingsAmount = Math.max(0, course.originalPrice - course.price);
  const countdown = useOfferCountdown();
  const [ctaAttention, setCtaAttention] = useState(false);

  const handlePriceReveal = () => {
    setCtaAttention(true);
    window.setTimeout(() => setCtaAttention(false), 3200);
  };

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-sage/20 pb-4">
      <div>
        {hasDiscount && (
          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[10.5px] font-bold">
            <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.14em] text-coral">
              <span className="h-2 w-2 animate-pulse rounded-full bg-coral" />
              {course.offerBadgeText || "Now or Never · Don't Miss This Cohort"}
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-forest ring-1 ring-sage/20">
              <Timer size={10} className="text-coral" />
              {countdown}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-baseline gap-3">
          <AnimatedCoursePrice
            price={course.price}
            originalPrice={course.originalPrice}
            currency={course.currency}
            blast={Boolean(course.showPriceDropAnimation) || previewBlast}
            onRevealComplete={handlePriceReveal}
            className="font-display text-3xl font-extrabold tracking-tight text-forest sm:text-4xl"
            strikeClassName="text-base font-semibold text-ink/45 line-through"
          />
          {hasDiscount && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700">
              <Sparkles size={11} />
              Save {formatCoursePrice(savingsAmount, course.currency)} ({course.discountPercent}% OFF)
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => openBooking()}
        style={
          ctaAttention
            ? { animation: 'cta-invite-pulse 1.05s ease-in-out 2' }
            : undefined
        }
        className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#c9785d] to-[#b55e43] px-5 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_rgba(201,120,93,0.3)] transition hover:-translate-y-0.5 lg:hidden"
      >
        <span
          aria-hidden="true"
          style={
            ctaAttention
              ? { animation: 'cta-auto-shine 1.3s ease-out 2' }
              : undefined
          }
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]"
        />
        <span className="relative">Enroll Now</span>
        <ArrowRight size={14} className="relative transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  );
}

/** Highlighted pricing + instant seat enrollment widget wired into studio bookings API. */
export function CourseEnrollCard({
  course,
  previewBlast = false,
}: {
  course: OnlineCourse;
  previewBlast?: boolean;
}) {
  const { data: session } = useSession();
  const packMeta = getPackMeta(course.packCategory);
  const hasDiscount = course.originalPrice > course.price && course.discountPercent > 0;
  const savingsAmount = Math.max(0, course.originalPrice - course.price);
  const countdown = useOfferCountdown();

  const [fullNameInput, setFullNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const fullName = fullNameInput ?? session?.user?.name ?? '';
  const email = emailInput ?? session?.user?.email ?? '';
  const phone = phoneInput ?? session?.user?.phone ?? '';
  const [preferredTiming, setPreferredTiming] = useState(
    course.scheduleLabel || 'Morning Batch · 6:30 AM IST'
  );
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ctaAttention, setCtaAttention] = useState(false);

  const handlePriceReveal = () => {
    setCtaAttention(true);
    window.setTimeout(() => setCtaAttention(false), 3200);
  };

  const handleEnrollSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setError('Please enter your name and email address.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await apiRequest('/bookings', {
        method: 'POST',
        body: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          programInterest: `${course.title} (${packMeta.badge} · ${formatCoursePrice(course.price, course.currency)})`,
          preferredLocation: 'Live Online Cohort',
          preferredTiming,
          query:
            note.trim() ||
            `Enrolling in ${course.title} (${formatCoursePrice(course.price, course.currency)}).`,
        },
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit enrollment request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-sage/25 bg-white shadow-[0_24px_60px_rgba(24,43,34,0.12)]">
      {/* Highlighted Animated Pricing Header */}
      <div className="bg-gradient-to-br from-[#16271f] via-[#1f392d] to-[#111f18] p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-white/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sand">
            {packMeta.badge}
          </span>
          {hasDiscount ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-coral px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-white shadow-sm">
              <Tag size={10} />
              Save {course.discountPercent}%
            </span>
          ) : null}
        </div>

        <div className="mt-4">
          <AnimatedCoursePrice
            price={course.price}
            originalPrice={course.originalPrice}
            currency={course.currency}
            blast={Boolean(course.showPriceDropAnimation) || previewBlast}
            onRevealComplete={handlePriceReveal}
            className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-[42px]"
            strikeClassName="text-base font-medium text-white/50 line-through"
            popColorClassName="text-emerald-300 drop-shadow-[0_4px_16px_rgba(110,231,183,0.35)]"
          />
        </div>

        {hasDiscount ? (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Sparkles size={12} />
              You save {formatCoursePrice(savingsAmount, course.currency)}
            </p>
            <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold text-sand">
              <Timer size={11} className="text-coral" />
              {countdown}
            </span>
          </div>
        ) : (
          <p className="mt-2 text-xs text-white/70">Includes live Zoom access &amp; class replays</p>
        )}
      </div>

      {/* Enrollment Form */}
      <div className="p-5 sm:p-6">
        {submitted ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 size={32} className="mx-auto text-emerald-700" />
            <h3 className="mt-2.5 font-display text-lg font-bold text-forest">
              Seat Request Received
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink/75">
              Namaste {fullName.split(' ')[0]}! Our Rishikesh team will reach out via email &amp;
              WhatsApp shortly with your joining link and payment confirmation for{' '}
              <span className="font-semibold text-forest">{course.title}</span>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleEnrollSubmit} className="space-y-3.5">
            <div>
              <h3 className="font-display text-base font-bold text-ink">
                Reserve Your Live Seat
              </h3>
              <p className="mt-0.5 text-xs text-ink/60">
                Get batch link, schedule &amp; fee details directly
              </p>
            </div>

            {error && (
              <p className="rounded-lg border border-coral/30 bg-coral/10 px-3 py-2 text-xs font-medium text-coral">
                {error}
              </p>
            )}

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/70">
                Full Name *
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullNameInput(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-lg border border-sage/25 bg-[#faf8f4] px-3.5 py-2.5 text-base text-ink outline-none focus:border-forest focus:bg-white sm:text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/70">
                Email Address *
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-sage/25 bg-[#faf8f4] px-3.5 py-2.5 text-base text-ink outline-none focus:border-forest focus:bg-white sm:text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/70">
                WhatsApp / Phone
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+91 98..."
                className="w-full rounded-lg border border-sage/25 bg-[#faf8f4] px-3.5 py-2.5 text-base text-ink outline-none focus:border-forest focus:bg-white sm:text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/70">
                Preferred Batch Timing
              </span>
              <input
                type="text"
                value={preferredTiming}
                onChange={(e) => setPreferredTiming(e.target.value)}
                className="w-full rounded-lg border border-sage/25 bg-[#faf8f4] px-3.5 py-2.5 text-base text-ink outline-none focus:border-forest focus:bg-white sm:text-sm"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/70">
                Goals / Injury Note (Optional)
              </span>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Back stiffness, beginner level, morning batch..."
                className="w-full rounded-lg border border-sage/25 bg-[#faf8f4] px-3.5 py-2 text-base text-ink outline-none focus:border-forest focus:bg-white sm:text-sm"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              style={
                ctaAttention
                  ? { animation: 'cta-invite-pulse 1.05s ease-in-out 2' }
                  : undefined
              }
              className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#c9785d] to-[#b55e43] py-3.5 text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-[0_12px_26px_rgba(201,120,93,0.34)] transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              <span
                aria-hidden="true"
                style={
                  ctaAttention
                    ? { animation: 'cta-auto-shine 1.3s ease-out 2' }
                    : undefined
                }
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]"
              />
              {submitting ? (
                <>
                  <Loader2 size={14} className="relative animate-spin" />
                  <span className="relative">Reserving Seat...</span>
                </>
              ) : (
                <>
                  <span className="relative">Enroll Now</span>
                  <ArrowRight size={14} className="relative" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-ink/55">
              <ShieldCheck size={14} className="text-emerald-700" />
              <span>Small live batches · Direct teacher attention</span>
            </div>
          </form>
        )}

        {course.highlights.length > 0 && (
          <div className="mt-5 border-t border-sage/15 pt-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
              Included in this pack
            </p>
            <ul className="mt-2.5 space-y-2 text-xs text-ink/75">
              {course.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check size={13} className="mt-0.5 shrink-0 text-emerald-700" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
