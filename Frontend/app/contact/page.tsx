import type { Metadata } from 'next';
import {
  CalendarCheck,
  Clock3,
  ExternalLink,
  Flower2,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  PlaneLanding,
  ShieldCheck,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { ContactEnquiryForm } from '../../components/contact-enquiry-form';
import { Reveal } from '../../components/reveal';
import { SiteFooter } from '../../components/site-footer';
import { SiteHeader } from '../../components/site-header';

export const metadata: Metadata = {
  title: 'Contact Us | VEDANTYOGKULAM',
  description:
    'Share your goals, experience level, and preferred time to get matched with the right VEDANTYOGKULAM class, private session, teacher training, or retreat.',
  openGraph: {
    title: 'Contact Us | VEDANTYOGKULAM',
    description:
      'Share your goals, experience level, and preferred time to get matched with the right VEDANTYOGKULAM class, private session, teacher training, or retreat.',
    type: 'website',
    images: [
      {
        url: '/images/strength-ganga-bg.jpg',
        alt: 'Acharya Tejendra — VEDANTYOGKULAM Rishikesh',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/strength-ganga-bg.jpg'],
  },
};

const contactChannels = [
  {
    icon: Mail,
    label: 'Email',
    value: 'sonukumar6267@gmail.com',
    note: 'Replies within 24 hours',
    href: 'mailto:sonukumar6267@gmail.com',
  },
  {
    icon: MessageCircle,
    label: 'WhatsApp',
    value: 'Direct guidance & scheduling',
    note: 'Quick answers before your first class',
    href: '#enquiry-form',
  },
  {
    icon: MapPin,
    label: 'Studio & Origin',
    value: 'Chandreswar Nagar, Rishikesh 249201',
    note: 'Rishikesh, Uttarakhand · View on map',
    href: '#location-map',
  },
  {
    icon: Clock3,
    label: 'Teaching Hours',
    value: 'Mon – Sat · 6:00 AM – 8:00 PM IST',
    note: 'Flexible slots across global timezones',
  },
] as const;

const nextSteps = [
  ['01', 'Share your intentions', 'Tell us where you are starting from, your schedule, and how you prefer to practice.'],
  ['02', 'Personal recommendation', 'Acharya Tejendra or our team replies personally with the class, 1-on-1 track, or training that fits best.'],
  ['03', 'Begin with clarity', 'Step onto the mat supported — no pressure, no rigid commitments.'],
] as const;

/** Decorative floating yoga and botanical icons framing both mobile and desktop viewports subtly. */
function ContactBackdropIcons() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-sage/12 blur-3xl sm:h-80 sm:w-80" />
      <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-sand/25 blur-3xl sm:h-96 sm:w-96" />

      <svg
        viewBox="0 0 240 240"
        className="animate-float-slow absolute -right-14 -top-6 h-44 w-44 text-sage/18 sm:right-2 sm:top-6 sm:h-64 sm:w-64 lg:right-8 lg:h-72 lg:w-72"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        <circle cx="120" cy="120" r="106" strokeDasharray="4 6" />
        <circle cx="120" cy="120" r="76" />
        <path d="M120 38c18 28 18 56 0 82-18-26-18-54 0-82Z" />
        <path d="M120 120c28-18 56-18 82 0-26 18-54 18-82 0Z" />
        <path d="M120 120c18 28 18 56 0 82-18-26-18-54 0-82Z" />
        <path d="M38 120c26-18 54-18 82 0-28 18-56 18-82 0Z" />
        <circle cx="120" cy="120" r="14" />
      </svg>

      <svg
        viewBox="0 0 200 200"
        className="animate-float-reverse absolute -left-14 bottom-10 h-44 w-44 text-sage/15 sm:bottom-16 sm:h-56 sm:w-56 lg:h-64 lg:w-64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <circle cx="100" cy="100" r="84" strokeDasharray="3 6" />
        <circle cx="100" cy="100" r="54" />
        <path d="M100 30c14 24 14 48 0 70-14-22-14-46 0-70Zm0 70c24-14 48-14 70 0-22 14-46 14-70 0Z" />
      </svg>

      <span className="animate-float-slow absolute right-4 top-6 flex h-9 w-9 items-center justify-center rounded-xl border border-sage/20 bg-white/70 text-sage/75 shadow-xs backdrop-blur-xs sm:left-[6%] sm:right-auto sm:top-14 sm:h-12 sm:w-12 sm:rounded-2xl">
        <Leaf size={16} strokeWidth={1.6} />
      </span>
      <span className="animate-float-reverse absolute bottom-6 left-4 flex h-9 w-9 items-center justify-center rounded-full border border-sage/20 bg-white/65 text-sage/70 shadow-xs backdrop-blur-xs sm:bottom-auto sm:left-[42%] sm:top-10 sm:h-11 sm:w-11">
        <Flower2 size={16} strokeWidth={1.6} />
      </span>
      <span className="animate-float-slow absolute bottom-8 right-5 flex h-9 w-9 items-center justify-center rounded-xl border border-sage/20 bg-white/70 text-coral/70 shadow-xs backdrop-blur-xs lg:bottom-20 lg:left-[38%] lg:right-auto lg:h-11 lg:w-11 lg:rounded-2xl">
        <Sun size={16} strokeWidth={1.6} />
      </span>
      <span className="animate-float-reverse absolute right-[4%] top-[46%] hidden h-12 w-12 items-center justify-center rounded-full border border-sage/20 bg-white/65 text-sage/70 shadow-xs backdrop-blur-xs 2xl:flex">
        <Wind size={20} strokeWidth={1.6} />
      </span>
      <span className="animate-float-slow absolute bottom-12 right-[10%] hidden h-10 w-10 items-center justify-center rounded-2xl border border-sage/20 bg-white/65 text-forest/55 shadow-xs backdrop-blur-xs lg:flex">
        <HeartHandshake size={18} strokeWidth={1.6} />
      </span>
    </div>
  );
}

export default function ContactPage() {
  return (
    <main className="overflow-x-clip bg-cream text-ink">
      <SiteHeader solid />

      <section className="relative overflow-hidden bg-cream px-2.5 pb-7 pt-18 sm:px-8 sm:pb-14 sm:pt-20 lg:px-0 lg:pb-20 lg:pt-22">
        <ContactBackdropIcons />

        <div className="relative z-10 mx-auto w-full min-w-0 max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          {/* Top Full-Width Header + Quick Contact Action Strip */}
          <Reveal className="mb-5 sm:mb-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center lg:gap-8">
              <div className="max-w-xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-sage/20 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-sage shadow-xs sm:px-3.5 sm:py-1.5 sm:text-[11px] sm:tracking-[0.2em]">
                  <Sparkles size={13} />
                  We are here for you
                </p>
                <h2 className="mt-2.5 font-display text-[26px] font-extrabold leading-[1.12] tracking-[-0.035em] text-ink sm:mt-3.5 sm:text-4xl lg:text-[44px]">
                  Let&apos;s find a practice that <span className="text-sage">fits your life.</span>
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink/65 sm:mt-3 sm:text-base">
                  No pressure, no complicated decisions. Reach out directly or send a quick enquiry below.
                </p>
              </div>

              {/* 4 Tactile Quick Contact Cards (Mobile 2x2, Desktop 4-col strip) */}
              <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-auto lg:min-w-[540px]">
                <a
                  href="#enquiry-form"
                  className="group flex items-center gap-2.5 rounded-2xl border border-forest/20 bg-forest px-3.5 py-3 text-white shadow-[0_10px_24px_rgba(35,59,48,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#193326] active:scale-[0.98]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-sand transition-transform duration-300 group-hover:scale-110">
                    <CalendarCheck size={16} strokeWidth={2} />
                  </span>
                  <div className="min-w-0 text-left">
                    <span className="block truncate text-xs font-bold">Enquire</span>
                    <span className="block truncate text-[10px] text-white/70">Quick form</span>
                  </div>
                </a>

                <a
                  href="https://wa.me/918445411639"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-white px-3.5 py-3 text-ink shadow-[0_8px_22px_rgba(16,185,129,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/70 active:scale-[0.98]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#199e4b] transition-transform duration-300 group-hover:scale-110">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                      <path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.86L2 22l5.29-1.39A9.92 9.92 0 1 0 12.04 2Zm5.78 14.08c-.24.68-1.42 1.3-1.95 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.31-5.07-4.51-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.06.91 2.21.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.76-.89.96-1.19.2-.3.41-.25.68-.15.28.1 1.75.83 2.05.98.3.15.5.22.57.35.08.13.08.73-.16 1.41Z" />
                    </svg>
                  </span>
                  <div className="min-w-0 text-left">
                    <span className="block truncate text-xs font-bold text-emerald-900">WhatsApp</span>
                    <span className="block truncate text-[10px] text-emerald-700/75">Instant chat</span>
                  </div>
                </a>

                <a
                  href="mailto:sonukumar6267@gmail.com"
                  className="group flex items-center gap-2.5 rounded-2xl border border-sage/20 bg-white px-3.5 py-3 text-ink shadow-[0_8px_22px_rgba(35,59,48,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-forest/35 hover:shadow-md active:scale-[0.98]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest transition-transform duration-300 group-hover:scale-110">
                    <Mail size={16} strokeWidth={2} />
                  </span>
                  <div className="min-w-0 text-left">
                    <span className="block truncate text-xs font-bold">Email</span>
                    <span className="block truncate text-[10px] text-ink/55">24h reply</span>
                  </div>
                </a>

                <a
                  href="tel:+918445411639"
                  className="group flex items-center gap-2.5 rounded-2xl border border-sage/20 bg-white px-3.5 py-3 text-ink shadow-[0_8px_22px_rgba(35,59,48,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:border-coral/40 hover:shadow-md active:scale-[0.98]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-coral/12 text-coral transition-transform duration-300 group-hover:scale-110">
                    <Phone size={16} strokeWidth={2} />
                  </span>
                  <div className="min-w-0 text-left">
                    <span className="block truncate text-xs font-bold">Call</span>
                    <span className="block truncate text-[10px] text-ink/55">+91 84454 11639</span>
                  </div>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Balanced 2-Column Main Grid */}
          <div className="grid w-full min-w-0 items-stretch gap-5 sm:gap-7 lg:grid-cols-12 lg:gap-8 xl:gap-10">
            <Reveal delay={80} className="order-2 flex min-w-0 flex-col gap-5 lg:order-1 lg:col-span-5">
              <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:gap-3">
                {contactChannels.map(({ icon: Icon, label, value, note, ...rest }) => {
                  const href = 'href' in rest ? rest.href : undefined;
                  const inner = (
                    <>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage/12 text-sage transition-colors duration-300 group-hover:bg-forest group-hover:text-sand sm:h-11 sm:w-11 sm:rounded-2xl">
                        <Icon size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sage">
                          {label}
                        </p>
                        <p className="mt-0.5 text-[13px] font-bold leading-snug text-ink sm:truncate sm:text-sm">
                          {value}
                        </p>
                        <p className="mt-0.5 text-xs text-ink/55">{note}</p>
                      </div>
                    </>
                  );

                  const cardClass =
                    'group flex items-center gap-3 rounded-xl border border-sage/15 bg-white/92 p-3 shadow-[0_8px_22px_rgba(35,59,48,0.04)] backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-sage/35 hover:shadow-[0_14px_30px_rgba(35,59,48,0.08)] sm:gap-4 sm:rounded-2xl sm:p-4';

                  return href ? (
                    <a key={label} href={href} className={cardClass}>
                      {inner}
                    </a>
                  ) : (
                    <div key={label} className={cardClass}>
                      {inner}
                    </div>
                  );
                })}
              </div>

              <div className="relative flex-1 overflow-hidden rounded-xl border border-forest/10 bg-forest p-4 text-white shadow-[0_20px_48px_rgba(35,59,48,0.16)] sm:rounded-2xl sm:p-6">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -top-6 text-white/10"
              >
                <Flower2 size={120} strokeWidth={1} />
              </span>

              <div className="relative z-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sand">
                  How we begin
                </p>
                <h3 className="mt-2 font-display text-lg font-bold tracking-[-0.02em] sm:text-xl">
                  What happens after you reach out
                </h3>

                <ol className="mt-4 space-y-3.5 sm:mt-5 sm:space-y-4">
                  {nextSteps.map(([step, heading, desc]) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/12 text-[11px] font-extrabold text-sand">
                        {step}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-white">{heading}</p>
                        <p className="mt-0.5 text-xs leading-5 text-white/70">{desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 flex items-center gap-2.5 border-t border-white/12 pt-4 text-xs text-white/75 sm:mt-6">
                  <ShieldCheck size={15} className="shrink-0 text-sand" />
                  <span>Zero obligation · Guidance tailored to every age &amp; level</span>
                </div>
              </div>
            </div>
          </Reveal>

            {/* Right Column: Quick Enquiry Form */}
            <Reveal delay={140} className="order-1 relative flex min-w-0 flex-col lg:order-2 lg:col-span-7">
              <div
                id="enquiry-form"
                className="relative flex h-full w-full min-w-0 scroll-mt-24 flex-col justify-between rounded-2xl border border-sage/20 bg-white p-4 shadow-[0_18px_50px_rgba(35,59,48,0.08)] sm:p-7 lg:p-9"
              >
                <ContactEnquiryForm />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section
        id="location-map"
        className="scroll-mt-20 border-t border-sage/12 bg-sage-pale/75 px-3 py-10 sm:px-8 sm:py-16 lg:px-0 lg:py-20"
      >
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-sage">
              <MapPin size={13} />
              Find us
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl lg:text-[42px]">
              VedantYogkulam Ashram
            </h2>
            <p className="mt-2.5 text-sm leading-6 text-ink/65 sm:text-base">
              Chandreswar Nagar, Rishikesh 249201 — peaceful Himalayan sanctuary steps from the sacred Ganga.
            </p>
          </Reveal>

          <Reveal delay={100} className="mt-6 sm:mt-9">
            <div className="rounded-xl border border-sage/20 bg-white p-2.5 shadow-[0_18px_48px_rgba(35,59,48,0.08)] sm:rounded-2xl sm:p-4">
              <div className="relative overflow-hidden rounded-lg bg-sage-pale sm:rounded-xl">
                <a
                  href="https://maps.app.goo.gl/hSck9zSntPuzpUS69"
                  target="_blank"
                  rel="noreferrer"
                  className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-xs font-bold text-forest shadow-md ring-1 ring-ink/8 backdrop-blur-xs transition hover:bg-forest hover:text-white sm:left-4 sm:top-4 sm:text-[13px]"
                >
                  <span>Open in Maps</span>
                  <ExternalLink size={13} />
                </a>

                <iframe
                  src="https://maps.google.com/maps?q=Chandreshwar+Nagar,+Rishikesh,+Uttarakhand+249201&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  title="VedantYogkulam Location Map in Rishikesh"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-[300px] w-full border-0 sm:h-[380px] lg:h-[430px]"
                />
              </div>

              <div className="grid gap-3 pt-3 sm:grid-cols-3 sm:gap-4 sm:px-1 sm:pb-1 sm:pt-4">
                <div className="flex items-start gap-2.5 rounded-lg bg-cream/65 p-3">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-sage" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                      Location
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-ink">
                      Chandreswar Nagar, Rishikesh 249201
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-lg bg-cream/65 p-3">
                  <PlaneLanding size={16} className="mt-0.5 shrink-0 text-sage" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                      Nearest Airport
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-ink">
                      Dehradun (DED) · ~45 min valley drive
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg bg-cream/65 p-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                      Directions
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-ink">
                      Airport transfer support available
                    </p>
                  </div>
                  <a
                    href="https://maps.app.goo.gl/hSck9zSntPuzpUS69"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-forest px-3 py-2 text-[11px] font-bold text-white transition hover:bg-sage"
                  >
                    <span>Directions</span>
                    <ExternalLink size={12} />
                  </a>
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
