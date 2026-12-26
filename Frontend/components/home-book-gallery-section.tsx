'use client';

import {
  type ChangeEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ImagePlus,
  Images,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  apiRequest,
  type MediaAsset,
  type MediaListResponse,
  resolveMediaUrl,
  uploadMediaFile,
} from '../lib/backend-api';
import { Reveal } from './reveal';

const FALLBACK_SLIDES: MediaAsset[] = [
  {
    id: 'fallback-1',
    name: 'Acharya Tejendra Ganga Meditation',
    alt: 'Acharya Tejendra meditating along the Ganga riverbanks in Rishikesh',
    caption: 'Morning stillness beside the sacred Ganga before live guided Pranayama.',
    description: '',
    path: '/images/',
    file: '/images/strength-ganga-bg.jpg',
    mimeType: 'image/jpeg',
    ext: '.jpg',
    sizeBytes: 0,
    sizeLabel: '180 KB',
    showInHomeGallery: true,
    galleryOrder: 1,
    gallerySubtitle: 'CHAPTER 01 · GANGA DAWN SADHANA',
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-2',
    name: 'Mayurasana Balance on Wooden Blocks',
    alt: 'Practitioner holding an elevated peacock posture on wooden blocks',
    caption: 'Mindful core integration and wrist alignment using studio blocks.',
    description: '',
    path: '/images/',
    file: '/images/practice-balance.jpg',
    mimeType: 'image/jpeg',
    ext: '.jpg',
    sizeBytes: 0,
    sizeLabel: '155 KB',
    showInHomeGallery: true,
    galleryOrder: 2,
    gallerySubtitle: 'CHAPTER 02 · POSTURE & ALIGNMENT',
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-3',
    name: 'Rishikesh Sunrise Practice Portrait',
    alt: 'Seated Dhyana practice bathed in morning sunlight along the ghats',
    caption: 'Centered posture and diaphragmatic awareness at dawn.',
    description: '',
    path: '/images/',
    file: '/images/hero-ritesh.webp',
    mimeType: 'image/webp',
    ext: '.webp',
    sizeBytes: 0,
    sizeLabel: '96 KB',
    showInHomeGallery: true,
    galleryOrder: 3,
    gallerySubtitle: 'CHAPTER 03 · LINEAGE & PRESENCE',
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-4',
    name: 'Ganga Serenity Flow',
    alt: 'Yogic contemplation beside flowing turquoise mountain river currents',
    caption: 'Aligning internal prana with the steady rhythm of nature.',
    description: '',
    path: '/images/',
    file: '/images/hero-mobile-poster.jpg',
    mimeType: 'image/jpeg',
    ext: '.jpg',
    sizeBytes: 0,
    sizeLabel: '94 KB',
    showInHomeGallery: true,
    galleryOrder: 4,
    gallerySubtitle: 'CHAPTER 04 · PRANAYAMA FLOW',
    createdAt: '',
    updatedAt: '',
  },
];

/** Organic botanical SVG leaf & lotus backdrop matching VEDANTYOGKULAM's sage, forest & cream theme. */
function BotanicalPaperBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Subtle Watercolor Paper Wash */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(128,155,134,0.16),transparent_42%),radial-gradient(circle_at_88%_16%,rgba(226,200,159,0.22),transparent_44%),radial-gradient(circle_at_82%_85%,rgba(128,155,134,0.14),transparent_40%),radial-gradient(circle_at_18%_82%,rgba(201,120,93,0.08),transparent_38%)]" />

      {/* Top-Left Botanical Fern Branch */}
      <svg
        viewBox="0 0 320 320"
        className="md:animate-float-slow absolute -left-10 -top-10 h-56 w-56 text-sage/30 sm:h-72 sm:w-72 lg:h-96 lg:w-96"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <path d="M24 12 C88 76 150 144 218 232" strokeLinecap="round" />
        <path d="M54 44 C78 24 108 26 122 46 C96 58 72 56 54 44 Z" fill="currentColor" fillOpacity="0.18" />
        <path d="M78 72 C52 84 34 108 42 128 C68 118 82 96 78 72 Z" fill="currentColor" fillOpacity="0.22" />
        <path d="M104 102 C132 84 168 88 182 110 C152 122 124 118 104 102 Z" fill="currentColor" fillOpacity="0.16" />
        <path d="M132 132 C102 146 84 176 94 198 C122 184 136 158 132 132 Z" fill="currentColor" fillOpacity="0.2" />
        <path d="M162 166 C192 150 228 158 240 182 C208 192 180 186 162 166 Z" fill="currentColor" fillOpacity="0.14" />
        <path d="M188 198 C162 214 148 244 160 264 C184 248 196 224 188 198 Z" fill="currentColor" fillOpacity="0.18" />
      </svg>

      {/* Top-Right Eucalyptus & Sage Leaves */}
      <svg
        viewBox="0 0 320 320"
        className="md:animate-float-reverse absolute -right-10 -top-8 h-56 w-56 text-forest/20 sm:h-72 sm:w-72 lg:h-96 lg:w-96"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <path d="M294 20 C226 84 174 148 116 238" strokeLinecap="round" />
        <path d="M262 52 C232 34 202 38 190 58 C218 70 244 68 262 52 Z" fill="currentColor" fillOpacity="0.15" />
        <path d="M234 82 C264 96 280 122 270 144 C244 130 228 108 234 82 Z" fill="currentColor" fillOpacity="0.2" />
        <path d="M204 116 C172 98 140 104 126 128 C158 140 186 134 204 116 Z" fill="currentColor" fillOpacity="0.16" />
        <path d="M174 152 C204 168 218 196 206 218 C180 202 168 178 174 152 Z" fill="currentColor" fillOpacity="0.18" />
      </svg>

      {/* Bottom-Left Leaf Silhouette */}
      <svg
        viewBox="0 0 280 260"
        className="md:animate-float-reverse absolute -bottom-8 -left-6 h-44 w-44 text-sage/25 sm:h-64 sm:w-64 lg:h-80 lg:w-80"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      >
        <path d="M16 248 C64 178 116 118 192 56" strokeLinecap="round" />
        <path d="M62 192 C44 156 58 118 86 106 C100 138 90 174 62 192 Z" fill="currentColor" fillOpacity="0.2" />
        <path d="M104 148 C138 162 174 150 188 122 C154 108 120 120 104 148 Z" fill="currentColor" fillOpacity="0.16" />
        <path d="M138 108 C122 76 134 42 162 32 C176 62 166 94 138 108 Z" fill="currentColor" fillOpacity="0.18" />
      </svg>

      {/* Bottom-Right Mandala & Branch */}
      <svg
        viewBox="0 0 280 260"
        className="md:animate-float-slow absolute -bottom-10 -right-8 h-48 w-48 text-coral/20 sm:h-64 sm:w-64 lg:h-80 lg:w-80"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      >
        <circle cx="196" cy="186" r="64" strokeDasharray="4 6" />
        <circle cx="196" cy="186" r="40" />
        <path d="M196 128 C210 154 210 176 196 196 C182 176 182 154 196 128 Z" fill="currentColor" fillOpacity="0.14" />
        <path d="M142 186 C168 172 190 172 210 186 C190 200 168 200 142 186 Z" fill="currentColor" fillOpacity="0.14" />
      </svg>
    </div>
  );
}

