'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock3,
  Compass,
  Globe2,
  Headphones,
  HeartHandshake,
  Laptop,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { ActionLink } from './action-link';
import { Reveal } from './reveal';

type GuideCategory = 'all' | 'setup' | 'breath' | 'schedule' | 'rishikesh';

const CATEGORIES: { id: GuideCategory; label: string }[] = [
  { id: 'all', label: 'All Resources' },
  { id: 'setup', label: 'Home Setup' },
  { id: 'breath', label: 'Breath & Body' },
  { id: 'schedule', label: 'Live Class Prep' },
  { id: 'rishikesh', label: 'Rishikesh Visit' },
];

const TOOLKIT_CARDS = [
  {
    category: 'setup' as const,
    badge: '01 · Space & Props',
    title: '2×2m Quiet Floor Space',
    description:
      'Any flat corner works. If you do not have blocks or a bolster yet, keep a firm sofa cushion, bath towel, and long scarf nearby.',
    tip: 'Practice barefoot on a non-slip mat or folded cotton rug.',
    icon: Compass,
  },
  {
    category: 'setup' as const,
    badge: '02 · Camera Angle',
    title: '6-Foot Side-Profile Framing',
    description:
      'Place your laptop or phone at hip height roughly 6 feet away at a slight diagonal so Acharya Tejendra can see your spine and feet clearly.',
    tip: 'Face a window or lamp rather than sitting with bright light behind you.',
    icon: Camera,
  },
  {
    category: 'breath' as const,
    badge: '03 · Empty Stomach',
    title: '2-Hour Meal Window',
    description:
      'Avoid heavy meals for 2 hours before asana or pranayama. A few sips of warm water or herbal tea 20 minutes prior is ideal.',
    tip: 'Breathe through the nose smoothly unless guided otherwise.',
    icon: Wind,
  },
  {
    category: 'breath' as const,
    badge: '04 · Zero Pressure',
    title: 'Arrive Stiff or Brand New',
    description:
      'Flexibility is the result of practice, never a prerequisite. Every posture is adapted to your joints, lower back, and energy that day.',
    tip: 'Mention any knee, wrist, or back sensitivity at the start of class.',
    icon: HeartHandshake,
  },
  {
    category: 'schedule' as const,
    badge: '05 · Replays & Timing',
    title: 'Morning, Evening & Replays',
    description:
      'Join live 6 days a week (Mon–Sat) in morning or evening batches. Missed a live session? Catch up smoothly with 7-day class recordings.',
    tip: 'Join the Zoom room 5 minutes early to settle your breath.',
    icon: Laptop,
  },
  {
    category: 'rishikesh' as const,
    badge: '06 · In-Person Campus',
    title: 'Traveling to Rishikesh',
    description:
      'Fly into Dehradun (DED) — 40 minutes from our Chandreswar Nagar studio. We assist with nearby quiet stays and arrival timing.',
    tip: 'Bring light cotton layers and modest ashram-friendly attire.',
    icon: Sun,
  },
] as const;

const TIMEZONE_SLOTS = [
  { region: 'India (IST)', morning: '06:30 AM', evening: '07:00 PM' },
  { region: 'UK / London', morning: '02:00 AM', evening: '02:30 PM' },
  { region: 'Dubai (GST)', morning: '05:00 AM', evening: '05:30 PM' },
  { region: 'Singapore (SGT)', morning: '09:00 AM', evening: '09:30 PM' },
  { region: 'New York (EST)', morning: '08:00 PM*', evening: '08:30 AM' },
  { region: 'Sydney (AEST)', morning: '12:00 PM', evening: '12:30 AM' },
] as const;

