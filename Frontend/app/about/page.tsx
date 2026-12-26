import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Clock3,
  Globe2,
  HeartHandshake,
  Languages,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { ActionLink } from '../../components/action-link';
import { PageHero } from '../../components/page-hero';
import { Reveal } from '../../components/reveal';
import { SectionHeading } from '../../components/section-heading';
import { SiteFooter } from '../../components/site-footer';
import { SiteHeader } from '../../components/site-header';

export const metadata: Metadata = {
  title: 'About VedantYogkulam | Acharya Tejendra & Rishikesh Yoga Lineage',
  description:
    'Rooted in Rishikesh and teaching students across 50+ countries. Meet Acharya Tejendra and discover VedantYogkulam’s traditional lineage, studio, and live online practice.',
  openGraph: {
    title: 'About VedantYogkulam | Acharya Tejendra & Rishikesh Yoga Lineage',
    description:
      'Rooted in Rishikesh and teaching students across 50+ countries. Meet Acharya Tejendra and discover VedantYogkulam’s philosophy.',
    type: 'website',
    images: [
      {
        url: '/images/strength-ganga-bg.jpg',
        alt: 'Acharya Tejendra meditating by the Ganga in Rishikesh — VEDANTYOGKULAM',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/strength-ganga-bg.jpg'],
  },
};

const impactMetrics = [
  ['10,000+', 'Global Students Guided', 'Europe, UK, Americas, UAE & APAC'],
  ['50+', 'Countries Connected', 'Live online & Rishikesh cohorts'],
  ['15+', 'Years Teaching', 'Hatha, Vinyasa, Ashtanga & Pranayama'],
  ['4.9 / 5', 'Verified Google Rating', 'Consistent student transformation'],
] as const;

const values = [
  [
    'Practice without pressure',
    'Every body deserves a place to begin without comparison, performance, or rigid expectations.',
    Leaf,
  ],
  [
    'Guidance you can feel',
    'Clear English instruction, real-time visual posture feedback, and practical cues you immediately understand.',
    ShieldCheck,
  ],
  [
    'A practice for real life',
    'Build lasting strength, mobility, and nervous-system calm in a way that adapts to your work and travel rhythm.',
    HeartHandshake,
  ],
] as const;

const globalTrustPillars = [
  [
    'Authentic Rishikesh Lineage',
    'Trained and rooted in the world capital of yoga along the Himalayas — never diluted trends.',
    MapPin,
  ],
  [
    'Yoga Alliance USA Certified',
    'Structured philosophy, pranayama, and functional anatomy taught to internationally recognized standards.',
    Award,
  ],
  [
    'Multi-Timezone Live Rooms',
    'Morning and evening sessions scheduled seamlessly across London, Berlin, New York, Dubai & Sydney.',
    Clock3,
  ],
  [
    'Fluent English & Trauma-Informed',
    'Warm, conversational cueing with traditional Sanskrit explained simply and respectfully.',
    Languages,
  ],
] as const;

const studioShowcase = [
  {
    title: 'Precision Spine & Backbend Work',
    tag: 'VedantYogkulam Studio',
    image: '/images/retreat-studio-backbend.jpg',
  },
  {
    title: 'Grounding Hip & Breath Sadhana',
    tag: 'Mindful Mobility',
    image: '/images/retreat-studio-floor.jpg',
  },
  {
    title: 'Supported Bolster Rest & Pranayama',
    tag: 'Deep Recovery',
    image: '/images/retreat-studio-bolster.jpg',
  },
] as const;

const globalRegions = [
  ['North America & UK', 'New York, Toronto & London morning/evening slots'],
  ['Continental Europe', 'Berlin, Amsterdam, Paris & Madrid small-group rooms'],
  ['Middle East & Asia-Pacific', 'Dubai, Singapore, Tokyo & Sydney live sessions'],
  ['Rishikesh, India Sanctuary', 'Chandreswar Nagar studio & offline immersions'],
] as const;

export default function AboutPage() {
  return (
    <main className="overflow-x-clip bg-cream text-ink">
      <SiteHeader />

      <PageHero
        compact
        eyebrow="About VedantYogkulam"
        title="Learn with guidance, not pressure."
        description="Authentic Himalayan yoga rooted in Rishikesh, guided personally by Acharya Tejendra in clear English for students worldwide."
        image="/images/strength-ganga-bg.jpg"
      />

      {/* Founder & Lineage Story */}
      <section className="px-3 py-10 sm:px-8 sm:py-16 lg:px-0 lg:py-22">
        <div className="mx-auto grid w-full max-w-[1920px] items-center gap-8 sm:gap-12 lg:w-[92%] lg:grid-cols-[0.94fr_1.06fr] lg:gap-16 2xl:w-[88%]">
          <Reveal className="relative">
            <div className="grid grid-cols-12 gap-3 sm:gap-4">
              <div className="col-span-7 overflow-hidden rounded-2xl border border-sage/20 bg-white p-1.5 shadow-[0_22px_54px_rgba(35,59,48,0.14)]">
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src="/images/hero-ritesh.webp"
                    alt="Acharya Tejendra meditating by the sacred Ganga in Rishikesh"
                    className="aspect-[3/3.7] w-full object-cover object-center"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0f2017]/90 via-[#0f2017]/35 to-transparent p-3.5 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sand">
                      Founder &amp; Sole Guide
                    </p>
                    <p className="font-display text-sm font-bold sm:text-base">Acharya Tejendra</p>
                  </div>
                </div>
              </div>

              <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                <div className="overflow-hidden rounded-2xl border border-sage/20 bg-white p-1.5 shadow-[0_16px_38px_rgba(35,59,48,0.1)]">
                  <img
                    src="/images/practice-warrior-rishikesh.jpg"
                    alt="Acharya Tejendra practicing Virabhadrasana II beside the Ganga in Rishikesh"
                    className="aspect-[4/4.3] w-full rounded-xl object-cover object-center"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-center rounded-2xl border border-sage/20 bg-white p-3.5 shadow-sm sm:p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest text-sand">
                      <Globe2 size={15} />
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-ink">50+ Countries</p>
                      <p className="text-[10.5px] text-ink/55">Rishikesh to the world</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <SectionHeading
              align="left"
              eyebrow="The why behind the work"
              title="Yoga should meet you where you are."
              description="VedantYogkulam began in Rishikesh with a simple conviction: a great class is never about forcing yourself into extreme shapes. It is about learning to listen to your breath, move intelligently, and step off the mat steadier than you arrived."
            />
            <p className="mt-4 max-w-xl text-sm leading-6 text-ink/68 sm:mt-5 sm:text-[15px] sm:leading-7">
              As the sole lead teacher at VedantYogkulam, <strong>Acharya Tejendra</strong>{' '}
              personally guides complete beginners, busy professionals, travelers, and dedicated
              practitioners across Europe, North America, the Middle East, and Asia-Pacific through
              live Zoom sessions and in-person Rishikesh intensives.
            </p>

            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {[
                'Direct personal guidance from Acharya Tejendra',
                'Real-time posture & breathing corrections',
                '100% clear English instruction',
                'Chandreswar Nagar, Rishikesh campus',
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 rounded-lg border border-sage/15 bg-white px-3 py-2 text-xs font-semibold text-forest"
                >
                  <Check size={13} className="shrink-0 text-coral" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href="/online-courses"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest px-3 py-3 text-[10.5px] font-bold uppercase tracking-[0.08em] text-white shadow-[0_12px_26px_rgba(24,49,38,0.2)] transition hover:-translate-y-0.5 hover:bg-[#193326] sm:gap-2 sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
              >
                <span className="truncate">Online Courses</span>
                <ArrowRight size={14} className="shrink-0" />
              </Link>
              <Link
                href="/retreats"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sage/30 bg-white px-3 py-3 text-[10.5px] font-bold uppercase tracking-[0.08em] text-forest shadow-2xs transition hover:border-forest hover:bg-sage-pale/50 sm:gap-2 sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
              >
                <span className="truncate">VedantYogkulam Studio</span>
                <ArrowUpRight size={14} className="shrink-0" />
              </Link>
            </div>
          </Reveal>
        </div>

        {/* 4 Impact Metrics */}
        <div className="mx-auto mt-10 grid w-full max-w-[1920px] grid-cols-2 gap-3 sm:mt-16 sm:gap-5 md:grid-cols-4 lg:w-[92%] 2xl:w-[88%]">
          {impactMetrics.map(([value, title, sub], index) => (
            <Reveal key={title} delay={index * 70}>
              <div className="h-full rounded-xl border border-sage/15 bg-white p-4 shadow-[0_10px_28px_rgba(56,75,61,0.05)] sm:rounded-2xl sm:p-6">
                <p className="font-display text-2xl font-extrabold tracking-[-0.03em] text-forest sm:text-3xl">
                  {value}
                </p>
                <p className="mt-1 text-xs font-bold text-ink sm:text-sm">{title}</p>
                <p className="mt-1 text-[11px] leading-snug text-ink/55 sm:text-xs">{sub}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Inside Our Rishikesh Studio */}
      <section className="border-y border-sage/12 bg-white px-3 py-10 sm:px-8 sm:py-16 lg:px-0 lg:py-22">
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <Reveal>
            <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
              <SectionHeading
                align="left"
                eyebrow="Chandreswar Nagar · Rishikesh"
                title="Inside our Rishikesh sanctuary."
                description="Real studio moments from our sunlit Himalayan hall — equipped with mats, wooden blocks, bolsters, and aerial silks for safe alignment."
              />
              <Link
                href="/retreats"
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.13em] text-forest transition hover:text-coral"
              >
                <span>Explore offline courses</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            {studioShowcase.map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <article className="group overflow-hidden rounded-xl border border-sage/18 bg-cream/40 shadow-[0_12px_34px_rgba(56,75,61,0.06)] transition duration-300 hover:-translate-y-1">
                  <div className="relative overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="aspect-[1.28] w-full object-cover object-center transition duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-md bg-sand px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest shadow-xs">
                      {item.tag}
                    </span>
                  </div>
                  <div className="bg-white p-4">
                    <h3 className="font-display text-base font-bold text-ink sm:text-lg">
                      {item.title}
                    </h3>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What Guides Us */}
      <section className="bg-sage-pale px-3 py-10 sm:px-8 sm:py-18 lg:px-0 lg:py-24">
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <SectionHeading
            eyebrow="What guides us"
            title="Authentic Indian yoga, made accessible globally"
            description="Students travel across continents to study with Acharya Tejendra in Rishikesh — or connect live from home around the world."
          />

          <div className="mt-8 grid gap-4 sm:mt-12 md:grid-cols-3 md:gap-5">
            {values.map(([title, text, Icon], index) => (
              <Reveal key={title} delay={index * 80}>
                <article className="h-full rounded-xl border border-sage/15 bg-white p-5 shadow-[0_10px_30px_rgba(56,75,61,0.05)] sm:rounded-2xl sm:p-7">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage/10 text-sage sm:h-12 sm:w-12">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.03em] text-ink sm:mt-6 sm:text-2xl">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-ink/62">{text}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {globalTrustPillars.map(([title, text, Icon], index) => (
              <Reveal key={title} delay={index * 70}>
                <div className="flex h-full flex-col rounded-xl border border-sage/20 bg-white/85 p-4 backdrop-blur-xs sm:rounded-2xl sm:p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest text-sand">
                      <Icon size={15} />
                    </span>
                    <h4 className="text-sm font-bold text-ink">{title}</h4>
                  </div>
                  <p className="mt-2.5 text-xs leading-5 text-ink/62 sm:text-[13px]">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Your Guide & Global Community */}
      <section className="bg-forest px-3 py-12 text-white sm:px-8 sm:py-20 lg:px-0 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1920px] items-center gap-8 lg:w-[92%] lg:grid-cols-[1fr_0.9fr] lg:gap-14 2xl:w-[88%]">
          <Reveal>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-sand">
              <UserCheck size={13} />
              Meet your guide · Acharya Tejendra
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-[1.08] tracking-[-0.04em] sm:mt-4 sm:text-5xl">
              Traditional roots. A modern, human way to teach.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/75 sm:mt-6 sm:text-[15px] sm:leading-7">
              Whether you join a 6 AM live stream from London, book private therapeutic sessions
              from New York, or arrive in Rishikesh for hands-on studio training beside the Ganga,
              our goal stays simple: build a mindful relationship with breath and movement that
              lasts beyond the mat.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <ActionLink href="/contact" light>
                Book a free conversation
              </ActionLink>
              <Link
                href="/online-courses"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-sand transition hover:border-white hover:text-white"
              >
                <span>View live programs</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-xl border border-white/15 bg-white/8 p-4 backdrop-blur-sm sm:rounded-2xl sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <Users size={18} className="text-sand" />
                  <p className="font-display text-lg font-bold sm:text-xl">
                    Where our community practices
                  </p>
                </div>
                <span className="rounded-md bg-white/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sand">
                  Global
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {globalRegions.map(([region, detail]) => (
                  <div
                    key={region}
                    className="rounded-lg border border-white/10 bg-white/6 p-3.5"
                  >
                    <p className="text-xs font-bold text-sand">{region}</p>
                    <p className="mt-1 text-xs leading-5 text-white/72">{detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
