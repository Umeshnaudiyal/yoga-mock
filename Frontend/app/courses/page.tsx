import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Clock3,
  Globe2,
  Home,
  Mountain,
  PlaneLanding,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ActionLink } from '../../components/action-link';
import { OpenBookingButton } from '../../components/open-booking-button';
import { PageHero } from '../../components/page-hero';
import { Reveal } from '../../components/reveal';
import { SectionHeading } from '../../components/section-heading';
import { SiteFooter } from '../../components/site-footer';
import { SiteHeader } from '../../components/site-header';
import { resolveMediaUrl } from '../../lib/backend-api';
import { BACKEND_API_URL } from '../../lib/constants';
import type { OnlineCourse } from '../../lib/online-courses-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Offline Yoga Courses in Rishikesh | VEDANTYOGKULAM',
  description:
    'Train in person with Acharya Tejendra at VedantYogkulam in Chandreswar Nagar, Rishikesh. Small-group & 1-on-1 offline Hatha, Pranayama, and alignment intensives.',
  openGraph: {
    title: 'Offline Yoga Courses in Rishikesh | VEDANTYOGKULAM',
    description:
      'In-person offline yoga courses guided personally by Acharya Tejendra in Rishikesh.',
    type: 'website',
    images: [
      {
        url: '/images/strength-ganga-bg.jpg',
        alt: 'Acharya Tejendra — VedantYogkulam Offline Courses in Rishikesh',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/strength-ganga-bg.jpg'],
  },
};

const WHATSAPP_OFFLINE_URL =
  'https://wa.me/918445411639?text=Namaste%20Acharya%20Tejendra%2C%20I%20would%20like%20to%20enquire%20about%20offline%20yoga%20courses%20in%20Rishikesh.';

const studioHighlights = [
  ['1-on-1 & Small Group', 'Taught solely by Acharya Tejendra', UserCheck],
  ['Rishikesh Campus', 'Chandreswar Nagar, Rishikesh 249201', MapPinIconPlaceholder],
  ['Arrival Support', 'Dehradun (DED) pickup guidance', PlaneLanding],
  ['Props Included', 'Mats, blocks, bolsters & aerial silks', Award],
] as const;

function MapPinIconPlaceholder({ size = 17 }: { size?: number }) {
  return <Home size={size} />;
}

const offlineStudioGallery = [
  {
    title: '1-on-1 Private Offline Sadhana',
    tag: 'Personal Mentorship',
    summary:
      'Tailored daily sessions in Rishikesh directly with Acharya Tejendra — built around your posture, flexibility, recovery goals, and breathing rhythm.',
    image: '/images/retreat-studio-backbend.jpg',
    points: [
      'Custom Hatha, Ashtanga & Pranayama progression',
      'Direct hands-on alignment & prop work',
      'Flexible morning or evening Rishikesh timings',
    ],
  },
  {
    title: 'Small-Group Studio Immersion',
    tag: 'Rishikesh Hall',
    summary:
      'Train in an intimate studio batch with Acharya Tejendra combining morning asana, alignment mechanics, pranayama, and restorative yoga.',
    image: '/images/retreat-studio-floor.jpg',
    points: [
      'Uncrowded small-group attention',
      'Blocks, bolsters & aerial-assisted alignment',
      'Ideal for 1-week to 4-week stays in Rishikesh',
    ],
  },
  {
    title: 'Restorative & Breathwork Intensive',
    tag: 'Deep Recovery',
    summary:
      'Step away from screen fatigue with supported bolster pranayama, guided relaxation, and riverside meditation beside the Ganga.',
    image: '/images/retreat-studio-bolster.jpg',
    points: [
      'Nervous-system reset & deep breathwork',
      'Sunrise Ganga bank meditation sessions',
      'All studio props & mats provided',
    ],
  },
] as const;

const includedFeatures = [
  'Direct personal training exclusively with Acharya Tejendra',
  'All studio props provided — yoga mats, wooden blocks, bolsters & silks',
  'Guidance finding peaceful nearby rooms & sattvic meals in Rishikesh',
  'Clear English instruction with traditional Sanskrit explained simply',
  'Weekend riverside meditation & Ganga Aarti walks',
  'Dehradun (DED) airport arrival coordination & WhatsApp support',
] as const;

const dailyRhythm = [
  ['06:30 AM', 'Pranayama, Shatkarma & Morning Meditation'],
  ['07:30 AM', 'Traditional Hatha & Alignment Lab'],
  ['09:00 AM', 'Sattvic Breakfast & Rest in Rishikesh'],
  ['11:00 AM', 'Backbend, Hip Mobility & Prop Mechanics'],
  ['05:00 PM', 'Restorative Bolster Yin & Evening Calm'],
] as const;

const reasons = [
  [
    'Authentic Rishikesh roots',
    'Learn traditional Hatha, Pranayama, and mindful alignment in the heart of Rishikesh — never rushed or commercialized.',
    Mountain,
  ],
  [
    'Sole personal guidance',
    'Every offline session is guided personally by Acharya Tejendra so your posture and breath receive focused attention.',
    Sparkles,
  ],
  [
    'Built for every level',
    'Whether you are a complete beginner or a dedicated practitioner, each class adapts to your body safely.',
    ShieldCheck,
  ],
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

export default async function CoursesPage() {
  const liveCourses = await fetchLiveCourses();

  return (
    <main className="overflow-x-clip bg-cream text-ink">
      <SiteHeader />

      <PageHero
        compact
        eyebrow="Offline Courses · Rishikesh"
        title="Study deeply. Practice in person."
        description="In-person offline yoga courses in Chandreswar Nagar, Rishikesh — guided personally by Acharya Tejendra with your own pace and alignment in focus."
        image="https://www.vinyasayogaashram.com/dev/wp-content/themes/vinyasa-yoga-ashram/images/new/build/assets/images/vinyasa-yoga-ashram-teacher-training-school.jpg?v=CuGXmtKs"
        label="Explore offline programs"
      />

      <section className="border-b border-sage/12 bg-white px-3 py-6 sm:px-8 sm:py-8 lg:px-0">
        <div className="mx-auto grid w-full max-w-[1920px] grid-cols-2 gap-3 lg:w-[92%] lg:grid-cols-4 lg:gap-5 2xl:w-[88%]">
          {studioHighlights.map(([title, sub, Icon], index) => (
            <Reveal key={title} delay={index * 60}>
              <div className="flex h-full items-start gap-2.5 rounded-xl border border-sage/15 bg-cream/60 p-3 sm:items-center sm:gap-3.5 sm:p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest text-sand sm:h-10 sm:w-10">
                  <Icon size={17} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink sm:text-sm">{title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-ink/60 sm:text-xs">{sub}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Offline Studio Formats using ONLY local studio images */}
      <section className="px-3 py-10 sm:px-8 sm:py-18 lg:px-0 lg:py-22">
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <Reveal>
            <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
              <SectionHeading
                align="left"
                eyebrow="Offline Courses in Rishikesh"
                title="Real studio training with Acharya Tejendra."
                description="Choose 1-on-1 private mentorship, small-group studio batches, or restorative intensives at our Rishikesh campus."
              />
              <a
                href="#rishikesh-experience"
                className="hidden shrink-0 items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-sage transition hover:text-forest sm:inline-flex"
              >
                <span>See what&apos;s included</span>
                <ArrowRight size={14} />
              </a>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:gap-6 lg:grid-cols-3">
            {offlineStudioGallery.map((item, index) => (
              <Reveal key={item.title} delay={index * 80} variant="pop-in">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sage/18 bg-white shadow-[0_14px_38px_rgba(56,75,61,0.07)] transition duration-300 hover:-translate-y-1">
                  <div className="relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="aspect-[1.3] w-full object-cover object-center transition duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-md bg-sand px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest shadow-xs">
                      {item.tag}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <h3 className="font-display text-xl font-extrabold text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-ink/68 sm:text-sm">
                        {item.summary}
                      </p>
                      <ul className="mt-4 space-y-2 border-t border-sage/12 pt-4">
                        {item.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2 text-xs text-ink/80">
                            <Check size={13} className="mt-0.5 shrink-0 text-forest" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2 border-t border-sage/12 pt-4">
                      <OpenBookingButton
                        program={item.title}
                        className="inline-flex touch-manipulation items-center justify-center gap-1.5 rounded-xl bg-forest px-3 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.09em] text-white transition hover:bg-[#193326]"
                      >
                        <span>Apply Now</span>
                        <ArrowRight size={12} />
                      </OpenBookingButton>
                      <a
                        href={WHATSAPP_OFFLINE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/45 bg-white px-3 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.09em] text-forest transition hover:border-[#25D366] hover:bg-[#25D366]/10"
                      >
                        <span>WhatsApp</span>
                        <ArrowUpRight size={12} className="text-[#25D366]" />
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic Published Courses from Database */}
      {liveCourses.length > 0 && (
        <section className="border-t border-sage/12 bg-white px-3 py-10 sm:px-8 sm:py-16 lg:px-0">
          <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
            <Reveal>
              <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
                <SectionHeading
                  align="left"
                  eyebrow="Live Studio Catalog"
                  title="Active courses with Acharya Tejendra."
                  description="Join live online now or enquire to attend in person at our Rishikesh campus."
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
                  <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-sage/18 bg-cream/35 shadow-[0_12px_34px_rgba(56,75,61,0.06)] transition duration-300 hover:-translate-y-1">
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
                    <div className="flex flex-1 flex-col bg-white p-4 sm:p-6">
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
                        <OpenBookingButton
                          program={course.title}
                          className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.13em] text-coral transition hover:text-forest"
                        >
                          <span>Enquire Offline</span>
                          <ArrowUpRight size={13} />
                        </OpenBookingButton>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section
        id="rishikesh-experience"
        className="scroll-mt-24 bg-sage-pale px-3 py-10 sm:scroll-mt-28 sm:px-8 sm:py-18 lg:px-0 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <Reveal>
            <SectionHeading
              eyebrow="Seamless travel to India"
              title="Everything arranged for your stay in Rishikesh"
              description="Arrive in India without stress. From Dehradun airport guidance to studio props and quiet stay recommendations, we help with the essentials."
            />
          </Reveal>

          <div className="mt-8 grid gap-5 sm:mt-12 lg:grid-cols-2 lg:gap-8">
            <Reveal>
              <div className="h-full rounded-xl border border-sage/18 bg-white p-4 shadow-[0_12px_34px_rgba(56,75,61,0.06)] sm:rounded-2xl sm:p-7">
                <div className="flex items-center gap-2.5 border-b border-sage/12 pb-3.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sage-pale text-forest">
                    <Home size={18} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sage">
                      Studio &amp; Campus Support
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-ink sm:text-xl">
                      What&apos;s included in Rishikesh
                    </h3>
                  </div>
                </div>
                <ul className="mt-4 space-y-3 sm:mt-5">
                  {includedFeatures.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-ink/75">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-sage/15 text-forest">
                        <Check size={12} strokeWidth={2.5} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="h-full rounded-xl border border-sage/18 bg-white p-4 shadow-[0_12px_34px_rgba(56,75,61,0.06)] sm:rounded-2xl sm:p-7">
                <div className="flex items-center gap-2.5 border-b border-sage/12 pb-3.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest text-sand">
                    <Clock3 size={18} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sage">
                      Balanced daily flow
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-ink sm:text-xl">
                      A typical offline day
                    </h3>
                  </div>
                </div>
                <div className="mt-4 space-y-2.5 sm:mt-5">
                  {dailyRhythm.map(([time, session]) => (
                    <div
                      key={time}
                      className="flex items-center gap-3 rounded-lg bg-cream/70 px-3 py-2.5"
                    >
                      <span className="shrink-0 rounded-md bg-sage-pale px-2 py-1 text-[11px] font-extrabold tabular-nums text-forest">
                        {time}
                      </span>
                      <span className="text-xs font-semibold text-ink/80 sm:text-sm">{session}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-forest px-3 py-10 text-white sm:px-8 sm:py-18 lg:px-0 lg:py-24">
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-sand">
              Why VedantYogkulam
            </p>
            <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.035em] text-white sm:text-4xl lg:text-[46px]">
              Tradition, clarity, and care in every class
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:mt-12 md:grid-cols-3 md:gap-5">
            {reasons.map(([title, text, Icon], index) => (
              <Reveal key={title} delay={index * 80}>
                <article className="h-full rounded-xl border border-white/14 bg-white/7 p-5 backdrop-blur-xs sm:rounded-2xl sm:p-7">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-sand sm:h-11 sm:w-11">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em] sm:mt-6 sm:text-2xl">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-white/68">{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-3 py-10 sm:px-8 sm:py-18 lg:px-0 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1920px] items-center gap-8 lg:w-[92%] lg:grid-cols-[1fr_0.9fr] lg:gap-18 2xl:w-[88%]">
          <Reveal>
            <img
              src="/images/practice-warrior-rishikesh.jpg"
              alt="Acharya Tejendra practicing Virabhadrasana II in Rishikesh"
              className="aspect-[1.2] w-full rounded-xl object-cover shadow-[0_18px_48px_rgba(54,74,60,0.14)] sm:rounded-2xl"
            />
          </Reveal>

          <Reveal delay={120}>
            <div>
              <SectionHeading
                align="left"
                eyebrow="Chandreswar Nagar · Rishikesh"
                title="Build a practice you carry for life."
                description="Our offline sessions blend traditional Hatha study with personal English cueing so you leave Rishikesh stronger, calmer, and confident in your own practice."
              />
              <ul className="mt-6 space-y-2.5 sm:mt-8 sm:space-y-3">
                {[
                  'Direct guidance from Acharya Tejendra',
                  'Small batch sizes with individual alignment',
                  'All props, mats, and study support included',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-ink/72">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage/12 text-sage">
                      <Check size={13} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9">
                <ActionLink modal>Apply for Offline Course</ActionLink>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/55">
                  <Globe2 size={14} className="text-sage" />
                  Students welcome from 50+ countries
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
