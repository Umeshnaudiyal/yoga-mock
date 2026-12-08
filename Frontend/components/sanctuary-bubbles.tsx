'use client';

import type { CSSProperties } from 'react';

interface BubbleSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  tone: 'sage' | 'sand' | 'pearl';
}

const SURFACE_BUBBLES: Record<'emerald' | 'cream' | 'sidebar', BubbleSpec[]> = {
  emerald: [
    { left: '9%', size: 78, duration: '17s', delay: '-4s', drift: '20px', opacity: 0.45, tone: 'sage' },
    { left: '22%', size: 34, duration: '12.5s', delay: '-9s', drift: '-15px', opacity: 0.52, tone: 'sand' },
    { left: '36%', size: 102, duration: '21s', delay: '-12s', drift: '24px', opacity: 0.34, tone: 'pearl' },
    { left: '54%', size: 48, duration: '14.5s', delay: '-3s', drift: '-18px', opacity: 0.48, tone: 'sage' },
    { left: '72%', size: 68, duration: '18.5s', delay: '-14s', drift: '16px', opacity: 0.42, tone: 'sand' },
    { left: '88%', size: 42, duration: '13.5s', delay: '-6s', drift: '-14px', opacity: 0.5, tone: 'pearl' },
  ],
  cream: [
    { left: '6%', size: 60, duration: '17s', delay: '-5s', drift: '16px', opacity: 0.54, tone: 'sage' },
    { left: '24%', size: 32, duration: '12.5s', delay: '-8s', drift: '-14px', opacity: 0.5, tone: 'sand' },
    { left: '52%', size: 82, duration: '22s', delay: '-13s', drift: '20px', opacity: 0.4, tone: 'sage' },
    { left: '78%', size: 42, duration: '14s', delay: '-3s', drift: '-18px', opacity: 0.48, tone: 'sand' },
    { left: '90%', size: 56, duration: '18.5s', delay: '-10s', drift: '16px', opacity: 0.46, tone: 'sage' },
  ],
  sidebar: [
    { left: '12%', size: 46, duration: '15s', delay: '-3s', drift: '12px', opacity: 0.46, tone: 'sage' },
    { left: '38%', size: 22, duration: '11.5s', delay: '-7s', drift: '-10px', opacity: 0.55, tone: 'sand' },
    { left: '64%', size: 56, duration: '18s', delay: '-11s', drift: '14px', opacity: 0.36, tone: 'pearl' },
    { left: '24%', size: 30, duration: '13s', delay: '-14s', drift: '11px', opacity: 0.48, tone: 'sand' },
    { left: '76%', size: 34, duration: '16s', delay: '-5s', drift: '-12px', opacity: 0.42, tone: 'sage' },
  ],
};

function getBubbleVisual(tone: BubbleSpec['tone'], surface: 'emerald' | 'cream' | 'sidebar') {
  if (surface === 'cream') {
    if (tone === 'sand') {
      return 'border border-[#e2c89f]/55 bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,0.88),rgba(226,200,159,0.26)_58%,transparent_88%)]';
    }
    return 'border border-[#809b86]/35 bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,0.92),rgba(128,155,134,0.2)_60%,transparent_88%)]';
  }

  if (tone === 'sand') {
    return 'border border-[#e2c89f]/35 bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,0.42),rgba(226,200,159,0.16)_58%,transparent_84%)]';
  }
  if (tone === 'pearl') {
    return 'border border-white/25 bg-[radial-gradient(circle_at_30%_26%,rgba(255,255,255,0.34),rgba(255,255,255,0.08)_62%,transparent_86%)]';
  }
  return 'border border-[#8ed39f]/30 bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,0.34),rgba(142,211,159,0.16)_60%,transparent_85%)]';
}

/** Lightweight GPU-composited rising bubbles shared across sanctuary login and dashboard sidebar surfaces. */
export function SanctuaryBubbles({ surface }: { surface: 'emerald' | 'cream' | 'sidebar' }) {
  const list = SURFACE_BUBBLES[surface];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {list.map((bubble, idx) => (
        <span
          key={`${surface}-${idx}`}
          style={
            {
              left: bubble.left,
              bottom: '-110px',
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              '--bubble-duration': bubble.duration,
              '--bubble-delay': bubble.delay,
              '--bubble-drift': bubble.drift,
              '--bubble-opacity': bubble.opacity,
            } as CSSProperties
          }
          className={`animate-bubble-rise will-change-transform absolute rounded-full ${getBubbleVisual(
            bubble.tone,
            surface
          )}`}
        />
      ))}
    </div>
  );
}

