import { getToken, clearAuth } from "./auth";
import type {
  RawTestConfig,
  FactorConfig,
  ScoreResult,
  PlayerInfo,
  BulkUploadRow,
  BulkUploadResult,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE && typeof window !== "undefined") {
  // Fails loudly in the browser console rather than silently making
  // requests to "undefined/api/..." -- much easier to diagnose during
  // initial Vercel setup if the env var was never configured.
  console.error(
    "NEXT_PUBLIC_API_URL is not set. Add it in Vercel's Environment " +
      "Variables (and .env.local for local dev) pointing at your Render backend URL."
  );
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth: boolean = true
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401 && auth) {
    // Token expired or invalid -- clear it so the app doesn't keep retrying
    // with a dead token, and let the caller's UI redirect to /login.
    clearAuth();
  }

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      // response wasn't JSON -- fall back to statusText
    }
    throw new ApiError(res.status, detail);
  }

  // Some endpoints (rare) may return no body
  const text = await res.text();
  return text ? JSON.parse(text) : (undefined as T);
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export async function login(username: string, password: string) {
  return request<{ token: string; username: string; role: string }>(
    "/api/auth/login",
    { method: "POST", body: JSON.stringify({ username, password }) },
    false
  );
}

// ---------------------------------------------------------------------------
// Reference data
// ---------------------------------------------------------------------------
export async function getReferenceTests() {
  return request<{ tests: RawTestConfig[] }>("/api/score/reference-tests", {}, false);
}

export async function getReferenceFactors() {
  return request<{ factors: Record<string, FactorConfig> }>(
    "/api/score/reference-factors",
    {},
    false
  );
}

// ---------------------------------------------------------------------------
// Scoring (stateless -- doesn't save anything)
// ---------------------------------------------------------------------------
export async function computeScore(rawScores: Record<string, number>) {
  return request<ScoreResult>("/api/score", {
    method: "POST",
    body: JSON.stringify({ raw_scores: rawScores }),
  });
}

// ---------------------------------------------------------------------------
// Players
// ---------------------------------------------------------------------------
export async function listPlayers() {
  return request<{ players: PlayerInfo[] }>("/api/players");
}

export async function getPlayerScore(playerId: string) {
  return request<ScoreResult>(`/api/players/${encodeURIComponent(playerId)}`);
}

// ---------------------------------------------------------------------------
// Upload
// ---------------------------------------------------------------------------
export async function saveIndividualSession(
  player: Omit<PlayerInfo, "session_date">,
  rawScores: Record<string, number>
) {
  return request<{ status: string; player_id: string }>("/api/upload/individual", {
    method: "POST",
    body: JSON.stringify({ player, raw_scores: rawScores }),
  });
}

export async function saveBulkSessions(rows: BulkUploadRow[]) {
  return request<BulkUploadResult>("/api/upload/bulk", {
    method: "POST",
    body: JSON.stringify({ rows }),
  });
}

// ---------------------------------------------------------------------------
// AI Reports
// ---------------------------------------------------------------------------
export async function generateIndividualReport(playerId: string) {
  return request<{ report: string; scope: string }>("/api/report", {
    method: "POST",
    body: JSON.stringify({ player_id: playerId, scope: "individual" }),
  });
}

export async function generateTeamReport(playerIds: string[]) {
  return request<{ report: string; scope: string }>("/api/report", {
    method: "POST",
    body: JSON.stringify({
      player_id: playerIds[0], // required by schema but unused server-side for team scope
      scope: "team",
      player_ids: playerIds,
    }),
  });
}
