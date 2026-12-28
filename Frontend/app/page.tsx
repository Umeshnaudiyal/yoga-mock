'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  HeartHandshake,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { ActionLink } from '../components/action-link';
import { ExperienceSection } from '../components/experience-section';
import { FooterMandala } from '../components/footer-enquiry-banner';
import { HomeBookGallerySection } from '../components/home-book-gallery-section';
import { LiveGuidanceSection } from '../components/live-guidance-section';
import { HomeOnlineCoursesSection } from '../components/home-online-courses-section';
import { HomePromoBannerSection } from '../components/home-promo-banner-section';
import { JournalPreviewSection } from '../components/journal-preview-section';
import { MobileHeroVideo } from '../components/mobile-hero-video';
import { Reveal } from '../components/reveal';
import { ScrollStorySection } from '../components/scroll-story-section';
import { SiteFooter } from '../components/site-footer';
import { SiteHeader } from '../components/site-header';
import { StoriesSection } from '../components/stories-section';
import { TeachingStepsSection } from '../components/teaching-steps-section';

const cdn = 'https://cdn.riteshyogaa.com';

const faqs = [
  {
    tag: 'Beginners',
    icon: Sparkles,
    question: 'Can beginners join?',
    answer: 'Absolutely. Every session is adapted to your experience, body, and goals. You do not need to be flexible to begin.',
  },
  {
    tag: 'Flexibility',
    icon: HeartHandshake,
    question: 'Do I need to be flexible?',
    answer: 'Not at all. Flexibility is something you gently build over time through consistent, comfortable practice.',
  },
  {
    tag: 'Online setup',
    icon: Video,
    question: 'What do I need for online sessions?',
    answer: 'A yoga mat, a little open space, comfortable clothing, and a reliable internet connection are all you need.',
  },
  {
    tag: 'Duration',
    icon: Clock3,
    question: 'How long is each session?',
    answer: 'Most live sessions run for 45 to 60 minutes, with enough time for movement, breathwork, and a calm finish.',
  },
  {
    tag: 'Personalization',
    icon: Users,
    question: 'Are sessions personalized?',
    answer: 'Yes. One-on-one sessions are built around your goals, while small groups still receive real-time guidance and corrections.',
  },
  {
    tag: 'Free trial',
    icon: CalendarDays,
    question: 'Can I book a trial session?',
    answer: 'Yes. Start with a free introductory conversation so we can find the right way for you to practice.',
  },
];

