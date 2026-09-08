"use client";

import Link from "next/link";
import Header from "@/components/Header";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { useLanguage } from "@/lib/i18n";

export default function DashboardPage() {
  const ready = useRequireAuth();
  const { t } = useLanguage();
  if (!ready) return null;

  const tiles = [
    { href: "/players/add", number: "01", title: t("tile_add_title"), desc: t("tile_add_desc"), accent: "bg-red" },
    { href: "/players", number: "02", title: t("tile_roster_title"), desc: t("tile_roster_desc"), accent: "bg-blue" },
    { href: "/reports/team", number: "03", title: t("tile_team_title"), desc: t("tile_team_desc"), accent: "bg-gold" },
  ];

  return (
    <div className="min-h-screen bg-ink">
      <Header />
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="font-display font-700 text-3xl text-bone mb-1">{t("dashboard_title")}</h1>
        <p className="text-bone2 font-body mb-10">{t("dashboard_subtitle")}</p>

        <div className="grid sm:grid-cols-3 gap-5">
          {tiles.map((tile) => (
            <Link
              key={tile.href}
              href={tile.href}
              className="group relative bg-panel border border-line rounded-lg p-6 overflow-hidden hover:border-bone2 transition-colors"
            >
              <span className={`absolute top-0 left-0 w-full h-1 ${tile.accent}`} />
              <span className="font-mono text-bone2 text-sm">{tile.number}</span>
              <h2 className="font-display font-600 text-xl text-bone mt-3 mb-2">{tile.title}</h2>
              <p className="text-bone2 font-body text-sm leading-relaxed">{tile.desc}</p>
              <span className="inline-block mt-4 text-sm font-body text-bone group-hover:translate-x-1 transition-transform">
                {t("tile_open")}
              </span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
