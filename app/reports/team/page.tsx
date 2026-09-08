"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { useLanguage } from "@/lib/i18n";
import { listPlayers, getPlayerScore, generateTeamReport, ApiError } from "@/lib/api";
import type { PlayerInfo, ScoreResult } from "@/lib/types";

interface RankedPlayer {
  player: PlayerInfo;
  result: ScoreResult;
}

type SortKey = "fitness" | "skill";

export default function TeamReportPage() {
  const ready = useRequireAuth();
  const { t } = useLanguage();
  const [ranked, setRanked] = useState<RankedPlayer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey>("fitness");
  const [report, setReport] = useState<string | null>(null);
  const [reportCached, setReportCached] = useState<boolean | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      try {
        const { players } = await listPlayers();
        const results = await Promise.all(
          players.map(async (p) => {
            try {
              const result = await getPlayerScore(p.player_id);
              return { player: p, result };
            } catch {
              return null;
            }
          })
        );
        const valid = results.filter((r): r is RankedPlayer => r !== null);
        setRanked(valid);
        setSelected(new Set(valid.map((r) => r.player.player_id)));
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Could not load the roster.");
      }
    })();
  }, [ready]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    setReport(null);
    setReportCached(null);
  }

  async function handleGenerateReport() {
    if (selected.size === 0) return;
    const isRegenerate = report !== null;
    setReportLoading(true);
    setReportError(null);
    try {
      const res = await generateTeamReport(Array.from(selected), isRegenerate);
      setReport(res.report);
      setReportCached(res.cached);
    } catch (e) {
      setReportError(e instanceof ApiError ? e.message : "Could not generate the team report.");
    } finally {
      setReportLoading(false);
    }
  }

  if (!ready) return null;

  const sorted = ranked
    ? [...ranked].sort((a, b) => {
        const av = sortKey === "fitness" ? a.result.summary.fitness_percentile_avg : (a.result.summary.skill_percentile_avg ?? -1);
        const bv = sortKey === "fitness" ? b.result.summary.fitness_percentile_avg : (b.result.summary.skill_percentile_avg ?? -1);
        return bv - av;
      })
    : [];

  return (
    <div className="min-h-screen bg-ink">
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="font-display font-700 text-3xl text-bone mb-1">{t("team_title")}</h1>
        <p className="text-bone2 font-body mb-8">{t("team_subtitle")}</p>

        {error && <p className="text-red font-body">{error}</p>}
        {!ranked && !error && <p className="text-bone2 font-body">{t("loading")}</p>}

        {ranked && ranked.length > 0 && (
          <>
            <div className="flex gap-1 mb-4 bg-panel border border-line rounded-lg p-1 w-fit">
              {(["fitness", "skill"] as SortKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setSortKey(k)}
                  className={`px-4 py-1.5 rounded font-display font-600 text-xs uppercase tracking-wide2 transition-colors ${
                    sortKey === k ? "bg-blue text-bone" : "text-bone2 hover:text-bone"
                  }`}
                >
                  {k === "fitness" ? t("sort_by_fitness") : t("sort_by_skill")}
                </button>
              ))}
            </div>

            <div className="bg-panel border border-line rounded-lg overflow-hidden mb-10">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-panel2 text-bone2 font-display uppercase tracking-wide2 text-xs">
                    <th className="text-start px-4 py-3 w-8"></th>
                    <th className="text-start px-4 py-3">{t("th_wrestler")}</th>
                    <th className="text-end px-4 py-3">{t("th_fitness_avg")}</th>
                    <th className="text-end px-4 py-3">{t("th_skill_avg")}</th>
                    <th className="text-end px-4 py-3">{t("th_elite_proximity")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {sorted.map(({ player, result }, i) => (
                    <tr key={player.player_id} className="hover:bg-panel2 transition-colors">
                      <td className="px-4 py-3 font-mono text-bone2">
                        <input type="checkbox" checked={selected.has(player.player_id)} onChange={() => toggle(player.player_id)} className="accent-red" />
                      </td>
                      <td className="px-4 py-3">
                        <a href={`/players/${encodeURIComponent(player.player_id)}`} className="text-bone hover:text-gold transition-colors">
                          {i + 1}. {player.name}
                        </a>
                      </td>
                      <td className="px-4 py-3 text-end font-mono text-blue">{result.summary.fitness_percentile_avg.toFixed(0)}</td>
                      <td className="px-4 py-3 text-end font-mono text-gold">{result.summary.skill_percentile_avg?.toFixed(0) ?? "—"}</td>
                      <td className="px-4 py-3 text-end font-mono text-bone2">{result.elite_distance.atypicality_percentile.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-panel border border-line rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs uppercase tracking-wide2 text-bone2 font-display">{t("ai_team_report_heading")}</p>
                  <p className="text-bone2 font-body text-xs mt-0.5">
                    {selected.size} {t("selected_of")} {ranked.length} {t("selected_wrestlers")}
                    {reportCached !== null && (reportCached ? ` · ${t("report_from_cache")}` : ` · ${t("report_fresh")}`)}
                  </p>
                </div>
                <button
                  onClick={handleGenerateReport}
                  disabled={reportLoading || selected.size === 0}
                  className="bg-blue hover:bg-blue/90 disabled:opacity-50 text-bone font-display font-600 uppercase tracking-wide2 text-xs px-4 py-2 rounded transition-colors"
                >
                  {reportLoading ? t("generating") : report ? t("regenerate") : t("generate_report")}
                </button>
              </div>
              {reportError && <p className="text-red text-sm font-body mb-3">{reportError}</p>}
              {report && <div className="text-bone font-body text-sm leading-relaxed whitespace-pre-wrap">{report}</div>}
            </div>
          </>
        )}

        {ranked && ranked.length === 0 && <p className="text-bone2 font-body">{t("roster_empty")}</p>}
      </main>
    </div>
  );
}
