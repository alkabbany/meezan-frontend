"use client";

import type { EliteDistance, FactorResult } from "@/lib/types";

// Arc gauge geometry: 270-degree sweep (classic speedometer convention),
// leaving a 90-degree gap at the bottom. Center = elite reference (gold),
// edge = maximally atypical (red). This deliberately shows ONLY the single
// joint atypicality percentile -- a real, honest multivariate statistic --
// rather than trying to fold the 12 per-factor percentiles into the same
// shape, which would visually imply a relationship between the two that
// doesn't actually hold (Mahalanobis distance accounts for covariance
// across factors; a simple per-axis radar does not; conflating them into
// one chart would misrepresent the underlying analysis).
const START_ANGLE = -225; // degrees, measured from 3 o'clock, counter-clockwise
const END_ANGLE = 45;
const SWEEP = END_ANGLE - START_ANGLE; // 270

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg <= 180 ? 0 : 1;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

interface Props {
  eliteDistance: EliteDistance;
  factors: Record<string, FactorResult>;
}

export default function EliteProximityRing({ eliteDistance, factors }: Props) {
  const pct = Math.max(0, Math.min(100, eliteDistance.atypicality_percentile));
  const valueAngle = START_ANGLE + (pct / 100) * SWEEP;

  const cx = 150;
  const cy = 150;
  const r = 110;

  const markerPos = polarToCartesian(cx, cy, r, valueAngle);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 300 260" className="w-full max-w-xs">
        {/* Track */}
        <path
          d={describeArc(cx, cy, r, START_ANGLE, END_ANGLE)}
          fill="none"
          stroke="#25262D"
          strokeWidth={16}
          strokeLinecap="round"
        />
        {/* Value arc: gold near center (typical), red near edge (atypical) */}
        <defs>
          <linearGradient id="proximityGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D9A62E" />
            <stop offset="100%" stopColor="#E4291B" />
          </linearGradient>
        </defs>
        <path
          d={describeArc(cx, cy, r, START_ANGLE, valueAngle)}
          fill="none"
          stroke="url(#proximityGradient)"
          strokeWidth={16}
          strokeLinecap="round"
        />
        {/* Endpoint marker -- a simple dot at the current value's position on
            the arc, replacing the earlier needle-from-center design. The
            colored arc + number already communicate the value; a needle
            pointing from the center added visual complexity without adding
            information, since the arc's own length already encodes the
            same thing the needle's angle did. */}
        <circle cx={markerPos.x} cy={markerPos.y} r={9} fill="#F3EFE6" stroke="#121214" strokeWidth={3} />
        {/* Band labels */}
        <text x={polarToCartesian(cx, cy, r + 24, START_ANGLE).x} y={polarToCartesian(cx, cy, r + 24, START_ANGLE).y}
              fill="#D9A62E" fontSize="11" fontFamily="var(--font-plex-mono)" textAnchor="middle">ELITE</text>
        <text x={polarToCartesian(cx, cy, r + 26, END_ANGLE).x} y={polarToCartesian(cx, cy, r + 26, END_ANGLE).y}
              fill="#E4291B" fontSize="11" fontFamily="var(--font-plex-mono)" textAnchor="middle">ATYPICAL</text>
        {/* Value readout */}
        <text x={cx} y={cy + 30} fill="#F3EFE6" fontSize="30" fontWeight="700"
              fontFamily="var(--font-oswald)" textAnchor="middle">
          {pct.toFixed(0)}
          <tspan fontSize="14" fill="#B7B3AA">th pct</tspan>
        </text>
      </svg>

      <p className="text-bone2 text-sm font-body text-center max-w-xs -mt-8 mb-3">
        Atypicality relative to the elite reference group — how unusual this
        wrestler&apos;s overall profile is, not a quality score.
      </p>

      {eliteDistance.top_contributing_factors.length > 0 && (
        <div className="w-full max-w-xs">
          <p className="text-xs uppercase tracking-wide2 text-bone2 font-display mb-2">
            Primarily driven by
          </p>
          <div className="space-y-1.5">
            {eliteDistance.top_contributing_factors.map((f) => (
              <div key={f.factor} className="flex items-center justify-between text-sm">
                <span className="text-bone font-body">
                  {factors[f.factor]?.label ?? f.factor.replace("Factor_", "Factor ")}
                </span>
                <span className="text-gold font-mono">{f.pct_of_total.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
