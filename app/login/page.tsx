"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, ApiError } from "@/lib/api";
import { saveAuth } from "@/lib/auth";
import { getStoredLang, setStoredLang } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // Defaults to whatever was last chosen (see auth.ts's clearAuth comment) --
  // a convenience default, not an active session's language.
  const [lang, setLang] = useState<Lang>(() => getStoredLang());
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isAr = lang === "ar";
  const T = {
    subtitle: isAr ? "نظام تقييم أداء المصارعين" : "Wrestling Performance Evaluation",
    username: isAr ? "اسم المستخدم" : "Username",
    password: isAr ? "كلمة المرور" : "Password",
    submit: isAr ? "تسجيل الدخول" : "Sign In",
    submitting: isAr ? "جارٍ تسجيل الدخول…" : "Signing in…",
    errorGeneric: isAr ? "تعذّر الوصول إلى الخادم. تحقق من الاتصال وحاول مرة أخرى." : "Could not reach the server. Check your connection and try again.",
    languageLabel: isAr ? "اللغة" : "Language",
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login(username, password, lang);
      setStoredLang(res.language); // authoritative -- confirmed by the server's response
      saveAuth(res.token, { username: res.username, role: res.role, language: res.language });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : T.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir={isAr ? "rtl" : "ltr"}
      className={`min-h-screen bg-ink flex items-center justify-center px-6 relative overflow-hidden ${isAr ? "font-arabic" : "font-body"}`}
    >
      <div className="absolute top-0 left-0 w-40 h-40 bg-red opacity-90" style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }} />
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-blue opacity-90" style={{ clipPath: "polygon(100% 100%, 100% 0, 0 100%)" }} />

      <div className="w-full max-w-sm relative">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-3 h-3 rounded-full bg-red" />
            <span className="w-3 h-3 rounded-full bg-blue -ml-1.5" />
          </div>
          {/* Brand wordmark: kept as "MEEZAN" in both languages, treated as
              a logotype rather than translatable UI text -- same
              convention as most localized apps not translating their own
              brand name/logo. */}
          <h1 className="font-display font-700 text-4xl tracking-wide2 text-bone">MEEZAN</h1>
          <p className="text-bone2 font-body text-sm mt-2">{T.subtitle}</p>
        </div>

        {/* The ONE place the language switcher lives, per the session-fixed
            design: pick a language, then log in -- to change it, log out
            and return to this same screen. */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="text-bone2 text-xs uppercase tracking-wide2 font-display">{T.languageLabel}:</span>
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`px-3 py-1 rounded text-sm font-body transition-colors ${lang === "en" ? "bg-blue text-bone" : "bg-panel2 text-bone2"}`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang("ar")}
            className={`px-3 py-1 rounded text-sm transition-colors font-arabic ${lang === "ar" ? "bg-blue text-bone" : "bg-panel2 text-bone2"}`}
          >
            العربية
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-panel border border-line rounded-lg p-8 space-y-5">
          <div>
            <label htmlFor="username" className="block text-xs uppercase tracking-wide2 text-bone2 font-display mb-1.5">
              {T.username}
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="w-full bg-ink border border-line rounded px-3 py-2.5 text-bone font-body focus-visible:border-gold outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs uppercase tracking-wide2 text-bone2 font-display mb-1.5">
              {T.password}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full bg-ink border border-line rounded px-3 py-2.5 text-bone font-body focus-visible:border-gold outline-none"
            />
          </div>

          {error && <p role="alert" className="text-red text-sm font-body">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red hover:bg-red/90 disabled:opacity-50 text-bone font-display font-600 tracking-wide2 uppercase text-sm py-3 rounded transition-colors"
          >
            {loading ? T.submitting : T.submit}
          </button>
        </form>
      </div>
    </main>
  );
}
