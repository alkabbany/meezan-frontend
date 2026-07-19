"use client";

import Link from "next/link";
import Header from "@/components/Header";
import { useRequireAuth } from "@/lib/useRequireAuth";

const TILES = [
  {
    href: "/players/add",
    number: "01",
    title: "Add Wrestler",
    desc: "Enter a session's test results — one wrestler at a time, or bulk-upload a CSV.",
    accent: "red",
  },
  {
    href: "/players",
    number: "02",
    title: "Roster & Reports",
    desc: "Browse wrestlers, view factor profiles, elite-distance analysis, and AI reports.",
    accent: "blue",
  },
  {
    href: "/reports/team",
    number: "03",
    title: "Team Report",
    desc: "Compare the full roster, see rankings, and generate a team-level AI report.",
    accent: "gold",
  },
] as const;

const ACCENT_CLASSES: Record<string, string> = {
  red: "bg-red",
  blue: "bg-blue",
  gold: "bg-gold",
};

export default function DashboardPage() {
  const ready = useRequireAuth();
  if (!ready) return null;

  return (
    <div className="min-h-screen bg-ink">
      <Header />
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="font-display font-700 text-3xl text-bone mb-1">Dashboard</h1>
        <p className="text-bone2 font-body mb-10">Choose where to go next.</p>

        <div className="grid sm:grid-cols-3 gap-5">
          {TILES.map((tile) => (
            <Link
              key={tile.href}
              href={tile.href}
              className="group relative bg-panel border border-line rounded-lg p-6 overflow-hidden hover:border-bone2 transition-colors"
            >
              <span className={`absolute top-0 left-0 w-full h-1 ${ACCENT_CLASSES[tile.accent]}`} />
              <span className="font-mono text-bone2 text-sm">{tile.number}</span>
              <h2 className="font-display font-600 text-xl text-bone mt-3 mb-2">{tile.title}</h2>
              <p className="text-bone2 font-body text-sm leading-relaxed">{tile.desc}</p>
              <span className="inline-block mt-4 text-sm font-body text-bone group-hover:translate-x-1 transition-transform">
                Open →
              </span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
