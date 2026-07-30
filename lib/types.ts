/**
 * Shared, client-safe types for the speed report.
 * Keep this module free of server-only imports — client components import
 * these types (type-only, so they are erased at build time).
 */

export type Strategy = "mobile" | "desktop";

export const STRATEGIES: Strategy[] = ["mobile", "desktop"];

/** Rating buckets used for colour-coding metrics and scores. */
export type Rating = "good" | "average" | "poor" | "none";

export type CategoryId =
  | "performance"
  | "accessibility"
  | "best-practices"
  | "seo";

export interface CategoryScore {
  id: CategoryId;
  title: string;
  /** 0–1, or null when Lighthouse could not score the category. */
  score: number | null;
}

/** A Lighthouse lab metric (synthetic run in a headless browser). */
export interface LabMetric {
  id: string;
  label: string;
  acronym: string;
  displayValue: string;
  numericValue: number | null;
  score: number | null;
  description: string;
  /** True for the five metrics that feed the performance score. */
  weighted: boolean;
}

/** A CrUX field metric (real Chrome user data over the last 28 days). */
export interface FieldMetric {
  id: string;
  label: string;
  acronym: string;
  displayValue: string;
  rating: Rating;
  /** Share of real users in the good / needs-improvement / poor buckets. */
  distribution: { rating: Rating; proportion: number }[];
  /** True for LCP / INP / CLS — the three Core Web Vitals. */
  coreWebVital: boolean;
}

export interface FieldData {
  /** `page` = data for this exact URL, `origin` = fallback to whole domain. */
  source: "page" | "origin";
  overall: Rating;
  metrics: FieldMetric[];
}

/** "Fixing this would improve LCP by 3000ms" — Lighthouse's own estimate. */
export interface MetricSaving {
  metric: string;
  ms: number;
}

export interface AuditItem {
  id: string;
  title: string;
  description: string;
  displayValue: string | null;
  score: number | null;
  rating: Rating;
  /** Per-metric time savings, largest first. Empty when Lighthouse gives none. */
  savings: MetricSaving[];
  savingsBytes: number | null;
}

export interface Screenshot {
  data: string;
  width: number | null;
  height: number | null;
}

export interface SpeedReport {
  requestedUrl: string;
  finalUrl: string;
  strategy: Strategy;
  /** ISO timestamp of when Lighthouse ran. */
  fetchTime: string;
  lighthouseVersion: string | null;
  categories: CategoryScore[];
  /**
   * Non-fatal problems with the run — most often Lighthouse failing to measure
   * paint because the site blocked the test browser. The report is still
   * usable; these explain any missing numbers.
   */
  warnings: string[];
  labMetrics: LabMetric[];
  fieldData: FieldData | null;
  opportunities: AuditItem[];
  diagnostics: AuditItem[];
  passedAudits: number;
  /** Audits that were applicable and scored (passed + failed). */
  scoredAudits: number;
  screenshot: Screenshot | null;
  /** Wall-clock ms this server spent talking to the PageSpeed API. */
  analysisTimeMs: number;
  /** True when this report was served from the server-side result cache. */
  cached: boolean;
}

/** Shape returned by /api/analyze when something goes wrong. */
export interface ApiError {
  error: string;
  detail?: string;
}
