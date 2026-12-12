'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock3,
  HeartHandshake,
  Play,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Reveal } from './reveal';

const YOUTUBE_VIDEO_ID = 'LqXZ628YNj4';
const YOUTUBE_EMBED_SRC = `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${YOUTUBE_VIDEO_ID}&enablejsapi=1`;
const YOUTUBE_POSTER_SRC = `https://i.ytimg.com/vi/${YOUTUBE_VIDEO_ID}/hqdefault.jpg`;

/** Auto-playing YouTube practice preview on the left paired with rich live-session context on the right. */
export function ExperienceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(
    () => typeof window !== 'undefined' && !('IntersectionObserver' in window)
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldLoadVideo || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: '260px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadVideo]);

  const toggleMute = () => {
    const frameWindow = iframeRef.current?.contentWindow;
    if (!frameWindow) return;

    const nextMuted = !isMuted;
    frameWindow.postMessage(
      JSON.stringify({
        event: 'command',
        func: nextMuted ? 'mute' : 'unMute',
        args: [],
      }),
      '*'
    );
    setIsMuted(nextMuted);
  };

  return (
    <section
      id="experience"
      className="scroll-mt-24 border-y border-sage/15 bg-cream px-3 py-8 sm:scroll-mt-28 sm:px-6 sm:py-10 lg:px-0 lg:py-12"
    >
      <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        {/* Mobile/Tablet Centered Intro (< lg) */}
        <Reveal className="mx-auto max-w-2xl text-center lg:hidden">
          <p className="mb-2.5 inline-flex items-center gap-2 rounded-md border border-sage/25 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-forest">
            <Sparkles size={12} className="text-coral" />
            The Experience
          </p>
          <h2 className="font-display text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-ink sm:text-3xl">
            Feel the transformation. <span className="text-forest">Live the experience.</span>
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ink/65 sm:text-sm">
            A calm, supportive space to build strength, ease tension, and reconnect with your breath.
          </p>
        </Reveal>

        {/* Desktop Split: Left Video (7 cols) + Right Editorial Context (5 cols) */}
        <div className="mt-5 grid grid-cols-1 gap-7 sm:mt-7 lg:mt-0 lg:grid-cols-12 lg:items-stretch lg:gap-10 xl:gap-12">
          {/* Left Column: Framed Guided Video Showcase */}
          <Reveal className="lg:col-span-7">
            <div
              ref={containerRef}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-sage/25 bg-white shadow-[0_22px_60px_rgba(24,43,34,0.12)]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-forest lg:flex-1">
                {shouldLoadVideo ? (
                  <iframe
                    ref={iframeRef}
                    src={YOUTUBE_EMBED_SRC}
                    title="Guided yoga practice preview"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setShouldLoadVideo(true)}
                    aria-label="Load guided yoga practice video"
                    className="group absolute inset-0 h-full w-full overflow-hidden text-left"
                  >
                    <img
                      src={YOUTUBE_POSTER_SRC}
                      alt="Guided yoga practice preview"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-forest shadow-xl transition group-hover:scale-110">
                        <Play size={24} fill="currentColor" className="ml-0.5" />
                      </span>
                    </span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sage/15 bg-white px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-coral" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink sm:text-sm">
                      Guided Morning Yoga Flow
                    </p>
                    <p className="text-[11px] text-ink/55">
                      Breath-led movement &amp; mindful alignment preview
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sage/25 bg-sage-pale px-3 py-1.5 text-xs font-bold text-forest transition hover:border-forest hover:bg-forest hover:text-white"
                  >
                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{isMuted ? 'Unmute sound' : 'Mute sound'}</span>
                  </button>
                  <Link
                    href="/online-courses"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#c9785d] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_18px_rgba(201,120,93,0.32)] transition hover:bg-[#b86348] lg:hidden"
                  >
                    <span>Enroll Now</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Column (Desktop): Full-Height High-Conversion SEO Online Course Panel */}
          <Reveal delay={80} className="hidden lg:col-span-5 lg:flex">
            <div className="flex h-full w-full flex-col justify-between pl-1 xl:pl-3">
              <div>
                <div className="inline-flex items-center gap-2 rounded-md border border-sage/30 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-forest shadow-2xs">
                  <Sparkles size={12} className="text-coral" />
                  <span>Online Yoga Courses · Live From Rishikesh</span>
                </div>

                <h2 className="mt-3.5 font-display text-3xl font-bold leading-[1.08] tracking-[-0.035em] text-ink xl:text-[38px]">
                  Master Authentic Yoga Online —{' '}
                  <span className="text-forest">Guided Live at Home.</span>
                </h2>

                <blockquote className="mt-3.5 border-l-2 border-coral pl-4 text-sm italic leading-6 text-ink/82 xl:text-[15px]">
                  &ldquo;Stop guessing from passive pre-recorded videos. Experience real-time
                  posture alignment, breath control, and daily teacher accountability.&rdquo;
                </blockquote>

                <p className="mt-3 text-sm leading-6 text-ink/68">
                  Join structured live online Hatha yoga, pranayama, and prop workshops from
                  Rishikesh. Pick a Monthly pack, 3-Month transformation, or 3/5/7-day workshop
                  with full HD replays included.
                </p>

                {/* 3 High-Trust Course Conversion Cards */}
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-sage/20 bg-white p-3 shadow-[0_4px_14px_rgba(24,43,34,0.04)]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                      <Sparkles size={11} className="text-coral" />
                      <span>Starting At</span>
                    </div>
                    <p className="mt-1 font-display text-[14px] font-extrabold text-forest">
                      ₹799 Only
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700">Up to 47% OFF</p>
                  </div>

                  <div className="rounded-lg border border-sage/20 bg-white p-3 shadow-[0_4px_14px_rgba(24,43,34,0.04)]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                      <Clock3 size={11} className="text-forest" />
                      <span>Packs</span>
                    </div>
                    <p className="mt-1 font-display text-[13.5px] font-bold text-ink">
                      1M · 3M · 3–7D
                    </p>
                    <p className="text-[11px] text-ink/55">Monthly &amp; workshops</p>
                  </div>

                  <div className="rounded-lg border border-sage/20 bg-white p-3 shadow-[0_4px_14px_rgba(24,43,34,0.04)]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                      <Users size={11} className="text-coral" />
                      <span>Access</span>
                    </div>
                    <p className="mt-1 font-display text-[13.5px] font-bold text-ink">
                      Live + Replay
                    </p>
                    <p className="text-[11px] text-ink/55">Small interactive batch</p>
                  </div>
                </div>

                {/* High-Conversion Value Breakdown */}
                <div className="mt-4 rounded-lg border border-sage/20 bg-white/90 p-3.5 shadow-[0_4px_14px_rgba(24,43,34,0.04)]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-forest">
                    Why Join Our Live Online Programs
                  </p>
                  <ul className="mt-2 divide-y divide-sage/15 text-xs text-ink/75">
                    <li className="flex items-center justify-between py-1.5 first:pt-0">
                      <span className="font-medium text-ink">
                        Real-time Camera Posture &amp; Breath Corrections
                      </span>
                      <span className="font-mono text-[10.5px] font-bold text-emerald-700">
                        INCLUDED
                      </span>
                    </li>
                    <li className="flex items-center justify-between py-1.5">
                      <span className="font-medium text-ink">
                        Flexible Morning &amp; Evening Live Batches
                      </span>
                      <span className="font-mono text-[10.5px] font-semibold text-sage">
                        MON – SAT
                      </span>
                    </li>
                    <li className="flex items-center justify-between py-1.5 last:pb-0">
                      <span className="font-medium text-ink">
                        Direct WhatsApp Teacher Guidance &amp; Replays
                      </span>
                      <span className="font-mono text-[10.5px] font-semibold text-sage">
                        30 DAYS
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Prominent Animated Purchase CTA Row */}
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-sage/20 pt-4">
                <Link
                  href="/online-courses"
                  className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#c9785d] via-[#be6a4f] to-[#b55e43] px-7 py-3.5 text-sm font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_14px_30px_rgba(201,120,93,0.34)] transition duration-300 hover:-translate-y-0.5 hover:from-[#be6a4f] hover:to-[#a45238] hover:shadow-[0_18px_38px_rgba(201,120,93,0.44)] active:translate-y-0"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[320%]"
                  />
                  <span className="relative">Explore &amp; Enroll Online</span>
                  <ArrowRight
                    size={16}
                    className="relative transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/classes"
                  className="inline-flex items-center gap-2 rounded-xl border border-forest/25 bg-white px-5 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-forest transition duration-300 hover:-translate-y-0.5 hover:border-forest hover:bg-sage-pale"
                >
                  <HeartHandshake size={14} className="text-coral" />
                  <span>Book Free Trial</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
