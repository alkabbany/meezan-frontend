import { getToken, clearAuth } from "./auth";
import type {
  RawTestConfig,
  FactorConfig,
  ScoreResult,
  PlayerInfo,
  BulkUploadRow,
  BulkUploadResult,
  AIReportResult,
  Lang,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE && typeof window !== "undefined") {
  console.error("NEXT_PUBLIC_API_URL is not set.");
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}, auth: boolean = true): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401 && auth) clearAuth();
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      // not JSON
    }
    throw new ApiError(res.status, detail);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : (undefined as T);
}

// ---------------------------------------------------------------------------
// Auth -- login now sends the chosen language, fixed for the whole session
// ---------------------------------------------------------------------------
export async function login(username: string, password: string, language: Lang) {
  return request<{ token: string; username: string; role: string; language: Lang }>(
    "/api/auth/login",
    { method: "POST", body: JSON.stringify({ username, password, language }) },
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
  return request<{ factors: Record<string, FactorConfig> }>("/api/score/reference-factors", {}, false);
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------
export async function computeScore(rawScores: Record<string, number>) {
  return request<ScoreResult>("/api/score", { method: "POST", body: JSON.stringify({ raw_scores: rawScores }) });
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
export async function saveIndividualSession(player: Omit<PlayerInfo, "session_date">, rawScores: Record<string, number>) {
  return request<{ status: string; player_id: string }>("/api/upload/individual", {
    method: "POST",
    body: JSON.stringify({ player, raw_scores: rawScores }),
  });
}

export async function saveBulkSessions(rows: BulkUploadRow[]) {
  return request<BulkUploadResult>("/api/upload/bulk", { method: "POST", body: JSON.stringify({ rows }) });
}

// ---------------------------------------------------------------------------
// AI Reports -- no language parameter here at all; the backend reads it
// from the authenticated session (JWT), which is what makes Option A an
// enforced guarantee rather than a client-side convention.
// ---------------------------------------------------------------------------
export async function generateIndividualReport(playerId: string, forceRegenerate: boolean = false) {
  return request<AIReportResult>("/api/report", {
    method: "POST",
    body: JSON.stringify({ player_id: playerId, scope: "individual", force_regenerate: forceRegenerate }),
  });
}

export async function generateTeamReport(playerIds: string[], forceRegenerate: boolean = false) {
  return request<AIReportResult>("/api/report", {
    method: "POST",
    body: JSON.stringify({
      player_id: playerIds[0],
      scope: "team",
      player_ids: playerIds,
      force_regenerate: forceRegenerate,
    }),
  });
}
