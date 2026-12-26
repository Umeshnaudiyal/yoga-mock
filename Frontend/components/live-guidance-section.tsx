'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CalendarClock, Gift, Sparkles, Video, UserCheck } from 'lucide-react';
import { useBookingModal } from './booking-modal';
import { Reveal } from './reveal';
import { trackEvent } from '../lib/analytics';

const FEATURE_CARDS = [
  {
    number: '01',
    title: 'Live Interactive Classes',
    description:
      'Practise in real time with experienced yoga teachers. Follow guided sessions, ask questions and receive personal attention.',
    icon: Video,
  },
  {
    number: '02',
    title: 'Personal Posture Guidance',
    description:
      'Learn the right techniques with real-time posture corrections and step-by-step guidance during your practice.',
    icon: UserCheck,
  },
  {
    number: '03',
    title: 'Flexible Learning',
    description:
      'Choose convenient morning or evening batches and access class recordings when you need to catch up.',
    icon: CalendarClock,
  },
] as const;

export function LiveGuidanceSection() {
  const { openBooking } = useBookingModal();

  return (
    <section className="relative hidden overflow-hidden border-y border-sage/12 bg-white px-3 py-7 sm:px-8 sm:py-10 md:block lg:px-0 lg:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 hidden h-72 w-72 rounded-full bg-sage-pale/60 blur-3xl md:block"
      />
      <div className="relative mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <Reveal className="lg:col-span-7">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-sage/25 bg-sage-pale/70 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-forest sm:text-[11px]">
              <Sparkles size={12} className="text-coral" />
              YOUR DAILY YOGA, PERSONALLY GUIDED
            </p>
            <h2 className="font-display text-3xl font-bold leading-[1.12] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[46px]">
              More Than Online Videos.{' '}
              <span className="text-forest">Real Yoga. Real Guidance.</span>
            </h2>
            <div className="mt-4 max-w-2xl space-y-3 text-sm leading-6 text-ink/70 sm:mt-5 sm:text-[15.5px] sm:leading-7">
              <p>
                Experience the difference between watching yoga videos and practising with a real
                teacher. Our live online yoga classes bring authentic yoga instruction from Rishikesh
                directly to your home.
              </p>
              <p>
                Whether you&apos;re a beginner or an experienced practitioner, every session helps you
                develop a better connection with your body, breath and mind.
              </p>
            </div>
          </Reveal>

          {/* Lead Magnet Card */}
          <Reveal delay={90} variant="pop-in" className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-forest/20 bg-gradient-to-br from-[#193326] via-[#1f3d2e] to-[#13261d] p-5 text-white shadow-[0_22px_54px_rgba(24,49,38,0.18)] sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-sand/15 blur-2xl"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sand/30 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sand">
                  <Gift size={12} />
                  Free Lead Magnet · Starter Gift
                </span>
                <h3 className="mt-3 font-display text-xl font-bold leading-snug sm:text-2xl">
                  Claim Your Free Trial Class + 7-Day Beginner Practice Guide
                </h3>
                <p className="mt-2 text-xs leading-5 text-white/78 sm:text-sm">
                  Book a complimentary live evaluation session with Acharya Tejendra and get our
                  guided Rishikesh morning routine &amp; breathwork checklist.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('lead_magnet_click', { section: 'live_guidance' });
                      openBooking('1-on-1 Free Trial');
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-sand px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.13em] text-forest shadow-md transition hover:-translate-y-0.5 hover:bg-white"
                  >
                    <span>Claim Free Trial &amp; Guide</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Three Feature Cards */}
        <div className="mt-8 grid gap-4 sm:mt-11 sm:gap-6 md:grid-cols-3">
          {FEATURE_CARDS.map(({ number, title, description, icon: Icon }, index) => (
            <Reveal key={number} delay={index * 90} variant="pop-in">
              <article className="group flex h-full flex-col justify-between rounded-2xl border border-sage/18 bg-cream/55 p-5 shadow-[0_12px_34px_rgba(56,75,61,0.05)] transition duration-300 hover:-translate-y-1 hover:border-forest/30 hover:bg-white sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-extrabold tracking-tight text-coral">
                      {number}.
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-sand transition-transform duration-300 group-hover:scale-105">
                      <Icon size={18} />
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink sm:text-2xl">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-6 text-ink/68 sm:text-sm">{description}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Primary CTA & About Link */}
        <Reveal delay={120}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:mt-10 sm:gap-6">
            <Link
              href="/online-courses"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-white shadow-[0_14px_30px_rgba(24,49,38,0.2)] transition hover:-translate-y-0.5 hover:bg-[#193326]"
            >
              <span>EXPLORE OUR LIVE CLASSES</span>
              <ArrowUpRight size={15} />
            </Link>
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 border-b border-forest/40 pb-1 text-xs font-bold uppercase tracking-[0.16em] text-forest transition hover:border-coral hover:text-coral"
            >
              <span>Why VEDANTYOGKULAM</span>
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

