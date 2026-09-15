export type Lang = "en" | "ar";

export interface RawTestConfig {
  slug: string;
  ar: string;
  en: string;
  category: string;
}

export interface FactorConfig {
  label: string;
  label_ar: string;
  is_skill: boolean;
}

export interface FactorResult {
  score: number;
  percentile: number;
  label: string;
  label_ar: string;
  is_skill: boolean;
}

export interface ScoreSummary {
  fitness_percentile_avg: number;
  skill_percentile_avg: number | null;
  strongest_factor: { key: string; label: string; percentile: number };
  weakest_factor: { key: string; label: string; percentile: number };
}

export interface TopContributingFactor {
  factor: string;
  contribution: number;
  pct_of_total: number;
}

export interface EliteDistance {
  distance: number;
  atypicality_percentile: number;
  factor_contributions: Record<string, number>;
  top_contributing_factors: TopContributingFactor[];
}

export interface ScoreResult {
  factors: Record<string, FactorResult>;
  summary: ScoreSummary;
  elite_distance: EliteDistance;
  player?: PlayerInfo;
}

export interface PlayerInfo {
  player_id: string;
  name: string;
  age?: number | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  position?: string | null;
  session_date?: string | null;
}

export interface BulkUploadRow {
  player_id: string;
  name: string;
  age?: number | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  position?: string | null;
  raw_scores: Record<string, number>;
}

export interface BulkUploadResult {
  accepted: number;
  rejected: number;
  rejected_details: { row_index: number; player_id: string; errors: string[] }[];
}

export interface AIReportResult {
  report: string;
  scope: string;
  language: Lang;
  cached: boolean;
}

// Maps a raw test's `category` field to its i18n dictionary key -- the
// actual translated label is looked up via useLanguage()'s t() function
// using this key, so the display label always matches the active session
// language rather than being hardcoded here.
export const CATEGORY_KEYS: Record<string, string> = {
  flexibility: "cat_flexibility",
  strength_endurance: "cat_strength_endurance",
  power_grip: "cat_power_grip",
  agility_coordination: "cat_agility_coordination",
  balance: "cat_balance",
  technical_skill: "cat_technical_skill",
};

// session_date is stored as a full ISO timestamp (needed for unambiguous
// same-day re-upload ordering, see backend players_data.py), but should
// always be DISPLAYED as just the date -- this handles both the new
// full-timestamp format and any older plain-date-only values gracefully.
export function formatSessionDate(sessionDate: string | null | undefined): string {
  if (!sessionDate) return "";
  return sessionDate.split("T")[0];
}
