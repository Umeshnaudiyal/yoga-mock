'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck, Star } from 'lucide-react';
import { apiRequest } from '../lib/backend-api';
import { Reveal } from './reveal';

const asset = 'https://www.riteshyogaa.com';
const cdn = 'https://cdn.riteshyogaa.com';

export interface StudentReview {
  id: string;
  authorName: string;
  authorAvatar?: string;
  rating: number;
  quote: string;
  body: string;
  programLabel?: string;
  displayDate: string;
  isVerified?: boolean;
}

const FALLBACK_REVIEWS: StudentReview[] = [
  {
    id: 'seed-1',
    authorName: 'Brandi Jones',
    displayDate: 'April 1, 2023',
    authorAvatar: `${cdn}/testimonials/dev.webp`,
    rating: 5,
    quote: 'Acharya Tejendra is an exceptional yoga teacher whose calm guidance makes every class enjoyable.',
    body: 'It was my first time doing yoga and he eased me into each pose with clear and vibrant directions. He is a wonderful instructor.',
    programLabel: 'Verified student',
  },
  {
    id: 'seed-2',
    authorName: 'Ratiba',
    displayDate: 'March 22, 2023',
    authorAvatar: `${cdn}/testimonials/anjali.webp`,
    rating: 5,
    quote: 'Great session today, Acharya Tejendra. Even the simplest movements can be a challenge.',
    body: 'Acharya Tejendra has a unique way of making every yoga session feel personal, encouraging, and deeply rewarding.',
    programLabel: 'Verified student',
  },
  {
    id: 'seed-3',
    authorName: 'Emma JK',
    displayDate: 'May 14, 2023',
    authorAvatar: `${cdn}/testimonials/1.webp`,
    rating: 5,
    quote: 'Acharya Tejendra creates an environment where you feel supported, motivated, and excited to return.',
    body: 'Every session feels welcoming and clear, with the right amount of challenge for where I am that day.',
    programLabel: 'Verified student',
  },
  {
    id: 'seed-4',
    authorName: 'Michael Chang',
    displayDate: 'June 10, 2023',
    authorAvatar: `${cdn}/testimonials/2.webp`,
    rating: 5,
    quote: 'A truly life-changing experience for my chronic back pain and posture.',
    body: 'After just 3 weeks of guided practice, my lower back pain diminished significantly. His attentive posture adjustments made all the difference.',
    programLabel: 'Verified student',
  },
  {
    id: 'seed-5',
    authorName: 'Sophie Laurent',
    displayDate: 'July 2, 2023',
    authorAvatar: `${cdn}/testimonials/5.webp`,
    rating: 5,
    quote: 'The online sessions feel just like having an instructor right next to you.',
    body: 'The personal feedback on Zoom is incredible. I never felt lost or pressured—just supported and calm throughout the whole session.',
    programLabel: 'Verified student',
  },
];

