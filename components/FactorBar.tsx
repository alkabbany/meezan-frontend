import type { FactorResult } from "@/lib/types";

function bandColor(pct: number): string {
  if (pct >= 67) return "#D9A62E"; // gold -- strong
  if (pct >= 33) return "#1657C4"; // blue -- average
  return "#E4291B"; // red -- needs attention
}

export default function FactorBar({ result }: { result: FactorResult }) {
  const color = bandColor(result.percentile);
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-bone font-body text-sm">{result.label}</span>
        <span className="font-mono text-sm" style={{ color }}>
          {result.percentile.toFixed(0)}
        </span>
      </div>
      <div className="h-2 rounded-full bg-panel2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${Math.max(result.percentile, 2)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
