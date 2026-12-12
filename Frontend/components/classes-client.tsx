'use client';

import { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { ClassCard } from './class-card';
import { Reveal } from './reveal';
import { apiRequest } from '../lib/backend-api';
import {
  CLASS_CATEGORIES,
  FALLBACK_STUDIO_CLASSES,
  type StudioClass,
} from '../lib/classes-data';

export function ClassesClient() {
  const [classes, setClasses] = useState<StudioClass[]>(FALLBACK_STUDIO_CLASSES);
  const [modeFilter, setModeFilter] = useState<'all' | 'online' | 'offline'>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ classes: StudioClass[] }>('/classes')
      .then((res) => {
        if (cancelled) return;
        const list = res.data.classes || [];
        if (list.length > 0) {
          setClasses(list);
        }
        setErrorMsg(null);
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('Showing curated studio classes while live schedule syncs.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredByMode =
    modeFilter === 'all' ? classes : classes.filter((item) => item.mode === modeFilter);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center gap-2">
        {(
          [
            ['all', 'All Classes'],
            ['online', 'Online Classes'],
            ['offline', 'Offline Studio Classes'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setModeFilter(key)}
            className={`rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
              modeFilter === key
                ? 'border-forest bg-forest text-white shadow-xs'
                : 'border-sage/25 bg-white text-ink/75 hover:border-forest hover:text-forest'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <p className="mb-6 rounded-xl border border-sage/20 bg-white px-4 py-2.5 text-xs text-ink/65">
          {errorMsg}
        </p>
      )}

      {CLASS_CATEGORIES.map((group) => {
        const groupItems = filteredByMode.filter((item) => item.category === group);
        if (groupItems.length === 0) return null;

        return (
          <div
            key={group}
            id={group.toLowerCase().replace(/ /g, '-')}
            className="scroll-mt-32 border-t border-sage/15 py-8 first:border-t-0 first:pt-0 sm:py-12"
          >
            <Reveal>
              <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-sage">
                    {group === 'Private & duet' ? 'Personal attention' : group}
                  </p>
                  <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
                    {group}
                  </h2>
                </div>
                <ArrowDown size={18} className="hidden text-sage sm:block" />
              </div>
            </Reveal>

            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {groupItems.map((item, index) => (
                <Reveal key={item.id || item.slug} delay={index * 60}>
                  <ClassCard item={item} />
                </Reveal>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}

