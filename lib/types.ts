export interface RawTestConfig {
  slug: string;
  ar: string;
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
  cached: boolean;
}

export const CATEGORY_LABELS: Record<string, string> = {
  flexibility: "Flexibility",
  strength_endurance: "Strength & Endurance",
  power_grip: "Power & Grip",
  agility_coordination: "Agility & Coordination",
  balance: "Balance",
  technical_skill: "Technical Skill",
};
