import type { Metadata } from 'next';
import { SiteHeader } from '../../components/site-header';
import { SiteFooter } from '../../components/site-footer';
import { GalleryShowcaseClient } from '../../components/gallery-showcase-client';
import { BACKEND_API_URL } from '../../lib/constants';
import type { MediaAsset } from '../../lib/backend-api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Yoga Photo Gallery — Sanctuary Moments & Rishikesh Tradition | Vedant Yogkulam',
  description:
    'Explore authentic photographs of Ganga dawn sadhana, Hatha yoga alignment, pranayama immersion, and daily community practice at Vedant Yogkulam in Rishikesh.',
  keywords: [
    'Vedant Yogkulam gallery',
    'Rishikesh yoga photography',
    'Ganga yoga sadhana',
    'Hatha yoga alignment photos',
    'online yoga studio moments',
  ],
  openGraph: {
    title: 'Sanctuary Moments & Living Tradition Gallery | Vedant Yogkulam',
    description:
      'A curated visual chronicle of traditional Hatha posture alignment, sacred Ganga rituals, and mindful breathwork.',
    type: 'website',
    images: [
      {
        url: '/images/strength-ganga-bg.jpg',
        alt: 'Acharya Tejendra — Vedant Yogkulam Gallery',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/strength-ganga-bg.jpg'],
  },
  alternates: {
    canonical: '/gallery',
  },
};

const FALLBACK_GALLERY_ITEMS: MediaAsset[] = [
  {
    id: 'fallback-1',
    name: 'Morning Sadhana by the Sacred Ganga',
    alt: 'Meditative pranayama session beside the serene emerald waters in Rishikesh',
    caption: 'Silent morning pranayama & dhyana overlooking the sacred Himalayan foothills.',
    description: 'Daily dawn contemplation before guided asana and breathwork alignment.',
    path: '/images/',
    file: '/images/strength-ganga-bg.jpg',
    mimeType: 'image/jpeg',
    ext: '.jpg',
    sizeBytes: 0,
    sizeLabel: '128 KB',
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
    description: 'Progressive biomechanical support designed to keep every joint safe.',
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
    description: 'Direct teacher-student transmission rooted in the Himalayan lineage.',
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
    description: 'Slow, intentional breath cycles harmonized with the Himalayan riverflow.',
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

async function fetchGalleryItems(): Promise<MediaAsset[]> {
  try {
    const res = await fetch(`${BACKEND_API_URL.replace(/\/+$/, '')}/media/home-gallery`, {
      cache: 'no-store',
    });
    if (!res.ok) return FALLBACK_GALLERY_ITEMS;
    const json = (await res.json()) as { data?: { items?: MediaAsset[] } };
    const items = json?.data?.items || [];
    return items.length > 0 ? items : FALLBACK_GALLERY_ITEMS;
  } catch {
    return FALLBACK_GALLERY_ITEMS;
  }
}

export default async function GalleryPage() {
  const items = await fetchGalleryItems();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    name: 'Vedant Yogkulam Sanctuary Moments & Living Tradition Gallery',
    description:
      'Curated yoga photography showcasing Hatha alignment, pranayama sessions, and daily sadhana in Rishikesh.',
    numberOfItems: items.length,
  };

  return (
    <main className="min-h-screen bg-[#eee9dd] text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader solid />

      <GalleryShowcaseClient items={items} />

      <SiteFooter />
    </main>
  );
}

