'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

/** Layered animated mountain peaks backdrop matching the midnight-navy sidebar theme. */
export function SidebarMountainBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-72 overflow-hidden select-none"
    >
      {/* Subtle ambient sky glow behind peaks */}
      <div className="animate-mountain-glow absolute -bottom-8 left-1/2 h-52 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(29,140,248,0.28)_0%,rgba(37,99,235,0.12)_48%,transparent_72%)] blur-2xl" />

      {/* Back Mountain Range */}
      <svg
        viewBox="0 0 280 180"
        preserveAspectRatio="none"
        className="animate-mountain-back absolute bottom-0 left-[-6%] h-52 w-[112%] text-[#1e3a5f]/55"
        fill="currentColor"
      >
        <path d="M0 180 L0 112 L48 64 L96 102 L152 36 L212 96 L252 62 L280 88 L280 180 Z" />
      </svg>

      {/* Mid Mountain Range */}
      <svg
        viewBox="0 0 280 160"
        preserveAspectRatio="none"
        className="animate-mountain-mid absolute bottom-0 left-[-4%] h-44 w-[108%] text-[#2563eb]/35"
        fill="currentColor"
      >
        <path d="M0 160 L0 108 L64 56 L124 98 L178 44 L236 92 L280 68 L280 160 Z" />
      </svg>

      {/* Front Crisp Peak Silhouette */}
      <svg
        viewBox="0 0 280 130"
        preserveAspectRatio="none"
        className="animate-mountain-front absolute bottom-0 left-0 h-32 w-full text-[#0b1326]/90"
        fill="currentColor"
      >
        <path d="M0 130 L0 94 L52 54 L108 92 L168 38 L224 84 L280 58 L280 130 Z" />
      </svg>
    </div>
  );
}

/** Frosted glass help card floating over the animated mountain peaks. */
export function SidebarHelpCard({ compact = false }: { compact?: boolean }) {
  if (compact) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#101c34]/75 p-3.5 text-center shadow-[0_14px_30px_rgba(4,9,20,0.45)] backdrop-blur-md">
      <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/15 text-sky-400 shadow-[0_0_18px_rgba(56,189,248,0.28)]">
        <Sparkles size={16} />
      </div>
      <p className="text-[13px] font-bold text-white">Need Help?</p>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-300/80">
        Get support from our team or preview your live studio site.
      </p>
      <Link
        href="/"
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-sm transition hover:bg-sky-50"
      >
        <span>View Public Site</span>
        <ArrowRight size={13} />
      </Link>
    </div>
  );
}