function getTrackMetrics(track: HTMLDivElement, fallbackCount: number) {
  const firstCard = track.children[0] as HTMLElement | undefined;
  const secondCard = track.children[1] as HTMLElement | undefined;
  const step = secondCard && firstCard ? secondCard.offsetLeft - firstCard.offsetLeft : track.clientWidth;
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
  const stops = step > 0 ? Math.max(1, Math.round(maxScroll / step) + 1) : fallbackCount;
  return { step, maxScroll, stops };
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

/** Dynamic Testimonials section displaying live reviews & rating pill in its original homepage position. */
export function StoriesSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [reviews, setReviews] = useState<StudentReview[]>(FALLBACK_REVIEWS);
  const [averageRating, setAverageRating] = useState<number>(4.9);
  const [totalCount, setTotalCount] = useState<number>(100);
  const [activeIndex, setActiveIndex] = useState(0);
  const [stopCount, setStopCount] = useState(FALLBACK_REVIEWS.length);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{
      reviews: StudentReview[];
      averageRating: number;
      totalCount: number;
    }>('/reviews')
      .then((res) => {
        if (cancelled || !res.data?.reviews?.length) return;
        setReviews(res.data.reviews);
        setAverageRating(res.data.averageRating || 4.9);
        setTotalCount(res.data.totalCount || 100);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToStop = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const { step, maxScroll } = getTrackMetrics(track, reviews.length);
    const targetLeft = Math.min(index * step, maxScroll);
    track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    setActiveIndex(index);
  };

  const stepSlide = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const { step, maxScroll, stops } = getTrackMetrics(track, reviews.length);

    if (direction === 1) {
      const next = track.scrollLeft >= maxScroll - 8 ? 0 : Math.min(track.scrollLeft + step, maxScroll);
      track.scrollTo({ left: next, behavior: 'smooth' });
      return;
    }

    const prev = track.scrollLeft <= 8 ? maxScroll : Math.max(track.scrollLeft - step, 0);
    track.scrollTo({ left: prev, behavior: 'smooth' });
    setStopCount(stops);
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateStops = () => setStopCount(getTrackMetrics(track, reviews.length).stops);
    updateStops();

    const observer = new ResizeObserver(updateStops);
    observer.observe(track);
    return () => observer.disconnect();
  }, [reviews.length]);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const { step, maxScroll } = getTrackMetrics(track, reviews.length);
      const next = track.scrollLeft >= maxScroll - 8 ? 0 : Math.min(track.scrollLeft + step, maxScroll);
      track.scrollTo({ left: next, behavior: 'smooth' });
    }, 4200);

    return () => window.clearInterval(timer);
  }, [paused, reviews.length]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const { step, maxScroll, stops } = getTrackMetrics(track, reviews.length);
    if (maxScroll <= 0) return;

    const index = Math.min(stops - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    setActiveIndex(index);
  };

  return (
    <section
      id="stories"
      className="relative overflow-hidden bg-cream px-3 py-9 sm:px-8 sm:py-14 lg:px-0 lg:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-10 hidden aspect-square w-44 select-none opacity-65 sm:block md:right-4 md:top-3 md:w-44 lg:right-8 lg:top-4 lg:w-52 2xl:right-14 2xl:w-60"
      >
        <img
          src={`${asset}/marketing/icons/flower.webp`}
          alt=""
          className="h-full w-full object-contain"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        <Reveal className="flex flex-col items-center text-center">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl lg:text-[46px]">
            Real Stories. Deep Transformation.
          </h2>

          <div className="mt-5 inline-flex flex-col items-center gap-2 rounded-2xl border border-sage/20 bg-white px-4 py-2.5 shadow-[0_10px_28px_rgba(56,75,61,0.06)] sm:flex-row sm:gap-3.5 sm:rounded-full sm:px-5">
            <div className="flex items-center gap-3">
              <img
                src={`${asset}/marketing/icons/google.svg`}
                alt="Google"
                className="h-6 w-6 shrink-0 object-contain sm:h-7 sm:w-7"
              />
              <span className="font-display text-lg font-extrabold leading-none text-ink sm:text-2xl">
                {averageRating.toFixed(1)}/5
              </span>
              <span className="h-6 w-px bg-sage/25 sm:h-8" />
              <div className="flex items-center gap-0.5" role="img" aria-label="Average student rating">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={15}
                    className="fill-[#FFA500] text-[#FFA500]"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-1.5 leading-tight sm:flex-col sm:items-start sm:gap-0 sm:text-left">
              <p className="text-xs font-bold text-forest sm:text-[13px]">Google Rating</p>
              <span className="text-xs text-ink/40 sm:hidden">•</span>
              <p className="text-[11px] text-ink/55 sm:text-xs">Based on {totalCount}+ reviews</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120} className="relative mt-8">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="relative"
          >
            <div
              ref={trackRef}
              onScroll={handleScroll}
              role="region"
              aria-roledescription="carousel"
              aria-label="Student reviews"
              className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {reviews.map((testimonial) => (
                <div
                  key={testimonial.id}
                  role="group"
                  aria-roledescription="slide"
                  className="w-full shrink-0 snap-start md:w-[calc(50%-10px)] lg:w-[calc(33.333%-13.34px)]"
                >
                  <article className="flex h-full flex-col rounded-xl border border-sage/15 bg-white p-5 shadow-[0_12px_35px_rgba(56,75,61,0.05)] sm:rounded-2xl sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {testimonial.authorAvatar ? (
                          <img
                            src={testimonial.authorAvatar}
                            alt={testimonial.authorName}
                            className="h-11 w-11 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-bold text-sand">
                            {getInitials(testimonial.authorName)}
                          </span>
                        )}
                        <div>
                          <p className="text-sm font-bold text-ink">{testimonial.authorName}</p>
                          <p className="mt-1 text-[11px] text-ink/45">
                            {testimonial.displayDate}
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-[11px] tracking-[0.15em] text-coral"
                        aria-label={`${testimonial.rating} out of 5 stars`}
                      >
                        {'★'.repeat(Math.max(1, Math.min(5, testimonial.rating)))}
                      </span>
                    </div>
                    <p className="mt-7 font-display text-xl font-semibold leading-7 tracking-[-0.03em]">
                      “{testimonial.quote}”
                    </p>
                    <p className="mt-4 text-sm leading-6 text-ink/58">{testimonial.body}</p>
                    <div className="mt-auto flex items-center gap-2 pt-7 text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
                      <ShieldCheck size={14} />{' '}
                      <span>{testimonial.programLabel || 'Verified student'}</span>
                    </div>
                  </article>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label="Previous review"
                className="hidden h-8 w-8 items-center justify-center rounded-full border border-sage/20 bg-white text-forest transition hover:border-sage hover:bg-sage hover:text-white sm:inline-flex"
              >
                <ChevronLeft size={15} />
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: stopCount }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => scrollToStop(index)}
                    aria-label={`View slide ${index + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeIndex === index ? 'w-7 bg-sage' : 'w-1.5 bg-sage/30 hover:bg-sage/55'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label="Next review"
                className="hidden h-8 w-8 items-center justify-center rounded-full border border-sage/20 bg-white text-forest transition hover:border-sage hover:bg-sage hover:text-white sm:inline-flex"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
