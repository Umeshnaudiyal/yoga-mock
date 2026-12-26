import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BedDouble,
  CalendarDays,
  Check,
  Clock3,
  Compass,
  Leaf,
  MapPin,
  Sparkles,
  UserCheck,
  Users,
  Utensils,
} from 'lucide-react';
import { ActionLink } from '../../components/action-link';
import { OpenBookingButton } from '../../components/open-booking-button';
import { Reveal } from '../../components/reveal';
import { SectionHeading } from '../../components/section-heading';
import { SiteFooter } from '../../components/site-footer';
import { SiteHeader } from '../../components/site-header';
import { resolveMediaUrl } from '../../lib/backend-api';
import { BACKEND_API_URL } from '../../lib/constants';
import type { OnlineCourse } from '../../lib/online-courses-data';

export const metadata: Metadata = {
  title: 'Offline Yoga Courses & Rishikesh Retreats | VEDANTYOGKULAM',
  description:
    'Train in person with Acharya Tejendra at VedantYogkulam in Rishikesh. Explore offline Hatha, Pranayama, alignment intensives, and residential retreats.',
  openGraph: {
    title: 'Offline Yoga Courses & Rishikesh Retreats | VEDANTYOGKULAM',
    description:
      'Train in person with Acharya Tejendra at VedantYogkulam in Rishikesh — offline yoga courses, alignment intensives, and riverside retreats.',
    type: 'website',
    images: [
      {
        url: '/images/strength-ganga-bg.jpg',
        alt: 'Acharya Tejendra — VedantYogkulam Rishikesh Offline Courses & Retreats',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/strength-ganga-bg.jpg'],
  },
};

const WHATSAPP_OFFLINE_URL =
  'https://wa.me/918445411639?text=Namaste%20Acharya%20Tejendra%2C%20I%20would%20like%20to%20enquire%20about%20offline%20yoga%20courses%20and%20retreats%20in%20Rishikesh.';

const studioHighlights = [
  ['1-on-1 & Small Group', 'Personal guidance by Acharya Tejendra', UserCheck],
  ['VedantYogkulam Studio', 'Chandreswar Nagar, Rishikesh 249201', MapPin],
  ['Hands-On Alignment', 'Posture, props, bolsters & breathwork', Users],
  ['Residential Support', 'Guidance on stay & sattvic meals', Utensils],
] as const;

const studioGallery = [
  {
    title: 'Assisted Spine & Backbend Alignment',
    tag: 'Studio Practice',
    caption:
      'Guided standing backbends and shoulder opening in our sunlit Himalayan studio hall with personal posture cues from Acharya Tejendra.',
    image: '/images/retreat-studio-backbend.jpg',
  },
  {
    title: 'Grounding Hip & Floor Sadhana',
    tag: 'Mindful Mobility',
    caption:
      'Unhurried floor sequences using blocks and breath awareness to release deep tension safely at your own pace.',
    image: '/images/retreat-studio-floor.jpg',
  },
  {
    title: 'Restorative Bolster & Pranayama',
    tag: 'Deep Recovery',
    caption:
      'Supported heart-opening and guided breathwork on bolsters to calm the nervous system after intensive practice.',
    image: '/images/retreat-studio-bolster.jpg',
  },
] as const;

const offlineTracks = [
  {
    eyebrow: 'Personal Mentorship',
    title: '1-on-1 Private Offline Sadhana',
    summary:
      'Tailored daily sessions in Rishikesh directly with Acharya Tejendra — built around your posture, flexibility, recovery goals, and breathing rhythm.',
    points: [
      'Custom Hatha, Ashtanga & Pranayama progression',
      'Direct hands-on alignment & prop work',
      'Flexible morning or evening Rishikesh timings',
    ],
  },
  {
    eyebrow: 'Small-Group Intensive',
    title: 'Offline Studio Immersion (Rishikesh)',
    summary:
      'Train in an intimate studio batch with Acharya Tejendra combining morning asana, alignment mechanics, pranayama, and restorative yoga.',
    points: [
      'Small-group attention in our Rishikesh hall',
      'Aerial, bolster & block-assisted alignment',
      'Ideal for 1-week to 4-week stays in Rishikesh',
    ],
  },
  {
    eyebrow: 'Riverside & Ashram Flow',
    title: 'VedantYogkulam Retreat Experience',
    summary:
      'Step away from screen fatigue and practice beside the Ganga with guided meditation, mantra chanting, and calm Himalayan stillness.',
    points: [
      'Sunrise Ganga bank meditation & pranayama',
      'Sattvic nourishment & quiet reflection',
      'Dehradun (DED) arrival guidance available',
    ],
  },
] as const;

const dailyFlow = [
  ['06:30 AM', 'Morning Pranayama & Dhyana', 'Breath awareness and stillness led by Acharya Tejendra'],
  ['07:30 AM', 'Hatha & Alignment Practice', 'Guided posture work with blocks, bolsters, and personal cues'],
  ['09:00 AM', 'Sattvic Breakfast & Rest', 'Unhurried nourishment and quiet time in Rishikesh'],
  ['11:00 AM', 'Technique & Mobility Workshop', 'Backbends, hip opening, or breath mechanics in small groups'],
  ['05:00 PM', 'Restorative Yin & Relaxation', 'Supported bolster practice and evening calm'],
] as const;

const includedSupport = [
  'Direct personal training exclusively with Acharya Tejendra',
  'All studio props provided — mats, wooden blocks, bolsters & aerial silks',
  'Assistance finding peaceful nearby ashram or guest-house rooms in Rishikesh',
  'Direct WhatsApp & Dehradun (DED) airport arrival coordination',
] as const;

const whoJoins = [
  'Students traveling to Rishikesh who want authentic, uncrowded guidance',
  'Beginners & intermediates seeking safe hands-on posture correction',
  'Practitioners recovering from stiffness, burnout, or desk posture',
  'Online students ready to meet Acharya Tejendra in person',
] as const;

async function fetchLiveCourses(): Promise<OnlineCourse[]> {
  try {
    const res = await fetch(`${BACKEND_API_URL.replace(/\/+$/, '')}/courses`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: { courses?: OnlineCourse[] } };
    return (json?.data?.courses || []).filter((c) => c.status === 'published');
  } catch {
    return [];
  }
}

export default async function RetreatsPage() {
  const liveCourses = await fetchLiveCourses();

  return (
    <main className="overflow-x-clip bg-cream text-ink">
      <SiteHeader solid />

      {/* Editorial Hero: Image-first showcase for Offline Courses & Retreats in Rishikesh */}
      <section className="relative overflow-hidden border-b border-sage/15 bg-gradient-to-b from-white via-[#faf8f3] to-cream px-3 pb-10 pt-22 sm:px-8 sm:pb-16 sm:pt-28 lg:px-0 lg:pb-20 lg:pt-30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sage-pale/60 blur-3xl"
        />
        <div className="mx-auto grid w-full max-w-[1920px] items-center gap-8 lg:w-[92%] lg:grid-cols-12 lg:gap-12 2xl:w-[88%]">
          <div className="lg:col-span-6">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-sage/25 bg-sage-pale/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-forest">
                <MapPin size={12} className="text-coral" />
                Rishikesh · Offline Courses &amp; Retreats
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[54px]">
                Practice in person with{' '}
                <span className="text-forest">Acharya Tejendra.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-ink/72 sm:text-base sm:leading-7">
                Join VedantYogkulam in Chandreswar Nagar, Rishikesh for focused offline yoga
                courses, hands-on alignment intensives, and serene riverside retreats — guided
                personally by Acharya Tejendra in small, unhurried batches.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <OpenBookingButton
                  program="Offline Rishikesh Course"
                  className="inline-flex touch-manipulation items-center justify-center gap-1.5 rounded-xl bg-forest px-3 py-3 text-[10.5px] font-bold uppercase tracking-[0.09em] text-white shadow-[0_12px_26px_rgba(24,49,38,0.22)] transition hover:-translate-y-0.5 hover:bg-[#193326] sm:gap-2 sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
                >
                  <span className="truncate">Apply Offline</span>
                  <ArrowRight size={14} className="shrink-0" />
                </OpenBookingButton>
                <a
                  href={WHATSAPP_OFFLINE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/45 bg-white px-3 py-3 text-[10.5px] font-bold uppercase tracking-[0.09em] text-forest shadow-2xs transition hover:border-[#25D366] hover:bg-[#25D366]/10 sm:gap-2 sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#25D366]"
                  >
                    <path d="M12.03 2C6.5 2 2 6.48 2 12c0 1.88.52 3.72 1.51 5.31L2 22l4.84-1.46A10.02 10.02 0 0 0 12.03 22C17.55 22 22 17.52 22 12S17.55 2 12.03 2Zm5.84 14.12c-.24.68-1.41 1.3-1.95 1.38-.51.07-1.15.1-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.6-1.21-3.06 0-1.45.76-2.17 1.03-2.46.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.48.12.66-.07.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
                  </svg>
                  <span className="truncate">WhatsApp Dates</span>
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-sage/15 pt-5 text-xs font-semibold text-ink/70">
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck size={14} className="text-coral" />
                  1-on-1 &amp; Small Group Mentorship
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award size={14} className="text-forest" />
                  Traditional Rishikesh Lineage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} className="text-forest" />
                  Custom &amp; Seasonal Dates
                </span>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={90}>
              <div className="grid grid-cols-12 gap-3 sm:gap-4">
                <div className="col-span-7 flex flex-col overflow-hidden rounded-2xl border border-sage/20 bg-white p-1.5 shadow-[0_22px_54px_rgba(25,46,35,0.12)]">
                  <div className="relative h-full min-h-[260px] flex-1 overflow-hidden rounded-xl">
                    <img
                      src="/images/strength-ganga-bg.jpg"
                      alt="Acharya Tejendra meditating beside the Ganga in Rishikesh"
                      className="h-full w-full object-cover object-center"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0f2017]/90 via-[#0f2017]/40 to-transparent p-3.5 text-white sm:p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sand">
                        Lead Trainer · Founder
                      </p>
                      <p className="mt-0.5 font-display text-sm font-bold sm:text-base">
                        Acharya Tejendra · Rishikesh
                      </p>
                    </div>
                  </div>
                </div>

                <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                  <div className="overflow-hidden rounded-2xl border border-sage/20 bg-white p-1.5 shadow-[0_16px_40px_rgba(25,46,35,0.1)]">
                    <img
                      src="/images/retreat-studio-backbend.jpg"
                      alt="Studio backbend alignment practice at VedantYogkulam Rishikesh"
                      className="aspect-[4/3.6] w-full rounded-xl object-cover object-center"
                    />
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-sage/20 bg-white p-1.5 shadow-[0_16px_40px_rgba(25,46,35,0.1)]">
                    <img
                      src="/images/practice-warrior-rishikesh.jpg"
                      alt="Acharya Tejendra practicing Warrior II by the Ganga"
                      className="aspect-[4/3.4] w-full rounded-xl object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4-column Highlights Strip */}
      <section className="border-b border-sage/12 bg-white px-2.5 py-5 sm:px-8 sm:py-7 lg:px-0">
        <div className="mx-auto grid w-full max-w-[1920px] grid-cols-2 gap-2.5 sm:gap-4 lg:w-[92%] lg:grid-cols-4 lg:gap-5 2xl:w-[88%]">
          {studioHighlights.map(([title, sub, Icon], index) => (
            <Reveal key={title} delay={index * 60}>
              <div className="flex h-full items-start gap-2.5 rounded-lg border border-sage/15 bg-cream/65 p-3 sm:items-center sm:gap-3.5 sm:rounded-xl sm:p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest text-sand sm:h-10 sm:w-10">
                  <Icon size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink sm:text-sm">{title}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-ink/60 sm:text-xs">{sub}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Real Studio Visual Showcase using the 3 newly shared images */}
      <section className="px-2.5 py-10 sm:px-8 sm:py-16 lg:px-0 lg:py-22">
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <Reveal>
            <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
              <SectionHeading
                align="left"
                eyebrow="Inside VedantYogkulam Studio"
                title="Real sessions. Authentic alignment."
                description="Every offline course is taught personally by Acharya Tejendra in our sunlit Rishikesh hall equipped with mats, wooden blocks, bolsters, and aerial silks."
              />
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.13em] text-forest transition hover:text-coral"
              >
                <span>Visit Rishikesh Campus</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
            {studioGallery.map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-sage/18 bg-white shadow-[0_14px_38px_rgba(56,75,61,0.07)] transition duration-300 hover:-translate-y-1">
                  <div className="relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="aspect-[1.25] w-full object-cover object-center transition duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-md bg-sand px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest shadow-xs">
                      {item.tag}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-6">
                    <h2 className="font-display text-lg font-extrabold text-ink sm:text-xl">
                      {item.title}
                    </h2>
                    <p className="mt-2 flex-1 text-xs leading-5 text-ink/68 sm:text-sm sm:leading-6">
                      {item.caption}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Offline Courses & Training Formats */}
      <section className="border-y border-sage/12 bg-white px-2.5 py-10 sm:px-8 sm:py-16 lg:px-0 lg:py-22">
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <Reveal>
            <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
              <SectionHeading
                align="left"
                eyebrow="Offline Programs in Rishikesh"
                title="Choose how you want to train offline."
                description="All offline courses are guided directly by Acharya Tejendra — our sole lead trainer — so your practice receives complete personal focus."
              />
              <a
                href={WHATSAPP_OFFLINE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.13em] text-forest transition hover:text-coral"
              >
                <span>Ask about offline fees &amp; dates</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
            {offlineTracks.map((track, index) => (
              <Reveal key={track.title} delay={index * 80}>
                <article className="flex h-full flex-col justify-between rounded-xl border border-sage/20 bg-cream/45 p-5 shadow-[0_12px_32px_rgba(56,75,61,0.05)] sm:p-7">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-coral">
                      {track.eyebrow}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-extrabold text-ink sm:text-2xl">
                      {track.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-6 text-ink/70 sm:text-sm">
                      {track.summary}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-sage/12 pt-4">
                      {track.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-xs leading-5 text-ink/80"
                        >
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-forest text-white">
                            <Check size={10} strokeWidth={2.5} />
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    <Link
                      href="/contact"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-bold uppercase tracking-[0.13em] text-white transition hover:bg-[#193326]"
                    >
                      <span>Enquire &amp; Reserve</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Live Published Courses from Database (No static fake courses) */}
      {liveCourses.length > 0 && (
        <section className="px-2.5 py-10 sm:px-8 sm:py-16 lg:px-0 lg:py-20">
          <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
            <Reveal>
              <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
                <SectionHeading
                  align="left"
                  eyebrow="Live Schedule & Programs"
                  title="Currently open courses with Acharya Tejendra."
                  description="Active cohorts published from our studio catalog — join online now or request an offline Rishikesh seat."
                />
                <Link
                  href="/online-courses"
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.13em] text-forest transition hover:text-coral"
                >
                  <span>View all live courses</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {liveCourses.slice(0, 3).map((course, index) => (
                <Reveal key={course.slug} delay={index * 70}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-sage/18 bg-white shadow-[0_12px_34px_rgba(56,75,61,0.06)] transition duration-300 hover:-translate-y-1">
                    <div className="relative overflow-hidden">
                      <img
                        src={resolveMediaUrl(course.thumbnail, '/images/hero-ritesh.webp')}
                        alt={course.title}
                        className="aspect-[1.52] w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      {course.durationLabel && (
                        <span className="absolute left-3 top-3 rounded-md bg-sand px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest shadow-xs">
                          {course.durationLabel}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4 sm:p-6">
                      <h3 className="font-display text-lg font-extrabold text-ink sm:text-xl">
                        {course.title}
                      </h3>
                      <p className="mt-2 flex-1 text-xs leading-5 text-ink/65 sm:text-sm sm:leading-6">
                        {course.summary || course.subtitle}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-sage/12 pt-3.5">
                        <Link
                          href={`/online-courses/${course.slug}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.13em] text-forest transition hover:text-coral"
                        >
                          <span>View Program</span>
                          <ArrowRight size={13} />
                        </Link>
                        <Link
                          href="/contact"
                          className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.13em] text-coral transition hover:text-forest"
                        >
                          <span>Enquire Offline</span>
                          <ArrowUpRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Daily Schedule & Inclusions */}
      <section className="px-2.5 py-8 sm:px-8 sm:py-16 lg:px-0 lg:py-22">
        <div className="mx-auto grid w-full max-w-[1920px] gap-4 sm:gap-8 lg:w-[92%] lg:grid-cols-[1.15fr_0.85fr] 2xl:w-[88%]">
          <Reveal>
            <div className="rounded-lg border border-sage/18 bg-white p-3.5 shadow-[0_12px_34px_rgba(56,75,61,0.06)] sm:rounded-xl sm:p-7">
              <div className="flex items-center gap-2.5 border-b border-sage/12 pb-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest text-sand">
                  <Clock3 size={17} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sage">
                    VedantYogkulam daily flow
                  </p>
                  <h2 className="font-display text-lg font-extrabold text-ink sm:text-2xl">
                    A typical day in Rishikesh
                  </h2>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 sm:mt-5">
                {dailyFlow.map(([time, title, detail]) => (
                  <div
                    key={time}
                    className="flex flex-col gap-1 rounded-lg bg-cream/65 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-md bg-sage-pale px-2 py-1 text-[11px] font-extrabold tabular-nums text-forest">
                        {time}
                      </span>
                      <p className="text-xs font-bold text-ink sm:text-sm">{title}</p>
                    </div>
                    <p className="text-xs leading-5 text-ink/60 sm:text-right">{detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="space-y-4 sm:space-y-5">
            <Reveal delay={90}>
              <div className="rounded-lg border border-sage/18 bg-white p-3.5 shadow-[0_12px_34px_rgba(56,75,61,0.06)] sm:rounded-xl sm:p-6">
                <div className="flex items-center gap-2.5 border-b border-sage/12 pb-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage-pale text-forest">
                    <BedDouble size={16} />
                  </span>
                  <h3 className="font-display text-base font-extrabold text-ink sm:text-xl">
                    Studio props, stays &amp; arrival
                  </h3>
                </div>
                <ul className="mt-3.5 space-y-2.5">
                  {includedSupport.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-5 text-ink/75 sm:text-sm"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-sage/15 text-forest">
                        <Check size={12} strokeWidth={2.5} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={140}>
              <div className="rounded-lg border border-sage/18 bg-white p-3.5 shadow-[0_12px_34px_rgba(56,75,61,0.06)] sm:rounded-xl sm:p-6">
                <div className="flex items-center gap-2.5 border-b border-sage/12 pb-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-sand">
                    <Compass size={16} />
                  </span>
                  <h3 className="font-display text-base font-extrabold text-ink sm:text-xl">
                    Who joins our offline sessions
                  </h3>
                </div>
                <ul className="mt-3.5 space-y-2.5">
                  {whoJoins.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-5 text-ink/75 sm:text-sm"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-sage-pale text-forest">
                        <Sparkles size={11} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative overflow-hidden bg-forest px-2.5 py-10 text-white sm:px-8 sm:py-18 lg:px-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(211,181,129,0.18),transparent_34%)]" />
        <Reveal>
          <div className="relative mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-sand">
              <Leaf size={13} />
              Chandreswar Nagar, Rishikesh 249201
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight tracking-[-0.035em] sm:mt-4 sm:text-5xl">
              Step onto the mat with Acharya Tejendra.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/75 sm:mt-4 sm:text-[15px] sm:leading-7">
              Share your preferred travel dates in Rishikesh and whether you want 1-on-1 offline
              mentorship or a small-group studio batch.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
              <ActionLink href="/contact" light>
                Enquire for Offline Dates
              </ActionLink>
              <a
                href={WHATSAPP_OFFLINE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-sand transition hover:text-white"
              >
                <span>Message on WhatsApp</span>
                <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
