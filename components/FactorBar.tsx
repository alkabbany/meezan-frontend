"use client";

import type { FactorResult } from "@/lib/types";
import { useLanguage } from "@/lib/i18n";

function bandColor(pct: number): string {
  if (pct >= 67) return "#D9A62E";
  if (pct >= 33) return "#1657C4";
  return "#E4291B";
}

export default function FactorBar({ result }: { result: FactorResult }) {
  const { lang } = useLanguage();
  const color = bandColor(result.percentile);
  const label = lang === "ar" ? result.label_ar : result.label;

  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-bone font-body text-sm">{label}</span>
        <span className="font-mono text-sm" style={{ color }}>{result.percentile.toFixed(0)}</span>
      </div>
      <div className="h-2 rounded-full bg-panel2 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(result.percentile, 2)}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