export function ResourcesToolkit() {
  const [activeCategory, setActiveCategory] = useState<GuideCategory>('all');

  const visibleCards =
    activeCategory === 'all'
      ? TOOLKIT_CARDS
      : TOOLKIT_CARDS.filter((card) => card.category === activeCategory);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Interactive Filterable Resource Grid */}
      <section>
        <Reveal>
          <div className="flex flex-col gap-4 border-b border-sage/18 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-coral sm:text-[11px]">
                Step-by-step student handbook
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-3xl">
                Prepare with clarity &amp; calm.
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-forest text-white shadow-xs'
                        : 'border border-sage/20 bg-white text-ink/70 hover:border-forest/35 hover:text-forest'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {visibleCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <Reveal key={card.title} delay={idx * 60} variant="pop-in">
                <article className="group flex h-full flex-col justify-between rounded-2xl border border-sage/18 bg-white p-5 shadow-[0_10px_28px_rgba(35,59,48,0.05)] transition duration-300 hover:-translate-y-1 hover:border-forest/30 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-sage-pale px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest">
                        {card.badge}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-sand transition-transform duration-300 group-hover:scale-105">
                        <Icon size={17} />
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-lg font-extrabold text-ink sm:text-xl">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs leading-6 text-ink/68 sm:text-sm">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream/75 px-3 py-2.5 text-[11px] leading-5 text-forest">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-coral" />
                    <span className="font-semibold">{card.tip}</span>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Visual Camera & Studio Reference + Timezone Strip */}
      <section className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        <Reveal className="lg:col-span-5" variant="pop-in">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-sage/20 bg-white shadow-[0_16px_42px_rgba(35,59,48,0.08)]">
            <div className="relative overflow-hidden">
              <img
                src="/images/retreat-studio-floor.jpg"
                alt="Grounded floor practice with yoga blocks in the Rishikesh studio"
                className="aspect-[1.45] w-full object-cover object-center"
              />
              <span className="absolute left-3.5 top-3.5 rounded-full bg-forest/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-sand backdrop-blur-xs">
                Home Prop Swap
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <h3 className="font-display text-xl font-bold text-ink">
                  No fancy studio gear required.
                </h3>
                <p className="mt-2 text-xs leading-6 text-ink/68 sm:text-sm">
                  Every online session with Acharya Tejendra is designed around what you already
                  have at home — a mat, a firm pillow, and a wall.
                </p>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-sage/12 pt-4 text-center text-[11px]">
                <div className="rounded-lg bg-cream p-2">
                  <p className="font-bold text-forest">Block</p>
                  <p className="text-ink/55">Thick book</p>
                </div>
                <div className="rounded-lg bg-cream p-2">
                  <p className="font-bold text-forest">Strap</p>
                  <p className="text-ink/55">Scarf / belt</p>
                </div>
                <div className="rounded-lg bg-cream p-2">
                  <p className="font-bold text-forest">Bolster</p>
                  <p className="text-ink/55">Sofa cushion</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={90} className="lg:col-span-7" variant="pop-in">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_16px_42px_rgba(35,59,48,0.08)] sm:p-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sage/12 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-pale text-forest">
                    <Globe2 size={18} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-coral">
                      Global Timezone Guide
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-ink sm:text-xl">
                      Live Cohort Timings Around the World
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-[11px] font-bold text-forest">
                  <Clock3 size={12} />
                  Mon – Sat
                </span>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {TIMEZONE_SLOTS.map((slot) => (
                  <div
                    key={slot.region}
                    className="rounded-xl border border-sage/15 bg-cream/60 p-3"
                  >
                    <p className="text-xs font-extrabold text-forest">{slot.region}</p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink/75">
                      <span>Morning:</span>
                      <span className="font-bold tabular-nums">{slot.morning}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[11px] text-ink/75">
                      <span>Evening:</span>
                      <span className="font-bold tabular-nums">{slot.evening}</span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-ink/50">
                * New York 08:00 PM corresponds to the previous evening EST; 1-on-1 sessions can be
                scheduled in any custom slot.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-forest p-4 text-white">
              <div className="flex items-center gap-3">
                <Headphones size={18} className="shrink-0 text-sand" />
                <div>
                  <p className="text-xs font-bold sm:text-sm">Need help picking your batch?</p>
                  <p className="text-[11px] text-white/70">
                    Book a free trial and Acharya Tejendra will recommend the right fit.
                  </p>
                </div>
              </div>
              <ActionLink modal light size="sm">
                Book Free Trial
              </ActionLink>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Quick Resource Paths */}
      <section className="grid gap-4 md:grid-cols-3 sm:gap-5">
        {[
          {
            title: 'Live Online Courses',
            desc: 'Monthly memberships, 90-day transformation packs, and 3/5/7-day workshops.',
            href: '/online-courses',
            cta: 'Browse online courses',
            icon: Sparkles,
          },
          {
            title: 'Yoga Journal & Guides',
            desc: 'Read deep-dive articles on pranayama, spinal alignment, and mindful habits.',
            href: '/blog',
            cta: 'Read Yoga Blogs',
            icon: BookOpen,
          },
          {
            title: 'Rishikesh Offline Studio',
            desc: 'Plan an in-person intensive or 1-on-1 sadhana in Chandreswar Nagar, Rishikesh.',
            href: '/retreats',
            cta: 'Explore Rishikesh offline',
            icon: ArrowRight,
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <Reveal key={item.title} delay={idx * 70} variant="pop-in">
              <Link
                href={item.href}
                className="group flex h-full flex-col justify-between rounded-2xl border border-sage/18 bg-white p-5 shadow-[0_10px_28px_rgba(35,59,48,0.05)] transition duration-300 hover:-translate-y-1 hover:border-forest/35 sm:p-6"
              >
                <div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-pale text-forest transition-colors group-hover:bg-forest group-hover:text-sand">
                    <Icon size={18} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-ink/65 sm:text-sm">{item.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.13em] text-forest transition group-hover:text-coral">
                  <span>{item.cta}</span>
                  <ArrowUpRight
                    size={14}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}

