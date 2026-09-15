"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { useLanguage } from "@/lib/i18n";
import { listPlayers, ApiError } from "@/lib/api";
import { formatSessionDate, type PlayerInfo } from "@/lib/types";

export default function RosterPage() {
  const ready = useRequireAuth();
  const { t } = useLanguage();
  const [players, setPlayers] = useState<PlayerInfo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    listPlayers()
      .then((r) => setPlayers(r.players))
      .catch((e) => setError(e instanceof ApiError ? e.message : "Could not load the roster."));
  }, [ready]);

  if (!ready) return null;

  return (
    <div className="min-h-screen bg-ink">
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-baseline justify-between mb-8">
          <div>
            <h1 className="font-display font-700 text-3xl text-bone mb-1">{t("roster_title")}</h1>
            <p className="text-bone2 font-body">
              {players ? `${players.length} ${t("roster_count_suffix")}` : t("loading")}
            </p>
          </div>
          <Link
            href="/players/add"
            className="bg-red hover:bg-red/90 text-bone font-display font-600 uppercase tracking-wide2 text-sm px-4 py-2.5 rounded transition-colors"
          >
            {t("roster_add_button")}
          </Link>
        </div>

        {error && <p className="text-red font-body">{error}</p>}

        {players && players.length === 0 && (
          <div className="bg-panel border border-line rounded-lg p-10 text-center">
            <p className="text-bone2 font-body mb-4">{t("roster_empty")}</p>
            <Link href="/players/add" className="text-red font-body underline">
              {t("roster_add_first")}
            </Link>
          </div>
        )}

        {players && players.length > 0 && (
          <div className="bg-panel border border-line rounded-lg divide-y divide-line">
            {players.map((p) => (
              <Link
                key={p.player_id}
                href={`/players/${encodeURIComponent(p.player_id)}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-panel2 transition-colors"
              >
                <div>
                  <p className="text-bone font-body font-medium">{p.name}</p>
                  <p className="text-bone2 font-mono text-xs">
                    {p.player_id}
                    {p.position ? ` · ${p.position}` : ""}
                    {p.age ? ` · ${p.age}` : ""}
                  </p>
                </div>
                <span className="text-bone2 font-mono text-xs">{formatSessionDate(p.session_date)}</span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
