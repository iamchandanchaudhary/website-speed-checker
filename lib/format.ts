/**
 * Client-safe formatting and rating helpers shared across the report UI.
 *
 * Tailwind scans source files for literal class names, so every rating class
 * map below spells its utilities out in full rather than building them.
 */

import type { Rating } from "./types";

export function ratingFromScore(score: number | null): Rating {
  if (score === null) return "none";
  if (score >= 0.9) return "good";
  if (score >= 0.5) return "average";
  return "poor";
}

export const RATING_LABEL: Record<Rating, string> = {
  good: "Good",
  average: "Needs improvement",
  poor: "Poor",
  none: "Not available",
};

/** Text colour for a rating. */
export const RATING_TEXT: Record<Rating, string> = {
  good: "text-good",
  average: "text-average",
  poor: "text-poor",
  none: "text-faint",
};

/** Solid fill, used for distribution bars and dots. */
export const RATING_FILL: Record<Rating, string> = {
  good: "bg-good",
  average: "bg-average",
  poor: "bg-poor",
  none: "bg-faint",
};

/** Tinted pill: soft background, matching text, hairline border. */
export const RATING_PILL: Record<Rating, string> = {
  good: "bg-good/10 text-good border-good/25",
  average: "bg-average/10 text-average border-average/25",
  poor: "bg-poor/10 text-poor border-poor/25",
  none: "bg-faint/10 text-faint border-faint/25",
};

/** Stroke colour for SVG gauges. */
export const RATING_STROKE: Record<Rating, string> = {
  good: "stroke-good",
  average: "stroke-average",
  poor: "stroke-poor",
  none: "stroke-faint",
};

export function formatScore(score: number | null): string {
  return score === null ? "–" : String(Math.round(score * 100));
}

export function formatMs(ms: number | null): string {
  if (ms === null) return "—";
  // One decimal: these are modelled estimates, not measurements.
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)} s`;
  return `${Math.round(ms)} ms`;
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return "—";
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export function formatPercent(proportion: number): string {
  const percent = proportion * 100;
  if (percent > 0 && percent < 1) return "<1%";
  return `${Math.round(percent)}%`;
}

/** "example.com/pricing" — the readable part of a URL, without the scheme. */
export function displayUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? "" : parsed.pathname;
    return `${parsed.host}${path}${parsed.search}`;
  } catch {
    return url;
  }
}

export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/** "just now" / "4 min ago" / "2 days ago" */
export function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";

  const seconds = Math.round((then - Date.now()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["second", 60],
    ["minute", 60],
    ["hour", 24],
    ["day", 7],
    ["week", 4.35],
    ["month", 12],
    ["year", Number.POSITIVE_INFINITY],
  ];

  if (Math.abs(seconds) < 45) return "just now";

  let value = seconds;
  for (const [unit, step] of units) {
    if (Math.abs(value) < step) {
      return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(
        Math.round(value),
        unit,
      );
    }
    value /= step;
  }
  return "";
}

/** Documentation link for a Lighthouse audit. */
export function auditDocsUrl(auditId: string): string {
  return `https://developer.chrome.com/docs/lighthouse/performance/${auditId}/`;
}
