import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import { ActionLink } from '../../components/action-link';
import { ResourcesToolkit } from '../../components/resources-toolkit';
import { Reveal } from '../../components/reveal';
import { SiteFooter } from '../../components/site-footer';
import { SiteHeader } from '../../components/site-header';

export const metadata: Metadata = {
  title: 'Yoga Practice Guides & Student Resources | VEDANTYOGKULAM',
  description:
    'Home setup checklists, camera framing tips, global timezone schedules, and preparation guides for Acharya Tejendra’s live online & Rishikesh yoga sessions.',
  openGraph: {
    title: 'Yoga Practice Guides & Student Resources | VEDANTYOGKULAM',
    description:
      'Everything you need before your first live online or Rishikesh yoga session with Acharya Tejendra.',
    type: 'website',
    images: [
      {
        url: '/images/strength-ganga-bg.jpg',
        alt: 'Acharya Tejendra — VedantYogkulam Student Resources',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/strength-ganga-bg.jpg'],
  },
};

export default function ResourcesPage() {
  return (
    <main className="overflow-x-clip bg-cream text-ink">
      <SiteHeader solid />

      <div className="px-3 pb-14 pt-22 sm:px-8 sm:pb-20 sm:pt-28 lg:px-0 lg:pb-24 lg:pt-30">
        <div className="mx-auto w-full max-w-[1920px] space-y-12 sm:space-y-16 lg:w-[92%] 2xl:w-[88%]">
          {/* Bento Intro & Starter Kit Card (no dark PageHero) */}
          <section className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
            <Reveal className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-sage/25 bg-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-forest sm:text-[11px]">
                <BookOpen size={12} className="text-coral" />
                Student Resources · Practice Toolkit
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-[-0.035em] text-ink sm:text-5xl">
                Small reminders carry{' '}
                <span className="text-forest">a long way.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-ink/70 sm:text-base sm:leading-7">
                Whether you are joining your very first live Zoom session from home or preparing to
                visit Acharya Tejendra in Rishikesh, use this practical toolkit to set up your
                space, timezones, and props effortlessly.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <ActionLink modal>Book Free Trial</ActionLink>
                <Link
                  href="/online-courses"
                  className="inline-flex items-center gap-2 rounded-full border border-forest/25 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-forest transition hover:border-forest hover:bg-sage-pale/60"
                >
                  <span>View Live Courses</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={90} variant="pop-in" className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-forest/15 bg-forest text-white shadow-[0_22px_54px_rgba(24,49,38,0.16)]">
                <div className="relative overflow-hidden">
                  <img
                    src="/images/retreat-studio-bolster.jpg"
                    alt="Supported restorative yoga practice with bolsters in Rishikesh"
                    className="aspect-[1.85] w-full object-cover object-center opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#13261d] via-[#13261d]/25 to-transparent" />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest">
                    <Sparkles size={11} />
                    Quick Start Checklist
                  </span>
                </div>
                <div className="p-5 sm:p-6">
                  <h2 className="font-display text-lg font-bold sm:text-xl">
                    Before Your First Live Session
                  </h2>
                  <ul className="mt-3 space-y-2 text-xs text-white/80 sm:text-sm">
                    {[
                      '1 yoga mat or folded cotton blanket',
                      'Camera 6 ft away at hip height',
                      'Light stomach (2 hrs after a meal)',
                      '7-day class replay access included',
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <CheckCircle2 size={14} className="shrink-0 text-sand" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </section>

          <ResourcesToolkit />
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
