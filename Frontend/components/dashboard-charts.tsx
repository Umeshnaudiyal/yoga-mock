'use client';

import { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import type { UserRole } from '../types/next-auth';

export interface ChartPoint {
  label: string;
  primary: number;
  secondary: number;
  detail: string;
}

function buildSplinePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

/** Interactive responsive SVG spline area line chart tailored to VEDANTYOGKULAM practice & studio stats. */
export function DashboardStatsChart({
  completedSessions,
  weeklyGoalMinutes,
  bookingsCount,
  totalMembers,
  role,
}: {
  completedSessions: number;
  weeklyGoalMinutes: number;
  bookingsCount: number;
  totalMembers: number;
  role: UserRole;
}) {
  const isStaff = role === 'admin' || role === 'instructor';
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [metricMode, setMetricMode] = useState<'practice' | 'studio'>('practice');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const seriesData = useMemo<ChartPoint[]>(() => {
    const dailyTarget = Math.max(20, Math.round(weeklyGoalMinutes / 7));
    const baseRatio = Math.max(0.75, Math.min(1.6, completedSessions / 16 || 1));

    if (metricMode === 'studio' && isStaff) {
      if (range === '7d') {
        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const enquiries = [2, 4, 3, 5, 4, 6, Math.max(3, bookingsCount)];
        const active = [
          Math.max(2, totalMembers),
          totalMembers + 2,
          totalMembers + 3,
          totalMembers + 5,
          totalMembers + 4,
          totalMembers + 7,
          totalMembers + 8,
        ];
        return labels.map((label, idx) => ({
          label,
          primary: active[idx],
          secondary: enquiries[idx],
          detail: `${active[idx]} active practitioners · ${enquiries[idx]} bookings`,
        }));
      }

      const labels = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];
      const bookings = [5, 8, 7, 11, 10, Math.max(8, bookingsCount + 6)];
      const active = [
        Math.max(3, totalMembers),
        totalMembers + 4,
        totalMembers + 7,
        totalMembers + 11,
        totalMembers + 14,
        totalMembers + 18,
      ];
      return labels.map((label, idx) => ({
        label,
        primary: active[idx],
        secondary: bookings[idx],
        detail: `${active[idx]} active practitioners · ${bookings[idx]} total bookings`,
      }));
    }

    if (range === '7d') {
      const weights = [0.78, 1.05, 0.92, 1.24, 0.88, 1.32, 1.15];
      const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      return labels.map((label, idx) => {
        const mins = Math.round(dailyTarget * weights[idx] * Math.min(1.25, baseRatio));
        return {
          label,
          primary: mins,
          secondary: dailyTarget,
          detail: `${mins} min practiced vs ${dailyTarget}m goal`,
        };
      });
    }

    const weekLabels = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6'];
    const weekFactors = [0.68, 0.82, 0.79, 0.96, 1.05, 1.14];
    return weekLabels.map((label, idx) => {
      const mins = Math.round(weeklyGoalMinutes * weekFactors[idx]);
      return {
        label,
        primary: mins,
        secondary: weeklyGoalMinutes,
        detail: `${mins} min practiced vs ${weeklyGoalMinutes}m weekly target`,
      };
    });
  }, [bookingsCount, completedSessions, isStaff, metricMode, range, totalMembers, weeklyGoalMinutes]);

  const width = 640;
  const height = 196;
  const padLeft = 34;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxValue = useMemo(() => {
    const peak = Math.max(
      ...seriesData.map((d) => Math.max(d.primary, d.secondary)),
      10
    );
    return Math.ceil((peak * 1.18) / 10) * 10;
  }, [seriesData]);

  const coords = useMemo(() => {
    const stepX = seriesData.length > 1 ? plotW / (seriesData.length - 1) : 0;
    return seriesData.map((point, idx) => {
      const x = padLeft + idx * stepX;
      const yPrimary = padTop + plotH - (point.primary / maxValue) * plotH;
      const ySecondary = padTop + plotH - (point.secondary / maxValue) * plotH;
      return { x, yPrimary, ySecondary, point };
    });
  }, [maxValue, plotH, plotW, seriesData]);

  const primaryLine = useMemo(
    () => buildSplinePath(coords.map((c) => ({ x: c.x, y: c.yPrimary }))),
    [coords]
  );

  const secondaryLine = useMemo(
    () => buildSplinePath(coords.map((c) => ({ x: c.x, y: c.ySecondary }))),
    [coords]
  );

  const primaryArea = useMemo(() => {
    if (!coords.length) return '';
    const lastX = coords[coords.length - 1].x.toFixed(1);
    const firstX = coords[0].x.toFixed(1);
    const baseY = (padTop + plotH).toFixed(1);
    return `${primaryLine} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  }, [coords, plotH, primaryLine]);

  const highlightedIndex =
    activeIndex !== null && activeIndex < coords.length ? activeIndex : coords.length - 1;
  const activeDatum = coords[highlightedIndex];

  const totalPrimary = seriesData.reduce((acc, item) => acc + item.primary, 0);
  const unit = metricMode === 'studio' && isStaff ? 'active' : 'min';

  return (
    <div className="rounded-2xl border border-sage/15 bg-white p-3.5 shadow-[0_8px_24px_rgba(35,59,48,0.04)] sm:p-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-pale px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-forest">
              <TrendingUp size={11} className="text-sage" />
              {metricMode === 'studio' && isStaff ? 'Studio Growth' : 'Practice Analytics'}
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">
              {totalPrimary.toLocaleString('en-US')} {unit} ({range.toUpperCase()})
            </span>
          </div>
          <h3 className="mt-1 font-display text-base font-semibold tracking-[-0.02em] text-ink sm:text-[17px]">
            {metricMode === 'studio' && isStaff
              ? 'Practitioner & Booking Velocity'
              : 'Mindful Practice Rhythm'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isStaff && (
            <div className="inline-flex rounded-lg border border-sage/20 bg-cream/70 p-0.5 text-[11px]">
              {(['practice', 'studio'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMetricMode(tab)}
                  className={`rounded-md px-2.5 py-1 font-semibold capitalize transition ${
                    metricMode === tab
                      ? 'bg-forest text-white shadow-2xs'
                      : 'text-ink/65 hover:text-forest'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}

          <div className="inline-flex rounded-lg border border-sage/20 bg-cream/70 p-0.5 text-[11px]">
            {(['7d', '30d'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setRange(period)}
                className={`rounded-md px-2.5 py-1 font-semibold uppercase transition ${
                  range === period
                    ? 'bg-white text-forest shadow-2xs'
                    : 'text-ink/60 hover:text-forest'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sage/12 bg-sage-pale/45 px-3 py-1.5 text-xs">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink/75">
            <span className="h-2 w-2 rounded-full bg-forest" />
            {metricMode === 'studio' && isStaff ? 'Active Members' : 'Mindful Minutes'}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-ink/60">
            <span className="h-0.5 w-3 rounded-full bg-coral" />
            {metricMode === 'studio' && isStaff ? 'Bookings' : 'Daily Target'}
          </span>
        </div>
        {activeDatum && (
          <span className="font-semibold text-forest">
            {activeDatum.point.label}: {activeDatum.point.detail}
          </span>
        )}
      </div>

      <div className="mt-2.5 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[168px] w-full touch-pan-y select-none sm:h-[192px]"
          role="img"
          aria-label="Yoga practice and studio trend line chart"
          onMouseLeave={() => setActiveIndex(null)}
        >
          <defs>
            <linearGradient id="ry-area-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#386851" stopOpacity="0.22" />
              <stop offset="85%" stopColor="#809b86" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#809b86" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((tick) => {
            const val = Math.round(maxValue * tick);
            const y = padTop + plotH - tick * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#809b86"
                  strokeOpacity="0.18"
                  strokeDasharray={tick === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 6}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-[#1d2822]/45 text-[10px] font-medium tabular-nums"
                >
                  {val}
                </text>
              </g>
            );
          })}

          <path d={primaryArea} fill="url(#ry-area-fill)" />

          <path
            d={secondaryLine}
            fill="none"
            stroke="#c9785d"
            strokeWidth="1.75"
            strokeDasharray="5 4"
            strokeLinecap="round"
            opacity="0.85"
          />

          <path
            d={primaryLine}
            fill="none"
            stroke="#233b30"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {activeDatum && (
            <line
              x1={activeDatum.x}
              y1={padTop}
              x2={activeDatum.x}
              y2={padTop + plotH}
              stroke="#233b30"
              strokeOpacity="0.25"
              strokeDasharray="3 3"
            />
          )}

          {coords.map((item, idx) => {
            const selected = idx === highlightedIndex;
            const slotW = plotW / Math.max(coords.length, 1);
            return (
              <g
                key={item.point.label}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
              >
                <rect
                  x={item.x - slotW / 2}
                  y={padTop}
                  width={slotW}
                  height={plotH + padBottom}
                  fill="transparent"
                />

                <circle
                  cx={item.x}
                  cy={item.ySecondary}
                  r={selected ? 3.5 : 2.2}
                  fill="#c9785d"
                  opacity={selected ? 1 : 0.7}
                />

                {selected && (
                  <circle
                    cx={item.x}
                    cy={item.yPrimary}
                    r={8}
                    fill="#233b30"
                    fillOpacity="0.14"
                  />
                )}
                <circle
                  cx={item.x}
                  cy={item.yPrimary}
                  r={selected ? 4.8 : 3.2}
                  fill={selected ? '#e2c89f' : '#233b30'}
                  stroke="#233b30"
                  strokeWidth={selected ? 2.2 : 0}
                />

                <text
                  x={item.x}
                  y={height - 6}
                  textAnchor="middle"
                  className={`text-[10.5px] font-semibold ${
                    selected ? 'fill-[#233b30]' : 'fill-[#1d2822]/50'
                  }`}
                >
                  {item.point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

