"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearAuth, getUser } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";

export default function Header() {
  const router = useRouter();
  const { t } = useLanguage();
  const user = typeof window !== "undefined" ? getUser() : null;

  function handleLogout() {
    clearAuth();
    router.push("/login");
  }

  return (
    <header className="border-b border-line bg-ink sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red" />
          <span className="w-2.5 h-2.5 rounded-full bg-blue -ml-1" />
          <span className="font-display font-700 text-xl tracking-wide2 text-bone ml-2">{t("brand")}</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-body">
          <Link href="/dashboard" className="text-bone2 hover:text-bone transition-colors">
            {t("nav_dashboard")}
          </Link>
          <Link href="/players" className="text-bone2 hover:text-bone transition-colors">
            {t("nav_roster")}
          </Link>
          <Link href="/reports/team" className="text-bone2 hover:text-bone transition-colors">
            {t("nav_team_report")}
          </Link>
          {user && (
            <span className="text-bone2 border-s border-line ps-6 flex items-center gap-3">
              {user.username}
              <button onClick={handleLogout} className="text-red hover:text-bone transition-colors font-medium">
                {t("nav_logout")}
              </button>
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
