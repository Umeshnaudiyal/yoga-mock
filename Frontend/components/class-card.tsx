import Link from 'next/link';
import { ArrowUpRight, Clock3, Leaf, MapPin, Video } from 'lucide-react';
import { resolveMediaUrl } from '../lib/backend-api';
import type { StudioClass } from '../lib/classes-data';

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Less-curved responsive class card tuned for international live and online discovery. */
export function ClassCard({ item }: { item: StudioClass }) {
  const plainDescription = stripHtml(item.description || '');

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-sage/15 bg-white shadow-[0_12px_34px_rgba(56,75,61,0.07)] transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_46px_rgba(56,75,61,0.13)] sm:rounded-2xl">
      <Link href={`/classes/${item.slug}`} className="relative block overflow-hidden">
        <img
          src={resolveMediaUrl(item.image, '/images/hero-ritesh.webp')}
          alt={item.name}
          className="aspect-[1.45] w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/92 text-sage shadow-xs backdrop-blur-xs sm:left-4 sm:top-4 sm:h-10 sm:w-10 sm:rounded-xl">
          <Leaf size={17} />
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-forest/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-xs sm:right-4 sm:top-4">
          {item.mode === 'offline' ? (
            <>
              <MapPin size={11} className="text-sand" />
              Offline · {item.location || 'Studio'}
            </>
          ) : (
            <>
              <Video size={11} className="text-sand" />
              Live Online · {item.language || 'English'}
            </>
          )}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-6">
        <div className="mb-2 flex items-center justify-between gap-2 sm:mb-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sage">{item.category}</p>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink/55">
            <Clock3 size={11} className="text-coral" />
            {item.durationMinutes || 60} mins
          </span>
        </div>

        <Link href={`/classes/${item.slug}`}>
          <h3 className="font-display text-xl font-bold tracking-[-0.03em] text-ink transition group-hover:text-forest sm:text-2xl">
            {item.name}
          </h3>
        </Link>

        <p className="mt-1.5 text-sm font-medium text-ink/55">{item.summary}</p>
        {plainDescription && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink/62">{plainDescription}</p>
        )}

        {item.relatedCourse && (
          <Link
            href={`/online-courses/${item.relatedCourse.slug}`}
            className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg border border-sage/20 bg-sage-pale/60 px-2.5 py-1 text-[11px] font-bold text-forest transition hover:border-forest"
          >
            <span>Course: {item.relatedCourse.title}</span>
            <ArrowUpRight size={12} />
          </Link>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4 sm:pt-5">
          <Link
            href={`/classes/${item.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.13em] text-forest transition hover:text-coral"
          >
            <span>Explore class</span>
            <ArrowUpRight size={14} />
          </Link>
          <Link
            href={`/contact?class=${item.slug}`}
            className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/55 transition hover:text-forest"
          >
            Book trial
          </Link>
        </div>
      </div>
    </article>
  );
}
