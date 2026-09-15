"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "@/components/Header";
import EliteProximityRing from "@/components/EliteProximityRing";
import FactorBar from "@/components/FactorBar";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { useLanguage } from "@/lib/i18n";
import { getPlayerScore, generateIndividualReport, ApiError } from "@/lib/api";
import { formatSessionDate, type ScoreResult } from "@/lib/types";

export default function PlayerReportPage() {
  const ready = useRequireAuth();
  const { t } = useLanguage();
  const params = useParams<{ playerId: string }>();
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [reportCached, setReportCached] = useState<boolean | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !params.playerId) return;
    getPlayerScore(params.playerId)
      .then(setResult)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Could not load this wrestler's data."));
  }, [ready, params.playerId]);

  async function handleGenerateReport() {
    const isRegenerate = report !== null;
    setReportLoading(true);
    setReportError(null);
    try {
      const res = await generateIndividualReport(params.playerId, isRegenerate);
      setReport(res.report);
      setReportCached(res.cached);
    } catch (e) {
      setReportError(e instanceof ApiError ? e.message : "Could not generate the AI report.");
    } finally {
      setReportLoading(false);
    }
  }

  if (!ready) return null;

  return (
    <div className="min-h-screen bg-ink">
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-12">
        {error && <p className="text-red font-body">{error}</p>}
        {!result && !error && <p className="text-bone2 font-body">{t("loading")}</p>}

        {result && (
          <>
            <div className="mb-8">
              <h1 className="font-display font-700 text-3xl text-bone mb-1">{result.player?.name ?? params.playerId}</h1>
              <p className="text-bone2 font-mono text-sm">
                {result.player?.player_id}
                {result.player?.position ? ` · ${result.player.position}` : ""}
                {result.player?.age ? ` · ${result.player.age}` : ""}
                {result.player?.session_date ? ` · ${formatSessionDate(result.player.session_date)}` : ""}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-10">
              <SummaryCard label={t("strongest_factor")} title={result.summary.strongest_factor.label}
                           value={`${result.summary.strongest_factor.percentile.toFixed(0)}`} color="gold" />
              <SummaryCard label={t("needs_attention")} title={result.summary.weakest_factor.label}
                           value={`${result.summary.weakest_factor.percentile.toFixed(0)}`} color="red" />
            </div>

            <div className="grid lg:grid-cols-5 gap-8 mb-10">
              <div className="lg:col-span-2 bg-panel border border-line rounded-lg p-6 flex flex-col items-center">
                <p className="text-xs uppercase tracking-wide2 text-bone2 font-display mb-4 self-start">{t("elite_proximity")}</p>
                <EliteProximityRing eliteDistance={result.elite_distance} factors={result.factors} />
              </div>

              <div className="lg:col-span-3 space-y-6">
                <div className="bg-panel border border-line rounded-lg p-6">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs uppercase tracking-wide2 text-bone2 font-display">{t("fitness_factors")}</p>
                    <span className="font-mono text-sm text-blue">
                      {t("avg_label")} {result.summary.fitness_percentile_avg.toFixed(0)}
                    </span>
                  </div>
                  <div className="divide-y divide-line">
                    {Object.entries(result.factors)
                      .filter(([, f]) => !f.is_skill)
                      .sort(([, a], [, b]) => a.percentile - b.percentile)
                      .map(([key, f]) => <FactorBar key={key} result={f} />)}
                  </div>
                </div>

                {result.summary.skill_percentile_avg !== null && (
                  <div className="bg-panel border border-gold/40 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs uppercase tracking-wide2 text-gold font-display">{t("technical_skill_heading")}</p>
                      <span className="font-mono text-sm text-gold">
                        {t("avg_label")} {result.summary.skill_percentile_avg.toFixed(0)}
                      </span>
                    </div>
                    <p className="text-bone2 font-body text-xs mb-3">{t("skill_independence_note")}</p>
                    <div className="divide-y divide-line">
                      {Object.entries(result.factors)
                        .filter(([, f]) => f.is_skill)
                        .map(([key, f]) => <FactorBar key={key} result={f} />)}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-panel border border-line rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs uppercase tracking-wide2 text-bone2 font-display">{t("ai_report_heading")}</p>
                  {reportCached !== null && (
                    <p className="text-bone2 font-body text-xs mt-0.5">
                      {reportCached ? t("report_from_cache") : t("report_fresh")}
                    </p>
                  )}
                </div>
                <button
                  onClick={handleGenerateReport}
                  disabled={reportLoading}
                  className="bg-blue hover:bg-blue/90 disabled:opacity-50 text-bone font-display font-600 uppercase tracking-wide2 text-xs px-4 py-2 rounded transition-colors"
                >
                  {reportLoading ? t("generating") : report ? t("regenerate") : t("generate_report")}
                </button>
              </div>
              {reportError && <p className="text-red text-sm font-body mb-3">{reportError}</p>}
              {report ? (
                <div className="text-bone font-body text-sm leading-relaxed whitespace-pre-wrap">{report}</div>
              ) : (
                !reportLoading && <p className="text-bone2 font-body text-sm">{t("ai_report_placeholder")}</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function SummaryCard({ label, title, value, color }: { label: string; title: string; value: string; color: "gold" | "red" }) {
  return (
    <div className="bg-panel border border-line rounded-lg p-5">
      <p className="text-xs uppercase tracking-wide2 text-bone2 font-display mb-1.5">{label}</p>
      <p className="text-bone font-display font-600 text-lg">{title}</p>
      <p className={`font-mono text-sm ${color === "gold" ? "text-gold" : "text-red"}`}>{value}</p>
    </div>
  );
}
