'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import {
  apiRequest,
  type BlogListResponse,
  type YogaBlogPost,
} from '../lib/backend-api';
import { BlogArticleCard } from './blog-article-card';
import { Reveal } from './reveal';

/** Compact homepage showcase of latest Yoga Journal guides with direct link to /blog. */
export function JournalPreviewSection() {
  const [posts, setPosts] = useState<YogaBlogPost[]>([]);

  useEffect(() => {
    let cancelled = false;
    apiRequest<BlogListResponse>('/blogs?page=1&limit=3')
      .then((res) => {
        if (!cancelled) {
          setPosts(res.data.blogs || []);
        }
      })
      .catch(() => null);

    return () => {
      cancelled = true;
    };
  }, []);

  if (posts.length === 0) return null;

  return (
    <section id="journal" className="bg-cream px-3 py-8 sm:px-6 sm:py-10 lg:px-0 lg:py-12">
      <div className="mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-sage/20 bg-white px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-sage">
                <BookOpen size={12} className="text-coral" />
                VEDANTYOGKULAM Journal
              </p>
              <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[44px]">
                Wisdom &amp; practice notes for daily life
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-6 text-ink/65 sm:text-[15px]">
                Step-by-step alignment breakdowns, pranayama guidance, and calm yogic philosophy from Rishikesh.
              </p>
            </div>

            <Link
              href="/blog"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-forest/25 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-forest shadow-2xs transition hover:border-forest hover:bg-forest hover:text-white"
            >
              <span>Explore All Articles</span>
              <ArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-5 sm:mt-7 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, idx) => (
            <Reveal key={post.id} delay={idx * 90}>
              <BlogArticleCard blog={post} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

