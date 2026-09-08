"use client";

import type { RawTestConfig } from "@/lib/types";
import { CATEGORY_KEYS } from "@/lib/types";
import { useLanguage } from "@/lib/i18n";

interface Props {
  tests: RawTestConfig[];
  values: Record<string, string>;
  onChange: (slug: string, value: string) => void;
}

export default function TestScoreForm({ tests, values, onChange }: Props) {
  const { lang, t } = useLanguage();
  const categories = Array.from(new Set(tests.map((t) => t.category)));

  return (
    <div className="space-y-6">
      {categories.map((cat) => (
        <details key={cat} open className="bg-panel border border-line rounded-lg overflow-hidden group">
          <summary className="cursor-pointer px-5 py-3 font-display font-600 text-bone text-sm uppercase tracking-wide2 bg-panel2 flex items-center justify-between">
            {t(CATEGORY_KEYS[cat] ?? cat)}
            <span className="text-bone2 transition-transform group-open:rotate-180">⌄</span>
          </summary>
          <div className="p-5 grid sm:grid-cols-2 gap-4">
            {tests
              .filter((test) => test.category === cat)
              .map((test) => (
                <div key={test.slug}>
                  <label htmlFor={test.slug} className="block text-xs text-bone2 font-body mb-1">
                    {/* Shows EITHER the Arabic OR the English name, never both --
                        this is the specific fix for "no mixing," since the
                        original design always showed the Arabic name regardless
                        of any language setting. */}
                    {lang === "ar" ? test.ar : test.en}
                  </label>
                  <input
                    id={test.slug}
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={values[test.slug] ?? ""}
                    onChange={(e) => onChange(test.slug, e.target.value)}
                    className="w-full bg-ink border border-line rounded px-3 py-2 text-bone font-mono text-sm focus-visible:border-gold outline-none"
                  />
                </div>
              ))}
          </div>
        </details>
      ))}
    </div>
  );
}