function SectionHeading({ eyebrow, title, description, align = 'center' }: { eyebrow?: string; title: string; description?: string; align?: 'center' | 'left' }) {
  return (
    <div className={`${align === 'center' ? 'mx-auto text-center' : 'text-left'} max-w-2xl`}>
      {/* {eyebrow && <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-sage">{eyebrow}</p>} */}
      <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[46px]">{title}</h2>
      <p className="mt-3 text-[15px] leading-6 text-ink/65 sm:mt-5 sm:text-base sm:leading-7">{description}</p>
    </div>
  );
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="overflow-x-clip bg-cream text-ink">
      <SiteHeader />
      <section className="relative overflow-hidden bg-[#182b22] text-white">
        <MobileHeroVideo />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_70%_65%_at_18%_28%,rgba(128,155,134,0.22),transparent_68%),radial-gradient(ellipse_55%_60%_at_78%_34%,rgba(226,200,159,0.16),transparent_65%),linear-gradient(155deg,#1d3328_0%,#233b30_52%,#16261f_100%)] lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:28px_28px] opacity-40 lg:block"
        />

        <div
          id="top"
          className="relative z-10 mx-auto grid min-h-[92svh] w-full max-w-[1920px] grid-cols-1 items-center gap-6 px-4 pb-16 pt-24 sm:gap-10 sm:px-8 sm:pb-24 sm:pt-36 lg:min-h-0 lg:w-[92%] lg:grid-cols-12 lg:gap-12 lg:px-0 lg:pb-32 lg:pt-36 xl:gap-16 xl:pt-40 2xl:w-[86%]"
        >
          <div className="flex flex-col justify-center lg:col-span-6 xl:col-span-7">
            <Link
              href="/online-courses"
              className="hero-enter mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-sand backdrop-blur-sm transition duration-200 hover:border-sand/50 hover:bg-white/[0.14] sm:mb-6 sm:gap-2.5 sm:px-3.5 sm:py-2 sm:text-[10px] sm:tracking-[0.2em]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-sand" />
              <span>LIVE ONLINE YOGA CLASSES</span>
              <ArrowUpRight size={12} className="text-sand/80" />
            </Link>

            <h1
              style={{ '--hero-delay': '110ms' } as React.CSSProperties}
              className="hero-enter font-display text-[1.85rem] font-bold leading-[1.16] tracking-[-0.035em] sm:text-5xl sm:leading-[1.12] sm:tracking-[-0.04em] lg:text-[52px] xl:text-[60px]"
            >
              Transform Your Body &amp; Mind With{' '}
              <span className="text-sand">Live Online Yoga Classes</span>
            </h1>

            <p
              style={{ '--hero-delay': '210ms' } as React.CSSProperties}
              className="hero-enter mt-4 max-w-xl text-[14px] leading-6 text-white/80 sm:mt-6 sm:text-[17px] sm:leading-7 lg:text-lg"
            >
              <span className="sm:hidden">
                Join expert-led live yoga sessions from home to build flexibility, strength, and
                daily calm with personal guidance.
              </span>
              <span className="hidden sm:inline">
                Join expert-led live yoga sessions from the comfort of your home. Improve flexibility,
                build strength, reduce everyday stress, and develop a healthier lifestyle with
                personal guidance from experienced yoga teachers.
              </span>
            </p>

            <div
              style={{ '--hero-delay': '310ms' } as React.CSSProperties}
              className="hero-enter mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-3"
            >
              <ActionLink modal light>
                BOOK YOUR FREE TRIAL
              </ActionLink>
              <Link
                href="/online-courses"
                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border border-white/30 bg-white/[0.05] px-5 py-2.5 text-[12px] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-sm transition duration-300 hover:border-sand/70 hover:bg-white/10 sm:gap-2.5 sm:px-6 sm:py-3 sm:text-[13px]"
              >
                <Sparkles
                  size={14}
                  className="text-sand transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                />
                <span>EXPLORE YOGA PROGRAMS</span>
                <ArrowUpRight
                  size={14}
                  className="text-sand transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>

            <div
              style={{ '--hero-delay': '400ms' } as React.CSSProperties}
              className="hero-enter mt-7 flex items-center gap-3 text-[11.5px] text-white/85 sm:mt-10 sm:flex-wrap sm:text-xs"
            >
              <span className="flex shrink-0 -space-x-2">
                {['dev.webp', 'anjali.webp', '1.webp', '2.webp'].map((image) => (
                  <img
                    key={image}
                    src={`${cdn}/testimonials/${image}`}
                    alt="Student"
                    className="h-7 w-7 rounded-full border-2 border-[#1b3026] object-cover sm:h-8 sm:w-8"
                  />
                ))}
              </span>
              <div className="flex flex-col leading-4 sm:flex-row sm:items-center sm:gap-2.5 sm:leading-5">
                <span className="max-w-md">
                  <span className="sm:hidden">Growing community practising live together</span>
                  <span className="hidden sm:inline">
                    Join a growing community of yoga practitioners learning and practising together.
                  </span>
                </span>
                <span className="mt-0.5 text-[11px] tracking-wider text-sand sm:mt-0 sm:text-xs">
                  ★★★★★
                </span>
              </div>
            </div>

            <div
              style={{ '--hero-delay': '480ms' } as React.CSSProperties}
              className="hero-enter mt-6 grid max-w-2xl grid-cols-2 gap-x-4 gap-y-3 border-t border-white/12 pt-5 sm:mt-8 sm:grid-cols-4 sm:gap-x-4 sm:gap-y-3 sm:pt-6"
            >
              {[
                'Live Interactive Yoga Sessions',
                'Expert Teacher Guidance',
                'Beginner-Friendly Classes',
                'Practice From Anywhere',
              ].map((point) => (
                <div key={point} className="flex min-w-0 items-start gap-1.5 sm:gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sand" />
                  <p className="text-[10.5px] font-semibold leading-4 text-white/90 sm:text-xs">
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{ '--hero-delay': '180ms' } as React.CSSProperties}
            className="hero-enter relative hidden justify-center lg:col-span-6 lg:flex lg:justify-end xl:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 text-sand/[0.11] sm:-right-14 sm:-top-14"
            >
              <FooterMandala className="h-[310px] w-[310px] sm:h-[390px] sm:w-[390px] xl:h-[440px] xl:w-[440px]" />
            </div>

            <div className="relative w-full max-w-[350px] rounded-[28px] border border-white/15 bg-white/[0.06] p-2 shadow-[0_32px_90px_rgba(8,18,13,0.48)] backdrop-blur-md sm:max-w-[400px] sm:rounded-[34px] sm:p-2.5 lg:max-w-[420px] xl:max-w-[445px]">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[22px] bg-[#192b22] sm:rounded-[26px]">
                <img
                  src="/images/hero-ritesh.webp"
                  alt="Acharya Tejendra meditating on the peaceful banks of the Ganga in Rishikesh"
                  className="hero-bg-zoom h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/15 sm:rounded-[26px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#122019]/92 via-[#122019]/42 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sand">
                      Rishikesh · By the Ganga
                    </p>
                    <p className="mt-0.5 truncate text-sm font-semibold tracking-[-0.015em] text-white sm:text-[15px]">
                      Guided by Acharya Tejendra
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    Live Daily
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-12 rounded-t-[50%] bg-cream sm:h-16" />
      </section>

      <ScrollStorySection />

      <LiveGuidanceSection />

      <HomeOnlineCoursesSection />

      <TeachingStepsSection />

      <ExperienceSection />

      <StoriesSection />

      <HomeBookGallerySection />

      <section className="bg-cream px-3 pb-10 pt-4 sm:px-8 sm:py-20 lg:px-0 lg:py-28">
        <div className="mx-auto grid w-full max-w-[1920px] items-center gap-8 sm:gap-12 lg:w-[92%] lg:grid-cols-[0.88fr_1.12fr] lg:gap-20 2xl:w-[88%]">
          <Reveal>
            <div><SectionHeading align="left" eyebrow="Choose your rhythm" title="Choose the way you want to practice" description="There is no one right way to begin. Choose a rhythm that feels supportive, sustainable, and genuinely yours." /><div className="mt-6 space-y-2.5 sm:mt-8 sm:space-y-3">{[['Build consistency', 'Make yoga a regular habit with guidance that keeps you motivated and accountable.', '2–4', 'sessions per month'], ['Work on your goals', 'Focus on your specific health goals with personalized 1-on-1 guidance.', '2–3', 'sessions per week'], ['Transform your lifestyle', 'Experience lasting results with a balanced approach to body, mind, and breath.', '3+', 'sessions per week']].map(([title, text, number, label]) => <div key={title} className="flex items-center gap-3.5 rounded-xl border border-sage/15 bg-white p-3.5 sm:gap-4 sm:rounded-2xl sm:p-5"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage/10 text-sage"><Check size={17} /></span><div className="min-w-0 flex-1"><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-ink/55">{text}</p></div><div className="hidden border-l border-sage/15 pl-4 text-right sm:block"><p className="font-display text-xl font-semibold text-sage">{number}</p><p className="text-[10px] uppercase tracking-[0.1em] text-ink/45">{label}</p></div></div>)}</div></div>
          </Reveal>
          <Reveal delay={110}>
            <div className="relative"><div className="absolute -inset-2.5 hidden rounded-2xl border border-sage/15 sm:-inset-4 sm:block sm:rounded-[30px]" /><img src="/images/practice-warrior-rishikesh.jpg" alt="Acharya Tejendra practicing Virabhadrasana II beside the Ganga in Rishikesh" className="relative aspect-[0.86] w-full rounded-xl object-cover shadow-[0_22px_55px_rgba(54,74,60,0.14)] sm:rounded-2xl" /><div className="absolute -bottom-4 left-2 flex items-center gap-3 rounded-xl bg-white p-3 shadow-[0_14px_34px_rgba(42,61,48,0.14)] sm:-bottom-5 sm:-left-7 sm:rounded-2xl sm:p-4"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage text-white"><ShieldCheck size={19} /></span><div><p className="text-xs font-bold">Start anytime, anywhere</p><p className="mt-1 text-[11px] text-ink/50">No credit card required</p></div></div></div>
          </Reveal>
        </div>
      </section>

      <section className="relative isolate flex min-h-[420px] items-center bg-forest px-3 py-12 text-white [clip-path:inset(0)] sm:min-h-[520px] sm:px-8 sm:py-20 lg:min-h-[600px] lg:px-0 lg:py-28">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
          <img
            src="/images/strength-ganga-bg.jpg"
            alt=""
            className="h-full w-full object-cover object-[68%_center] sm:object-center"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(95deg,rgba(19,35,28,0.88)_0%,rgba(19,35,28,0.62)_48%,rgba(19,35,28,0.14)_100%)]"
        />
        <div className="relative z-20 mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <Reveal>
            <div className="max-w-2xl">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-sand">A softer way forward</p>
              <h2 className="font-display text-4xl font-semibold leading-[1.1] tracking-[-0.045em] sm:text-5xl lg:text-[56px]">Helping you build strength, balance &amp; inner calm.</h2>
              <p className="mt-6 max-w-xl text-[15px] leading-7 text-white/80">Every journey begins with a single breath. VEDANTYOGKULAM combines traditional yogic practices with a modern, supportive teaching style to help you improve flexibility, reduce stress, build strength, and cultivate lasting wellness.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs text-white/85 backdrop-blur-sm">Mindful movement</span>
                <span className="rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs text-white/85 backdrop-blur-sm">Breath-led practice</span>
                <span className="rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs text-white/85 backdrop-blur-sm">Real support</span>
              </div>
              <div className="mt-8">
                <ActionLink modal light>Book your free session</ActionLink>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <HomePromoBannerSection />

      <JournalPreviewSection />

      <section id="faqs" className="relative overflow-hidden bg-sage-pale px-3 py-10 sm:px-8 sm:py-18 lg:px-0 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(128,155,134,0.12),transparent_42%),radial-gradient(circle_at_88%_82%,rgba(226,200,159,0.18),transparent_40%)]"
        />
        <div className="relative mx-auto grid w-full max-w-[1920px] gap-8 lg:w-[92%] lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:gap-x-16 lg:gap-y-8 2xl:w-[88%]">
          <Reveal className="lg:col-start-1 lg:row-start-1">
            <SectionHeading
              align="left"
              eyebrow="Need to know"
              title="Got questions?"
              description="A few simple answers to help you feel comfortable taking your first step."
            />
            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
              {[
                { icon: Video, label: 'Live & interactive', detail: 'Real-time posture guidance' },
                { icon: ShieldCheck, label: 'All levels welcome', detail: 'Zero prior experience needed' },
                { icon: Clock3, label: '45–60 min sessions', detail: 'Movement, breath & calm finish' },
              ].map(({ icon: ItemIcon, label, detail }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-xl border border-sage/15 bg-white/80 px-3 py-2.5 shadow-[0_6px_18px_rgba(56,75,61,0.04)] backdrop-blur-sm sm:rounded-2xl sm:px-3.5 sm:py-3"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage/12 text-sage">
                    <ItemIcon size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink">{label}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-ink/58">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <div className="space-y-3 lg:col-start-2 lg:row-span-2">
            {faqs.map(({ tag, icon: FaqIcon, question, answer }, index) => {
              const isOpen = openFaq === index;
              return (
                <Reveal key={question} delay={index * 45}>
                  <div
                    className={`group rounded-xl border transition-all duration-300 sm:rounded-2xl ${isOpen
                      ? 'border-sage/35 bg-white shadow-[0_18px_45px_rgba(35,59,48,0.09)] ring-1 ring-sage/15'
                      : 'border-sage/15 bg-white/85 shadow-[0_6px_20px_rgba(56,75,61,0.03)] hover:border-sage/30 hover:bg-white hover:shadow-[0_12px_30px_rgba(56,75,61,0.06)]'
                      }`}
                  >
                    <button
                      type="button"
                      id={`faq-trigger-${index}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${index}`}
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      className="flex min-h-[68px] w-full items-center gap-3.5 px-4 py-4 text-left sm:gap-4 sm:px-6 sm:py-5"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-colors duration-300 sm:h-11 sm:w-11 ${isOpen
                          ? 'bg-forest text-sand'
                          : 'bg-sage/10 text-sage group-hover:bg-sage/18'
                          }`}
                      >
                        <FaqIcon size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-sage">
                          0{index + 1} · {tag}
                        </span>
                        <span className="mt-0.5 block text-[15px] font-bold leading-snug text-ink sm:text-base">
                          {question}
                        </span>
                      </span>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${isOpen
                          ? 'rotate-180 border-forest/15 bg-forest text-white'
                          : 'border-sage/20 bg-sage-pale/70 text-sage group-hover:border-sage/40'
                          }`}
                      >
                        <ChevronDown size={16} />
                      </span>
                    </button>
                    <div
                      id={`faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${index}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-sage/12 px-4 pb-5 pt-3.5 sm:px-6 sm:pb-6 sm:pl-[84px]">
                          <p className="text-sm leading-6 text-ink/68 sm:text-[15px] sm:leading-7">
                            {answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={100} className="lg:col-start-1 lg:row-start-2">
            <div className="rounded-xl border border-forest/10 bg-forest p-5 text-white shadow-[0_18px_45px_rgba(35,59,48,0.16)] sm:rounded-2xl sm:p-6">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sand text-forest">
                  <MessageCircle size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sand">
                    Still unsure?
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold leading-snug">
                    Ask us anything before you start.
                  </p>
                  <p className="mt-2 text-xs leading-5 text-white/70">
                    Have an injury, tight schedule, or specific goal? We&apos;ll recommend the right starting point.
                  </p>
                  <div className="mt-5">
                    <ActionLink href="/contact" light size="sm">
                      Ask a question
                    </ActionLink>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
