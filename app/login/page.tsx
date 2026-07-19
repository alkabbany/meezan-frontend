"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, ApiError } from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login(username, password);
      saveAuth(res.token, { username: res.username, role: res.role });
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not reach the server. Check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink flex items-center justify-center px-6 relative overflow-hidden">
      {/* Corner stripes -- red/blue, echoing wrestling match corners */}
      <div className="absolute top-0 left-0 w-40 h-40 bg-red opacity-90"
           style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }} />
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-blue opacity-90"
           style={{ clipPath: "polygon(100% 100%, 100% 0, 0 100%)" }} />

      <div className="w-full max-w-sm relative">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="w-3 h-3 rounded-full bg-red" />
            <span className="w-3 h-3 rounded-full bg-blue -ml-1.5" />
          </div>
          <h1 className="font-display font-700 text-4xl tracking-wide2 text-bone">MEEZAN</h1>
          <p className="text-bone2 font-body text-sm mt-2">Wrestling Performance Evaluation</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-panel border border-line rounded-lg p-8 space-y-5">
          <div>
            <label htmlFor="username" className="block text-xs uppercase tracking-wide2 text-bone2 font-display mb-1.5">
              Username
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
              Password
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

          {error && (
            <p role="alert" className="text-red text-sm font-body">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red hover:bg-red/90 disabled:opacity-50 text-bone font-display font-600 tracking-wide2 uppercase text-sm py-3 rounded transition-colors"
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </main>
  );
}
