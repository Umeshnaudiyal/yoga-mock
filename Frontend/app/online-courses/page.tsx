import type { Metadata } from 'next';
import { SiteHeader } from '../../components/site-header';
import { SiteFooter } from '../../components/site-footer';
import { OnlineCoursesClient } from '../../components/online-courses-client';
import { BACKEND_API_URL } from '../../lib/constants';
import { FALLBACK_ONLINE_COURSES, type OnlineCourse } from '../../lib/online-courses-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Online Yoga Courses & Live Workshops — Monthly, 3-Month & Short Immersions | Vedant Yogkulam',
  description:
    'Join live online Hatha yoga memberships (Monthly & 3-Month Packs) and focused 3-day, 5-day, and 7-day workshops guided live from Rishikesh with special launch discounts.',
  keywords: [
    'online yoga courses India',
    'live online Hatha yoga monthly pack',
    '3 months online yoga program',
    '3 day 5 day 7 day yoga workshop online',
    'Vedant Yogkulam online courses',
  ],
  openGraph: {
    title: 'Online Yoga Courses & Live Workshops | Vedant Yogkulam',
    description:
      'Monthly memberships, 90-day transformation packs, and 3/5/7-day workshops with live posture correction from Rishikesh.',
    type: 'website',
  },
  alternates: {
    canonical: '/online-courses',
  },
};

async function fetchOnlineCourses(): Promise<OnlineCourse[]> {
  try {
    const res = await fetch(`${BACKEND_API_URL.replace(/\/+$/, '')}/courses`, {
      cache: 'no-store',
    });
    if (!res.ok) return FALLBACK_ONLINE_COURSES;
    const json = (await res.json()) as { data?: { courses?: OnlineCourse[] } };
    const courses = json?.data?.courses || [];
    return courses.length > 0 ? courses : FALLBACK_ONLINE_COURSES;
  } catch {
    return FALLBACK_ONLINE_COURSES;
  }
}

export default async function OnlineCoursesPage() {
  const courses = await fetchOnlineCourses();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Vedant Yogkulam Online Yoga Courses & Workshops',
    itemListElement: courses.map((course, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Course',
        name: course.title,
        description: course.summary || course.subtitle,
        provider: {
          '@type': 'Organization',
          name: 'Vedant Yogkulam',
        },
        offers: {
          '@type': 'Offer',
          price: course.price,
          priceCurrency: course.currency,
          availability: 'https://schema.org/InStock',
        },
      },
    })),
  };

  return (
    <main className="min-h-screen bg-[#eee9dd] text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader solid />

      <OnlineCoursesClient courses={courses} />

      <SiteFooter />
    </main>
  );
}

