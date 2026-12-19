import type { Metadata } from 'next';
import { BlogListingClient } from '../../components/blog-listing-client';
import { SiteFooter } from '../../components/site-footer';
import { SiteHeader } from '../../components/site-header';
import {
  apiRequest,
  type BlogListResponse,
  resolveMediaUrl,
} from '../../lib/backend-api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Yoga Journal & Practice Guides | VEDANTYOGKULAM Rishikesh',
  description:
    'Explore expert articles on Hatha alignment, Nadi Shodhana pranayama, Yoga Nidra, teacher training preparation, and mindful Ayurvedic living.',
  keywords: [
    'yoga blog',
    'pranayama guide',
    'hatha alignment',
    'rishikesh yoga journal',
    'yoga nidra',
    'VEDANTYOGKULAM',
  ],
  openGraph: {
    title: 'Yoga Journal & Practice Guides | VEDANTYOGKULAM',
    description:
      'Authentic Rishikesh guidance on posture alignment, breathwork, meditation, and holistic living.',
    type: 'website',
    url: '/blog',
    images: [
      {
        url: '/images/strength-ganga-bg.jpg',
        alt: 'Acharya Tejendra — VEDANTYOGKULAM Yoga Journal',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/strength-ganga-bg.jpg'],
  },
};

export default async function BlogPage() {
  let data: BlogListResponse = {
    blogs: [],
    total: 0,
    page: 1,
    pages: 1,
    hasMore: false,
    statusCounts: { all: 0, draft: 0, published: 0, pending: 0, trash: 0 },
    categories: [],
  };

  try {
    const res = await apiRequest<BlogListResponse>('/blogs?page=1&limit=4');
    data = res.data;
  } catch {
    // Graceful SSR fallback if API is offline at build/request time
  }

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'VEDANTYOGKULAM Yoga Journal',
    description:
      'Practice notes, posture alignment guides, breathwork science, and yogic philosophy from Rishikesh.',
    blogPost: (data.blogs || []).map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.metadata?.metaDescription?.trim() || post.excerpt,
      datePublished: post.publishedAt || post.createdAt,
      dateModified: post.updatedAt,
      image: resolveMediaUrl(post.featuredMedia),
      author: {
        '@type': 'Person',
        name: post.author?.name || 'Acharya Tejendra',
      },
      url: `/blog/${post.slug}`,
    })),
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-cream text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />

      <SiteHeader solid />

      <section className="px-3 pb-10 pt-[68px] sm:px-8 sm:pb-14 sm:pt-[78px] lg:px-0 lg:pb-16 lg:pt-[78px]">
        <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <h1 className="sr-only">
            VEDANTYOGKULAM Yoga Journal — Practice notes, breathwork &amp; yogic wisdom
          </h1>
          <BlogListingClient
            initialBlogs={data.blogs}
            initialTotal={data.total}
            initialHasMore={data.hasMore}
            categories={data.categories}
            pageSize={4}
          />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