/** Interactive Open-Book 3D Photo Gallery section placed cleanly after ScrollStorySection on Home. */
export function HomeBookGallerySection() {
  const { data: session, update: updateSession } = useSession();
  const accessToken = session?.accessToken;
  const isStaff = session?.user?.role === 'admin' || session?.user?.role === 'instructor';

  const [slides, setSlides] = useState<MediaAsset[]>(FALLBACK_SLIDES);
  const [activeIdx, setActiveIdx] = useState(0);
  const [targetIdx, setTargetIdx] = useState(0);
  const [flipDir, setFlipDir] = useState<'next' | 'prev' | null>(null);
  const [dragProgress, setDragProgress] = useState(0); // -1 to +1 during pointer drag
  const [isAnimatingFlip, setIsAnimatingFlip] = useState(false);

  const [zoomPct, setZoomPct] = useState(100);
  const [lensActive, setLensActive] = useState(false);
  const [lensPos, setLensPos] = useState({ x: 74, y: 68 });
  const [draggingLens, setDraggingLens] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isHoveringBook, setIsHoveringBook] = useState(false);
  const [isDocVisible, setIsDocVisible] = useState(true);

  // Dynamic Homepage Gallery Manager Modal State (Admin / Instructor)
  const [managerOpen, setManagerOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaAsset[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [uploadingSlide, setUploadingSlide] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSubtitle, setUploadSubtitle] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [managerNotice, setManagerNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [savingOrder, setSavingOrder] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragStartRef = useRef<{ x: number; dir: 'next' | 'prev' } | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const flipRafRef = useRef<number | null>(null);
  const hasAutoFlippedRef = useRef(false);

  const loadHomeGallery = useCallback(async () => {
    try {
      const res = await apiRequest<{ items: MediaAsset[] }>('/media/home-gallery');
      const items = res.data.items || [];
      if (items.length > 0) {
        setSlides(items);
        setActiveIdx((cur) => (cur >= items.length ? 0 : cur));
      }
    } catch {
      // Keeps fallback slides if backend API is temporarily unavailable
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ items: MediaAsset[] }>('/media/home-gallery')
      .then((res) => {
        if (cancelled) return;
        const items = res.data.items || [];
        if (items.length > 0) {
          setSlides(items);
          setActiveIdx((cur) => (cur >= items.length ? 0 : cur));
        }
      })
      .catch(() => null);

    return () => {
      cancelled = true;
    };
  }, []);

  // Preload and decode all slide images up front so 3D page flips never stutter or flash stale frames
  useEffect(() => {
    if (typeof window === 'undefined') return;
    slides.forEach((slide) => {
      const url = resolveMediaUrl(slide);
      if (!url) return;
      const img = new window.Image();
      img.src = url;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => null);
      }
    });
  }, [slides]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      if (flipRafRef.current !== null) window.cancelAnimationFrame(flipRafRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setIsDocVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry?.isIntersecting);
        setIsInView(visible);
        if (!visible) {
          hasAutoFlippedRef.current = false;
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const totalSlides = slides.length;
  const currentSlide = slides[activeIdx] || slides[0];
  const underSlide = flipDir ? slides[targetIdx] || currentSlide : currentSlide;

  const triggerFlip = useCallback(
    (direction: 'next' | 'prev') => {
      if (totalSlides <= 1 || isAnimatingFlip) return;
      const next =
        direction === 'next'
          ? (activeIdx + 1) % totalSlides
          : (activeIdx - 1 + totalSlides) % totalSlides;

      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      if (flipRafRef.current !== null) window.cancelAnimationFrame(flipRafRef.current);

      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        setActiveIdx(next);
        setFlipDir(null);
        setDragProgress(0);
        setIsAnimatingFlip(false);
        return;
      }

      // Mount hinged leaf at 0deg first, then animate across 0 -> +-180deg over 850ms on GPU
      setFlipDir(direction);
      setTargetIdx(next);
      setIsAnimatingFlip(false);
      setDragProgress(0);

      flipRafRef.current = window.requestAnimationFrame(() => {
        flipRafRef.current = window.requestAnimationFrame(() => {
          setIsAnimatingFlip(true);
          setDragProgress(direction === 'next' ? 1 : -1);
        });
      });

      flipTimerRef.current = window.setTimeout(() => {
        setActiveIdx(next);
        setFlipDir(null);
        setDragProgress(0);
        setIsAnimatingFlip(false);
      }, 860);
    },
    [activeIdx, isAnimatingFlip, totalSlides]
  );

  // Auto-start smooth page flip when scrolled into view; pause off-screen or while interacting
  useEffect(() => {
    if (
      !isInView ||
      !isDocVisible ||
      isHoveringBook ||
      lensActive ||
      zoomPct > 100 ||
      managerOpen ||
      isAnimatingFlip ||
      flipDir !== null ||
      totalSlides <= 1
    ) {
      return;
    }

    const delayMs = hasAutoFlippedRef.current ? 3500 : 1200;
    const timer = window.setTimeout(() => {
      hasAutoFlippedRef.current = true;
      triggerFlip('next');
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [
    isInView,
    isDocVisible,
    isHoveringBook,
    lensActive,
    zoomPct,
    managerOpen,
    isAnimatingFlip,
    flipDir,
    totalSlides,
    activeIdx,
    triggerFlip,
  ]);

  const handleBookPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingLens || isAnimatingFlip || totalSlides <= 1) return;
    if ((e.target as HTMLElement).closest('button')) return;

    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - rect.left;
    const dir: 'next' | 'prev' = relX >= rect.width / 2 ? 'next' : 'prev';
    dragStartRef.current = { x: e.clientX, dir };
  };

  const handleBookPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingLens && bookRef.current) {
      const rect = bookRef.current.getBoundingClientRect();
      const x = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.min(88, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
      setLensPos({ x, y });
      return;
    }

    if (!dragStartRef.current || isAnimatingFlip) return;
    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;

    const deltaX = e.clientX - dragStartRef.current.x;
    if (Math.abs(deltaX) < 10) return;

    const dir: 'next' | 'prev' = deltaX < 0 ? 'next' : 'prev';
    const next =
      dir === 'next'
        ? (activeIdx + 1) % totalSlides
        : (activeIdx - 1 + totalSlides) % totalSlides;

    setFlipDir(dir);
    setTargetIdx(next);
    const ratio = Math.min(1, Math.abs(deltaX) / (rect.width * 0.45));
    setDragProgress(dir === 'next' ? ratio : -ratio);
  };

  const handleBookPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingLens) {
      setDraggingLens(false);
      return;
    }
    if (!dragStartRef.current) return;

    const start = dragStartRef.current;
    dragStartRef.current = null;

    if (isAnimatingFlip) return;

    const deltaX = e.clientX - start.x;
    if (Math.abs(deltaX) < 12) {
      triggerFlip(start.dir);
      return;
    }

    if (Math.abs(dragProgress) >= 0.28 && flipDir) {
      setIsAnimatingFlip(true);
      setDragProgress(flipDir === 'next' ? 1 : -1);
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
      const committedTarget = targetIdx;
      flipTimerRef.current = window.setTimeout(() => {
        setActiveIdx(committedTarget);
        setFlipDir(null);
        setDragProgress(0);
        setIsAnimatingFlip(false);
      }, 850);
    } else {
      setFlipDir(null);
      setDragProgress(0);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      triggerFlip('next');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      triggerFlip('prev');
    }
  };

  // --- Admin Manager Helpers ---
  const openManagerModal = async () => {
    setManagerOpen(true);
    setManagerNotice(null);
    setLoadingLibrary(true);
    try {
      const refreshed = await updateSession();
      const tokenToUse = refreshed?.accessToken || accessToken;
      const res = await apiRequest<MediaListResponse>('/media?limit=60', {
        accessToken: tokenToUse,
      });
      setLibraryItems(res.data.items || []);
    } catch (err) {
      setLibraryItems([]);
      setManagerNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to load Media Gallery.',
      });
    } finally {
      setLoadingLibrary(false);
    }
  };

  const handleUploadNewBookPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingSlide(true);
    setManagerNotice(null);
    try {
      const uploaded = await uploadMediaFile(file, accessToken, {
        name: uploadTitle.trim() || file.name.replace(/\.[^/.]+$/, ''),
        alt: uploadTitle.trim() || 'VEDANTYOGKULAM Sanctuary Chronicle Image',
        caption: uploadCaption.trim() || 'Guided practice and living tradition in Rishikesh.',
        showInHomeGallery: true,
        galleryOrder: slides.length + 1,
        gallerySubtitle:
          uploadSubtitle.trim() ||
          `CHAPTER ${String(slides.length + 1).padStart(2, '0')} · SANCTUARY`,
      });
      setUploadTitle('');
      setUploadSubtitle('');
      setUploadCaption('');
      setManagerNotice({
        type: 'ok',
        text: `Added "${uploaded.name}" to the Homepage Book Gallery!`,
      });
      await loadHomeGallery();
      setLibraryItems((prev) => [uploaded, ...prev]);
    } catch (err) {
      setManagerNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Upload failed.',
      });
    } finally {
      setUploadingSlide(false);
    }
  };

  const toggleMediaInBook = async (asset: MediaAsset) => {
    const nextState = !asset.showInHomeGallery;
    try {
      const res = await apiRequest<{ item: MediaAsset }>(`/media/${asset.id}`, {
        method: 'PUT',
        accessToken,
        body: {
          showInHomeGallery: nextState,
          galleryOrder: nextState ? slides.length + 1 : 0,
        },
      });
      setLibraryItems((prev) =>
        prev.map((m) => (m.id === asset.id ? res.data.item : m))
      );
      await loadHomeGallery();
    } catch (err) {
      setManagerNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not update photo.',
      });
    }
  };

  const moveSlideOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= slides.length || savingOrder) return;
    const reordered = [...slides];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    setSlides(reordered);
    setSavingOrder(true);
    try {
      await apiRequest('/media/home-gallery/reorder', {
        method: 'PUT',
        accessToken,
        body: { orderedIds: reordered.map((s) => s.id) },
      });
    } catch {
      await loadHomeGallery();
    } finally {
      setSavingOrder(false);
    }
  };

  const currentUrl = resolveMediaUrl(currentSlide);
  const underUrl = resolveMediaUrl(underSlide);
  const scaleRatio = zoomPct / 100;
  const flipDegrees = dragProgress * -180; // Next: 0 -> -180deg, Prev: 0 -> +180deg

  return (
    <section
      ref={sectionRef}
      id="sanctuary-book-gallery"
      className="relative overflow-hidden border-y border-sage/20 bg-[#f4efe3] px-3 py-6 sm:px-6 sm:py-8 lg:px-0 lg:py-11"
    >
      <BotanicalPaperBackdrop />

      <div className="relative z-10 mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        {/* Mobile/Tablet Centered Editorial Header (hidden on desktop where left yoga panel leads) */}
        <Reveal className="lg:hidden">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-sage/30 bg-white/90 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-forest shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              <span>Rishikesh Sanctuary · Visual Chronicle</span>
            </div>

            <h2 className="mt-3 font-display text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-3xl">
              Sanctuary Moments &amp; Living Tradition
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-ink/65 sm:text-sm">
              Flip through moments from our Rishikesh Ganga gatherings, daily sadhana, and guided posture alignment.
            </p>

            {isStaff && (
              <button
                type="button"
                onClick={() => void openManagerModal()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-forest/25 bg-forest px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(35,59,48,0.2)] transition hover:bg-[#1a2c24]"
              >
                <ImagePlus size={14} className="text-sand" />
                <span>Manage &amp; Add Book Images</span>
              </button>
            )}
          </div>
        </Reveal>

        {/* Desktop Split Editorial + Hardcover Open Book | Mobile Full-Width Book */}
        <div className="mt-5 grid grid-cols-1 items-start gap-8 sm:mt-7 lg:mt-0 lg:grid-cols-12 lg:items-stretch lg:gap-10 xl:gap-12">
          {/* Desktop-Only Left Premium Yoga Editorial Column */}
          <Reveal className="hidden lg:col-span-5 lg:flex">
            <div className="flex h-full w-full flex-col justify-between pt-0.5 pr-2 xl:pr-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-md border border-sage/30 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-forest shadow-2xs">
                  <BookOpen size={12} className="text-coral" />
                  <span>Vedant Yogkulam · Living Yoga Archive</span>
                </div>

                <h2 className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-[-0.035em] text-ink xl:text-[42px]">
                  Sanctuary Moments &amp;{' '}
                  <span className="text-forest">Living Tradition</span>
                </h2>

                <blockquote className="mt-4 border-l-2 border-coral pl-4 text-[15px] italic leading-7 text-ink/80 xl:text-base">
                  &ldquo;Yoga is the quiet steadiness between inhale and exhale — carried from the
                  banks of the sacred Ganga into every moment of daily life.&rdquo;
                </blockquote>

                <p className="mt-3 text-sm leading-6 text-ink/65">
                  Explore authentic scenes from our Rishikesh lineage — dawn pranayama beside the
                  Himalayan river, mindful Hatha alignment on wooden props, and meditative stillness.
                </p>

                {/* 3 Structured Editorial Practice Cards */}
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-sage/20 bg-white/90 p-3.5 shadow-[0_6px_18px_rgba(24,43,34,0.05)]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-sage">
                      <Sparkles size={11} className="text-coral" />
                      <span>Lineage</span>
                    </div>
                    <p className="mt-1.5 font-display text-[13.5px] font-bold leading-snug text-ink">
                      Rishikesh Roots
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink/55">Himalayan tradition</p>
                  </div>

                  <div className="rounded-lg border border-sage/20 bg-white/90 p-3.5 shadow-[0_6px_18px_rgba(24,43,34,0.05)]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-sage">
                      <BookOpen size={11} className="text-forest" />
                      <span>Discipline</span>
                    </div>
                    <p className="mt-1.5 font-display text-[13.5px] font-bold leading-snug text-ink">
                      Hatha &amp; Prana
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink/55">Breath-led alignment</p>
                  </div>

                  <div className="rounded-lg border border-sage/20 bg-white/90 p-3.5 shadow-[0_6px_18px_rgba(24,43,34,0.05)]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-sage">
                      <Images size={11} className="text-coral" />
                      <span>Chronicle</span>
                    </div>
                    <p className="mt-1.5 font-display text-[13.5px] font-bold leading-snug text-ink">
                      {totalSlides} Curated Pages
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink/55">Interactive visual book</p>
                  </div>
                </div>

                {/* Daily Rishikesh Sadhana Rhythm */}
                <div className="mt-5 rounded-lg border border-sage/20 bg-white/75 p-4 shadow-[0_4px_14px_rgba(24,43,34,0.04)]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-forest">
                    Inside the Rishikesh Practice
                  </p>
                  <ul className="mt-2.5 divide-y divide-sage/15 text-xs text-ink/75">
                    <li className="flex items-center justify-between py-2 first:pt-0">
                      <span className="font-medium text-ink">Ganga Dawn Pranayama &amp; Dhyana</span>
                      <span className="font-mono text-[10.5px] font-semibold text-sage">05:30 IST</span>
                    </li>
                    <li className="flex items-center justify-between py-2">
                      <span className="font-medium text-ink">Classical Hatha &amp; Prop Alignment</span>
                      <span className="font-mono text-[10.5px] font-semibold text-sage">07:00 IST</span>
                    </li>
                    <li className="flex items-center justify-between py-2 last:pb-0">
                      <span className="font-medium text-ink">Vedic Chanting &amp; Stillness</span>
                      <span className="font-mono text-[10.5px] font-semibold text-sage">18:00 IST</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Crisp Tailored Action Buttons + Active Plate Index */}
              <div className="mt-6 border-t border-sage/20 pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/gallery"
                    className="inline-flex items-center gap-2 rounded-lg bg-forest px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_10px_22px_rgba(24,43,34,0.18)] transition hover:bg-[#1a2c24]"
                  >
                    <Images size={14} className="text-sand" />
                    <span>View Gallery</span>
                    <ArrowRight size={13} />
                  </Link>

                  {isStaff && (
                    <button
                      type="button"
                      onClick={() => void openManagerModal()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-forest/25 bg-white px-4 py-2.5 text-xs font-bold text-forest shadow-2xs transition hover:border-forest hover:bg-sage-pale"
                    >
                      <ImagePlus size={14} className="text-coral" />
                      <span>Manage &amp; Add Images</span>
                    </button>
                  )}
                </div>

                <p className="mt-3 text-[11px] font-medium text-ink/55">
                  Now viewing plate <span className="font-mono font-bold text-forest">{activeIdx + 1}/{totalSlides}</span> ·{' '}
                  <span className="text-ink/75">{currentSlide.name}</span>
                </p>
              </div>
            </div>
          </Reveal>

          {/* Right Column on Desktop (Full Width on Mobile): Authentic Hardcover Open Book */}
          <Reveal delay={80} className="lg:col-span-7">
            <div>
              <div
                ref={bookRef}
                tabIndex={0}
                role="region"
                aria-label="Interactive Vedant Yogkulam photo book gallery"
                onKeyDown={handleKeyDown}
                onMouseEnter={() => setIsHoveringBook(true)}
                onMouseLeave={() => setIsHoveringBook(false)}
                onPointerDown={handleBookPointerDown}
                onPointerMove={handleBookPointerMove}
                onPointerUp={handleBookPointerUp}
                onPointerLeave={handleBookPointerUp}
                className="relative mx-auto w-full select-none outline-none [perspective:2200px]"
              >
                {/* Tactile Outer Hardcover Binding Shell */}
                <div className="relative rounded-2xl bg-gradient-to-b from-[#22382e] via-[#182921] to-[#111e18] p-2 shadow-[0_26px_65px_rgba(18,32,25,0.28)] ring-1 ring-sand/25 sm:p-3 lg:p-3.5">
                  {/* Center Book Spine Notch Highlight Top & Bottom */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-0 h-2.5 w-14 -translate-x-1/2 rounded-b-md bg-gradient-to-b from-[#111d17] to-[#263f33] shadow-inner"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-1/2 h-2.5 w-14 -translate-x-1/2 rounded-t-md bg-gradient-to-t from-[#111d17] to-[#263f33] shadow-inner"
                  />

                  {/* Layered Cream Paper Page Edges (Book Thickness) */}
                  <div className="relative rounded-xl border border-[#dfd5be] bg-[#ebe4d2] p-0.5 sm:p-1">
                    {/* Main Wide Open Book Spread */}
                    <div className="relative h-[250px] w-full overflow-hidden rounded-lg border border-sage/20 bg-white [contain:layout_paint_style] sm:h-[400px] md:h-[450px] lg:h-[500px] xl:h-[540px] max-h-[68vh]">
                      {/* Base Layer (Left Page Half & Right Page Half) */}
                      <div
                        className="relative h-full w-full transition-transform duration-300 ease-out"
                        style={{ transform: `scale(${scaleRatio})` }}
                      >
                        {/* Base Spread Background: When flipping prev, Left shows prevSlide; When flipping next, Right shows nextSlide */}
                        <div className="grid h-full w-full grid-cols-2">
                          {/* Left Half Base */}
                          <div className="relative h-full w-full overflow-hidden">
                            <img
                              src={flipDir === 'prev' ? underUrl : currentUrl}
                              alt={
                                flipDir === 'prev'
                                  ? underSlide.alt || underSlide.name
                                  : currentSlide.alt || currentSlide.name
                              }
                              decoding="async"
                              draggable={false}
                              className="h-full w-[200%] max-w-none object-cover object-center"
                              style={{ transform: 'translateX(0%)' }}
                            />
                          </div>

                          {/* Right Half Base */}
                          <div className="relative h-full w-full overflow-hidden">
                            <img
                              src={flipDir === 'next' ? underUrl : currentUrl}
                              alt={
                                flipDir === 'next'
                                  ? underSlide.alt || underSlide.name
                                  : currentSlide.alt || currentSlide.name
                              }
                              decoding="async"
                              draggable={false}
                              className="h-full w-[200%] max-w-none object-cover object-center"
                              style={{ transform: 'translateX(-50%)' }}
                            />
                          </div>
                        </div>

                        {/* Authentic 3D Hinged Turning Page Leaf */}
                        {flipDir === 'next' && (
                          <div
                            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 origin-left will-change-transform [transform-style:preserve-3d]"
                            style={{
                              transform: `rotateY(${flipDegrees}deg) translateZ(0)`,
                              transition: isAnimatingFlip
                                ? 'transform 850ms cubic-bezier(0.25, 0.8, 0.25, 1)'
                                : 'none',
                            }}
                          >
                            {/* Front Face (Current Slide Right Half) */}
                            <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]">
                              <img
                                src={currentUrl}
                                alt=""
                                decoding="async"
                                draggable={false}
                                className="h-full w-[200%] max-w-none object-cover object-center"
                                style={{ transform: 'translateX(-50%)' }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-white/10 to-black/10" />
                              <div className="absolute inset-y-0 right-0 w-1 bg-white/35" />
                            </div>

                            {/* Back Face (Next Slide Left Half) */}
                            <div
                              className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
                              style={{ transform: 'rotateY(180deg)' }}
                            >
                              <img
                                src={underUrl}
                                alt=""
                                decoding="async"
                                draggable={false}
                                className="h-full w-[200%] max-w-none object-cover object-center"
                                style={{ transform: 'translateX(0%)' }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-l from-black/25 via-white/10 to-transparent" />
                              <div className="absolute inset-y-0 left-0 w-1 bg-white/35" />
                            </div>
                          </div>
                        )}

                        {flipDir === 'prev' && (
                          <div
                            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 origin-right will-change-transform [transform-style:preserve-3d]"
                            style={{
                              transform: `rotateY(${flipDegrees}deg) translateZ(0)`,
                              transition: isAnimatingFlip
                                ? 'transform 850ms cubic-bezier(0.25, 0.8, 0.25, 1)'
                                : 'none',
                            }}
                          >
                            {/* Front Face (Current Slide Left Half) */}
                            <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]">
                              <img
                                src={currentUrl}
                                alt=""
                                decoding="async"
                                draggable={false}
                                className="h-full w-[200%] max-w-none object-cover object-center"
                                style={{ transform: 'translateX(0%)' }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-l from-black/25 via-white/10 to-black/10" />
                              <div className="absolute inset-y-0 left-0 w-1 bg-white/35" />
                            </div>

                            {/* Back Face (Previous Slide Right Half) */}
                            <div
                              className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
                              style={{ transform: 'rotateY(180deg)' }}
                            >
                              <img
                                src={underUrl}
                                alt=""
                                decoding="async"
                                draggable={false}
                                className="h-full w-[200%] max-w-none object-cover object-center"
                                style={{ transform: 'translateX(-50%)' }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-white/10 to-transparent" />
                              <div className="absolute inset-y-0 right-0 w-1 bg-white/35" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Realistic Center Book Spine Gutter Shadow */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-10 -translate-x-1/2 bg-[linear-gradient(90deg,transparent_0%,rgba(18,30,24,0.16)_38%,rgba(18,30,24,0.28)_50%,rgba(255,255,255,0.14)_56%,transparent_100%)]"
                      />

                      {/* Top-Left Subtle Chapter Watermark Inside Spread */}
                      {currentSlide.gallerySubtitle && (
                        <div className="pointer-events-none absolute left-3 top-3 z-30 hidden rounded-md border border-white/25 bg-[#16271f]/80 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-sand sm:block sm:left-5 sm:top-4">
                          {currentSlide.gallerySubtitle}
                        </div>
                      )}

                      {/* Left Prev Quick Arrow */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerFlip('prev');
                        }}
                        aria-label="Previous gallery page"
                        className="absolute left-2.5 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/45 bg-[#16271f]/65 text-white shadow-md transition hover:scale-105 hover:bg-white/90 hover:text-forest sm:left-4 sm:h-10 sm:w-10"
                      >
                        <ArrowLeft size={15} />
                      </button>

                      {/* On last page show "View Gallery ->"; otherwise show "Click to Flip X/N ->" */}
                      {activeIdx === totalSlides - 1 ? (
                        <Link
                          href="/gallery"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          className="group absolute bottom-2.5 right-2.5 z-30 inline-flex items-center gap-1.5 rounded-lg border border-white/35 bg-forest/90 px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_22px_rgba(18,34,26,0.22)] transition hover:bg-forest active:scale-95 sm:bottom-3.5 sm:right-3.5 sm:top-auto sm:translate-y-0 sm:gap-1.5 sm:border-white/35 sm:bg-forest/85 sm:px-2.5 sm:py-1 sm:text-[9.5px] sm:hover:bg-forest"
                        >
                          <Images size={11} className="text-sand" />
                          <span>View Gallery</span>
                          <ArrowRight
                            size={11}
                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                          />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerFlip('next');
                          }}
                          aria-label="Next gallery page"
                          className="absolute right-2.5 top-1/2 z-30 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/45 bg-[#16271f]/65 text-white shadow-md transition hover:scale-105 hover:bg-white/90 hover:text-forest sm:right-4 sm:h-10 sm:w-10"
                        >
                          <ArrowRight size={15} />
                        </button>
                      )}

                      {/* Interactive Draggable Gold-Rimmed Magnifying Loupe */}
                      {lensActive && (
                        <div
                          role="slider"
                          aria-label="Draggable magnifying glass"
                          aria-valuemin={8}
                          aria-valuemax={92}
                          aria-valuenow={Math.round(lensPos.x)}
                          aria-valuetext={`${Math.round(lensPos.x)}% across page`}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setDraggingLens(true);
                          }}
                          className="absolute z-40 hidden h-32 w-32 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-[5px] border-[#d2b57f] shadow-[0_18px_38px_rgba(18,28,22,0.42),inset_0_0_18px_rgba(255,255,255,0.45)] ring-2 ring-[#8a6d3b]/40 active:cursor-grabbing md:block lg:h-40 lg:w-40"
                          style={{
                            left: `${lensPos.x}%`,
                            top: `${lensPos.y}%`,
                            backgroundImage: `url("${currentUrl}")`,
                            backgroundSize: '215% 215%',
                            backgroundPosition: `${lensPos.x}% ${lensPos.y}%`,
                            backgroundRepeat: 'no-repeat',
                          }}
                        >
                          {/* Wooden Loupe Handle */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-11 -right-8 h-14 w-3.5 -rotate-45 rounded-b-full border border-[#3e2918] bg-gradient-to-b from-[#7a5233] to-[#472d18] shadow-md"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Editorial Caption + Bottom Controls (Zoom Left + View Gallery Right) */}
              <div className="mt-3.5 flex flex-col items-center text-center sm:mt-4">
                <p className="max-w-2xl text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/75 sm:text-xs">
                  {currentSlide.caption || currentSlide.name}
                </p>

                {/* Control Bar: Zoom Left, View Gallery Right */}
                <div className="mt-2.5 flex w-full items-center justify-between gap-2 sm:mt-3 sm:gap-2.5">
                  <div className="inline-flex items-center gap-0.5 rounded-lg border border-sage/25 bg-white/95 px-1.5 py-0.5 shadow-[0_8px_22px_rgba(35,59,48,0.08)] sm:gap-1 sm:px-2 sm:py-1">
                    <button
                      type="button"
                      onClick={() => setZoomPct((z) => Math.max(100, z - 25))}
                      disabled={zoomPct <= 100}
                      aria-label="Zoom out page"
                      className="flex h-6 w-6 items-center justify-center rounded-full text-ink/70 transition hover:bg-sage-pale hover:text-forest disabled:opacity-35 sm:h-7 sm:w-7"
                    >
                      <ZoomOut size={12} className="sm:h-[13px] sm:w-[13px]" />
                    </button>

                    <span className="min-w-[32px] font-mono text-[10px] font-bold text-ink/80 sm:min-w-[40px] sm:text-[11px]">
                      {zoomPct}%
                    </span>

                    <button
                      type="button"
                      onClick={() => setZoomPct((z) => Math.min(200, z + 25))}
                      disabled={zoomPct >= 200}
                      aria-label="Zoom in page"
                      className="flex h-6 w-6 items-center justify-center rounded-full text-ink/70 transition hover:bg-sage-pale hover:text-forest disabled:opacity-35 sm:h-7 sm:w-7"
                    >
                      <ZoomIn size={12} className="sm:h-[13px] sm:w-[13px]" />
                    </button>

                    <span className="mx-1 hidden h-4 w-px bg-sage/25 md:inline-block" />

                    <button
                      type="button"
                      onClick={() => setLensActive((v) => !v)}
                      title={lensActive ? 'Hide magnifying glass' : 'Inspect with magnifying glass'}
                      aria-pressed={lensActive}
                      className={`hidden h-7 w-7 items-center justify-center rounded-full transition md:inline-flex ${lensActive
                        ? 'bg-forest text-white shadow-xs'
                        : 'bg-sand/30 text-forest hover:bg-sand/55'
                        }`}
                    >
                      <Search size={13} />
                    </button>
                  </div>

                  <Link
                    href="/gallery"
                    className="inline-flex items-center gap-1 rounded-lg border border-forest/20 bg-forest px-2.5 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_18px_rgba(24,43,34,0.16)] transition hover:bg-[#1a2c24] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-[0.14em]"
                  >
                    <Images size={11} className="text-sand sm:h-[13px] sm:w-[13px]" />
                    <span>View Gallery</span>
                    <ArrowRight size={10} className="sm:h-3 sm:w-3" />
                  </Link>
                </div>

                <p className="mt-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-ink/45">
                  Slide {activeIdx + 1} of {totalSlides}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* In-Page Admin / Instructor Book Gallery Manager Modal */}
      {managerOpen && isStaff && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-5">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-sage/25 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-sage/15 bg-[#faf8f2] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <BookOpen size={18} className="text-forest" />
                <div>
                  <h3 className="font-display text-base font-bold text-ink">
                    Homepage Book Gallery Manager
                  </h3>
                  <p className="text-[11px] text-ink/55">
                    Upload new photos, pick from Media Gallery, or reorder pages shown on `/`
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setManagerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-sage/25 bg-white text-forest hover:bg-sage-pale/40"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {managerNotice && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
                    managerNotice.type === 'err'
                      ? 'border-rose-300 bg-rose-50 text-rose-800'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  <span>{managerNotice.text}</span>
                  {managerNotice.type === 'err' &&
                    /token|expired|unauthorized/i.test(managerNotice.text) && (
                      <Link
                        href="/login"
                        className="rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                      >
                        Sign In Again
                      </Link>
                    )}
                </div>
              )}

              {/* Upload New Image Directly Into Book */}
              <div className="rounded-xl border border-dashed border-sage/40 bg-[#fbfaf6] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-forest">
                  <UploadCloud size={15} className="text-coral" />
                  <span>Add New Photo to Book Gallery</span>
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="Photo Title (optional)"
                    className="rounded-lg border border-sage/25 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                  <input
                    type="text"
                    value={uploadSubtitle}
                    onChange={(e) => setUploadSubtitle(e.target.value)}
                    placeholder="Chapter Badge (e.g. CHAPTER 05)"
                    className="rounded-lg border border-sage/25 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                  <input
                    type="text"
                    value={uploadCaption}
                    onChange={(e) => setUploadCaption(e.target.value)}
                    placeholder="Book Caption shown below photo"
                    className="rounded-lg border border-sage/25 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-forest"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-ink/50">
                    JPG, PNG, WebP, AVIF up to 1 MB · Automatically saved to Media Gallery
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => void handleUploadNewBookPhoto(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingSlide}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1a2c24] disabled:opacity-55"
                  >
                    {uploadingSlide ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Plus size={13} />
                        <span>Upload &amp; Add Page</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Active Book Pages Order */}
              <div className="space-y-2.5">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ink/60">
                  <Sparkles size={13} className="text-coral" />
                  Current Book Pages ({slides.length})
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {slides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="flex items-center gap-3 rounded-xl border border-sage/20 bg-white p-2.5 shadow-2xs"
                    >
                      <img
                        src={resolveMediaUrl(slide)}
                        alt={slide.name}
                        className="h-14 w-20 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-ink">{slide.name}</p>
                        <p className="truncate text-[10.5px] text-ink/55">
                          {slide.caption || slide.gallerySubtitle || `Page ${idx + 1}`}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0 || savingOrder}
                          onClick={() => void moveSlideOrder(idx, -1)}
                          title="Move earlier"
                          className="rounded border border-sage/25 p-1 text-forest hover:bg-sage-pale disabled:opacity-30"
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === slides.length - 1 || savingOrder}
                          onClick={() => void moveSlideOrder(idx, 1)}
                          title="Move later"
                          className="rounded border border-sage/25 p-1 text-forest hover:bg-sage-pale disabled:opacity-30"
                        >
                          <ArrowDown size={12} />
                        </button>
                        {slide.id.startsWith('fallback-') ? null : (
                          <button
                            type="button"
                            onClick={() => void toggleMediaInBook(slide)}
                            title="Remove from homepage book"
                            className="rounded border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pick From Full Media Gallery */}
              <div className="space-y-2.5 border-t border-sage/15 pt-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ink/60">
                  <Images size={13} className="text-sage" />
                  Select Existing Images from Media Gallery
                </h4>

                {loadingLibrary ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-xs text-ink/50">
                    <Loader2 size={15} className="animate-spin text-forest" />
                    Loading studio media library...
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                    {libraryItems.map((asset) => {
                      const inBook = Boolean(asset.showInHomeGallery);
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => void toggleMediaInBook(asset)}
                          className={`group relative aspect-square overflow-hidden rounded-xl border-2 text-left transition ${inBook
                            ? 'border-forest ring-2 ring-forest/20'
                            : 'border-sage/20 opacity-80 hover:opacity-100'
                            }`}
                        >
                          <img
                            src={resolveMediaUrl(asset)}
                            alt={asset.name}
                            className="h-full w-full object-cover"
                          />
                          <div
                            className={`absolute inset-x-0 bottom-0 truncate px-2 py-1 text-[10px] font-bold ${inBook
                              ? 'bg-forest/90 text-white'
                              : 'bg-black/55 text-white'
                              }`}
                          >
                            {asset.name}
                          </div>
                          {inBook && (
                            <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-forest text-white shadow">
                              <Check size={11} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

