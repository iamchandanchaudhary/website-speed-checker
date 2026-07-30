/**
 * Server-side client for the Google PageSpeed Insights API (Lighthouse v5).
 *
 * The raw PSI payload is ~500KB of deeply nested JSON. Everything here exists
 * to turn it into the compact `SpeedReport` the UI actually renders, so the
 * API key never leaves the server and the browser never downloads the raw blob.
 */

import type {
  AuditItem,
  CategoryId,
  CategoryScore,
  FieldData,
  FieldMetric,
  LabMetric,
  MetricSaving,
  Rating,
  Screenshot,
  SpeedReport,
  Strategy,
} from "./types";

const PSI_ENDPOINT =
  "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

/** Lighthouse runs can legitimately take a minute on slow origins. */
const PSI_TIMEOUT_MS = 90_000;

const CATEGORY_TITLES: Record<CategoryId, string> = {
  performance: "Performance",
  accessibility: "Accessibility",
  "best-practices": "Best Practices",
  seo: "SEO",
};

/**
 * Time savings are reported per metric. CLS is deliberately excluded — its
 * "saving" is an unitless layout-shift delta, not milliseconds.
 */
const TIMED_SAVING_METRICS = new Set(["LCP", "FCP", "TBT", "INP"]);

/** Lab audits we surface as headline metrics, in display order. */
const LAB_METRICS: {
  id: string;
  label: string;
  acronym: string;
  weighted: boolean;
  /**
   * Format `numericValue` instead of using Lighthouse's `displayValue`. Needed
   * for audits whose displayValue is a sentence ("Root document took 70 ms")
   * rather than a value that fits in a metric tile.
   */
  preferNumeric?: boolean;
}[] = [
  {
    id: "first-contentful-paint",
    label: "First Contentful Paint",
    acronym: "FCP",
    weighted: true,
  },
  {
    id: "largest-contentful-paint",
    label: "Largest Contentful Paint",
    acronym: "LCP",
    weighted: true,
  },
  {
    id: "total-blocking-time",
    label: "Total Blocking Time",
    acronym: "TBT",
    weighted: true,
  },
  {
    id: "cumulative-layout-shift",
    label: "Cumulative Layout Shift",
    acronym: "CLS",
    weighted: true,
  },
  { id: "speed-index", label: "Speed Index", acronym: "SI", weighted: true },
  {
    id: "server-response-time",
    label: "Server Response Time",
    acronym: "TTFB",
    weighted: false,
    preferNumeric: true,
  },
];

/** CrUX field metric keys, in display order. Core Web Vitals come first. */
const FIELD_METRICS: {
  key: string;
  label: string;
  acronym: string;
  /** CrUX reports CLS multiplied by 100 so it fits in an integer. */
  divisor: number;
  unit: "ms" | "unitless";
  coreWebVital: boolean;
}[] = [
  {
    key: "LARGEST_CONTENTFUL_PAINT_MS",
    label: "Largest Contentful Paint",
    acronym: "LCP",
    divisor: 1,
    unit: "ms",
    coreWebVital: true,
  },
  {
    key: "INTERACTION_TO_NEXT_PAINT",
    label: "Interaction to Next Paint",
    acronym: "INP",
    divisor: 1,
    unit: "ms",
    coreWebVital: true,
  },
  {
    key: "CUMULATIVE_LAYOUT_SHIFT_SCORE",
    label: "Cumulative Layout Shift",
    acronym: "CLS",
    divisor: 100,
    unit: "unitless",
    coreWebVital: true,
  },
  {
    key: "FIRST_CONTENTFUL_PAINT_MS",
    label: "First Contentful Paint",
    acronym: "FCP",
    divisor: 1,
    unit: "ms",
    coreWebVital: false,
  },
  {
    key: "EXPERIMENTAL_TIME_TO_FIRST_BYTE",
    label: "Time to First Byte",
    acronym: "TTFB",
    divisor: 1,
    unit: "ms",
    coreWebVital: false,
  },
];

/* -------------------------------------------------------------------------- */
/* Loose shapes for the parts of the PSI payload we read                       */
/* -------------------------------------------------------------------------- */

interface RawAudit {
  id?: string;
  title?: string;
  description?: string;
  score?: number | null;
  scoreDisplayMode?: string;
  /** Set when `scoreDisplayMode` is "error"; carries a trailing "(CODE)". */
  errorMessage?: string;
  displayValue?: string;
  numericValue?: number;
  /** Lighthouse 10+: estimated improvement per metric, e.g. `{ LCP: 3000 }`. */
  metricSavings?: Record<string, number>;
  details?: {
    type?: string;
    /** Only present on legacy `type: "opportunity"` audits. */
    overallSavingsMs?: number;
    overallSavingsBytes?: number;
    data?: string;
    width?: number;
    height?: number;
    [key: string]: unknown;
  };
}

interface RawAuditRef {
  id?: string;
  group?: string;
  weight?: number;
  acronym?: string;
}

interface RawCruxMetric {
  percentile?: number;
  category?: string;
  distributions?: { min?: number; max?: number; proportion?: number }[];
}

interface RawLoadingExperience {
  overall_category?: string;
  metrics?: Record<string, RawCruxMetric>;
}

interface RawPsiResponse {
  error?: { code?: number; message?: string; status?: string };
  loadingExperience?: RawLoadingExperience;
  originLoadingExperience?: RawLoadingExperience;
  lighthouseResult?: {
    requestedUrl?: string;
    finalUrl?: string;
    finalDisplayedUrl?: string;
    mainDocumentUrl?: string;
    fetchTime?: string;
    lighthouseVersion?: string;
    runtimeError?: { code?: string; message?: string };
    categories?: Partial<
      Record<CategoryId, { title?: string; score?: number | null; auditRefs?: RawAuditRef[] }>
    >;
    audits?: Record<string, RawAudit>;
  };
}

/* -------------------------------------------------------------------------- */
/* Errors                                                                      */
/* -------------------------------------------------------------------------- */

export class PsiError extends Error {
  readonly status: number;
  readonly detail?: string;

  constructor(message: string, status = 502, detail?: string) {
    super(message);
    this.name = "PsiError";
    this.status = status;
    this.detail = detail;
  }
}

/* -------------------------------------------------------------------------- */
/* URL handling                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Accepts what a person would actually type ("example.com", "Example.com/",
 * "https://example.com") and returns a URL the PSI API will accept.
 * Throws `PsiError` (400) for anything unusable.
 */
export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new PsiError("Enter a website URL to analyse.", 400);
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new PsiError(`"${trimmed}" is not a valid URL.`, 400);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new PsiError("Only http:// and https:// URLs can be analysed.", 400);
  }

  // A hostname with no dot (and that isn't localhost) is almost always a typo,
  // and PSI would otherwise fail with an opaque error after ~30 seconds.
  const host = parsed.hostname.toLowerCase();
  if (!host.includes(".") && host !== "localhost") {
    throw new PsiError(`"${trimmed}" does not look like a public website.`, 400);
  }

  // PSI can only reach publicly routable hosts; fail fast on local addresses.
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    throw new PsiError(
      "PageSpeed Insights can only analyse publicly reachable websites.",
      400,
    );
  }

  return parsed.toString();
}

export function parseStrategy(value: string | null): Strategy {
  return value === "desktop" ? "desktop" : "mobile";
}

/* -------------------------------------------------------------------------- */
/* Fetch + normalize                                                           */
/* -------------------------------------------------------------------------- */

export async function runPageSpeed(
  url: string,
  strategy: Strategy,
): Promise<SpeedReport> {
  // `Page_Speed_API` is the name used in this project's .env; the second is the
  // conventional name, accepted so deploy targets can use either.
  const apiKey = process.env.Page_Speed_API ?? process.env.PAGESPEED_API_KEY;

  const endpoint = new URL(PSI_ENDPOINT);
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("strategy", strategy);
  for (const category of ["performance", "accessibility", "best-practices", "seo"]) {
    endpoint.searchParams.append("category", category);
  }
  if (apiKey) {
    endpoint.searchParams.set("key", apiKey);
  }

  const startedAt = Date.now();
  let response: Response;
  try {
    response = await fetch(endpoint, {
      // Results are cached by us (see lib/cache.ts), not by the fetch cache,
      // because the cache key includes the strategy and needs a short TTL.
      cache: "no-store",
      signal: AbortSignal.timeout(PSI_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new PsiError(
        "The analysis timed out. The site took too long to load for Lighthouse.",
        504,
      );
    }
    throw new PsiError(
      "Could not reach the PageSpeed Insights API.",
      502,
      error instanceof Error ? error.message : undefined,
    );
  }

  const payload = (await response.json().catch(() => null)) as RawPsiResponse | null;

  if (!response.ok || payload?.error) {
    throw translateApiError(response.status, payload, url);
  }
  if (!payload?.lighthouseResult) {
    throw new PsiError("PageSpeed Insights returned an unexpected response.", 502);
  }

  const runtimeError = payload.lighthouseResult.runtimeError;
  if (runtimeError?.code && runtimeError.code !== "NO_ERROR") {
    throw new PsiError(
      runtimeError.message ?? "Lighthouse could not analyse this page.",
      422,
      runtimeError.code,
    );
  }

  return normalizeReport(payload, url, strategy, Date.now() - startedAt);
}

function translateApiError(
  httpStatus: number,
  payload: RawPsiResponse | null,
  url: string,
): PsiError {
  const message = payload?.error?.message ?? "";
  const code = payload?.error?.code ?? httpStatus;

  if (code === 429) {
    return new PsiError(
      "The PageSpeed Insights quota has been exceeded. Try again in a minute.",
      429,
      message,
    );
  }
  if (code === 400 && /Unable to process request|Lighthouse returned error/i.test(message)) {
    return new PsiError(
      `Lighthouse could not load ${url}. Check that the page is publicly reachable and not blocking bots.`,
      422,
      message,
    );
  }
  if (code === 403) {
    return new PsiError(
      "The PageSpeed Insights API rejected the request. The API key may be missing, invalid, or restricted.",
      403,
      message,
    );
  }
  if (code === 404) {
    return new PsiError(`${url} could not be found.`, 404, message);
  }

  return new PsiError(
    message || "PageSpeed Insights could not analyse this URL.",
    code >= 400 && code < 600 ? code : 502,
    message,
  );
}

function normalizeReport(
  payload: RawPsiResponse,
  requestedUrl: string,
  strategy: Strategy,
  analysisTimeMs: number,
): SpeedReport {
  const lhr = payload.lighthouseResult!;
  const audits = lhr.audits ?? {};

  const categories: CategoryScore[] = (
    Object.keys(CATEGORY_TITLES) as CategoryId[]
  ).map((id) => ({
    id,
    title: lhr.categories?.[id]?.title ?? CATEGORY_TITLES[id],
    score: toScore(lhr.categories?.[id]?.score),
  }));

  const { opportunities, diagnostics, passedAudits, scoredAudits } =
    collectAudits(lhr.categories?.performance?.auditRefs ?? [], audits);

  return {
    requestedUrl,
    finalUrl:
      lhr.finalDisplayedUrl ??
      lhr.finalUrl ??
      lhr.mainDocumentUrl ??
      lhr.requestedUrl ??
      requestedUrl,
    strategy,
    fetchTime: lhr.fetchTime ?? new Date().toISOString(),
    lighthouseVersion: lhr.lighthouseVersion ?? null,
    categories,
    warnings: collectWarnings(audits),
    labMetrics: collectLabMetrics(audits),
    fieldData: collectFieldData(payload),
    opportunities,
    diagnostics,
    passedAudits,
    scoredAudits,
    screenshot: collectScreenshot(audits),
    analysisTimeMs,
    cached: false,
  };
}

function collectLabMetrics(audits: Record<string, RawAudit>): LabMetric[] {
  const metrics: LabMetric[] = [];

  for (const spec of LAB_METRICS) {
    const audit = audits[spec.id];
    if (!audit) continue;
    // An errored metric has no value to show — `collectWarnings` explains why.
    if (
      audit.scoreDisplayMode === "notApplicable" ||
      audit.scoreDisplayMode === "error"
    ) {
      continue;
    }

    const numericValue =
      typeof audit.numericValue === "number" ? audit.numericValue : null;
    const displayValue =
      spec.preferNumeric && numericValue !== null
        ? formatMilliseconds(numericValue)
        : (audit.displayValue ?? (numericValue !== null ? formatMilliseconds(numericValue) : "—"));

    metrics.push({
      id: spec.id,
      label: audit.title ?? spec.label,
      acronym: spec.acronym,
      displayValue,
      numericValue,
      score: toScore(audit.score),
      description: stripReferences(audit.description ?? ""),
      weighted: spec.weighted,
    });
  }

  return metrics;
}

/**
 * Lighthouse's own error strings assume you are running it locally ("keep the
 * browser window in the foreground"), which is misleading for a remote run.
 * Rewrite the codes we see in practice and fall back to the raw message.
 */
const LIGHTHOUSE_ERROR_HELP: Record<string, string> = {
  NO_FCP:
    "Lighthouse never saw this page paint any content, so the paint-based metrics (FCP, LCP, Speed Index, Total Blocking Time) could not be measured and there is no performance score. This usually means the site detected and blocked the test browser, or the page failed to render without user interaction. Re-running sometimes succeeds.",
  NO_LCP:
    "Lighthouse could not identify a largest contentful element, so LCP is missing from this run. This normally happens when the page renders no meaningful content before the test ends.",
  NO_SPEEDLINE_FRAMES:
    "Lighthouse captured no frames of the page loading, so the visual metrics are missing from this run.",
  ERRORED_DOCUMENT_REQUEST:
    "The page's own document request failed during the run, so most metrics are missing. Check that the URL loads reliably for anonymous visitors.",
  FAILED_DOCUMENT_REQUEST:
    "The page's own document request failed during the run, so most metrics are missing. Check that the URL loads reliably for anonymous visitors.",
};

function collectWarnings(audits: Record<string, RawAudit>): string[] {
  const messages = new Set<string>();

  for (const spec of LAB_METRICS) {
    const audit = audits[spec.id];
    if (audit?.scoreDisplayMode !== "error" || !audit.errorMessage) continue;

    const code = /\(([A-Z_]+)\)\s*$/.exec(audit.errorMessage)?.[1];
    messages.add(
      (code && LIGHTHOUSE_ERROR_HELP[code]) ||
        audit.errorMessage.replace(
          / Please ensure you keep the browser window in the foreground during the load and try again\./,
          "",
        ),
    );
  }

  return [...messages];
}

function collectFieldData(payload: RawPsiResponse): FieldData | null {
  const page = payload.loadingExperience;
  const origin = payload.originLoadingExperience;

  // PSI omits `metrics` entirely when a URL has too little real-user traffic;
  // fall back to origin-level data so the section is still useful.
  const hasPageData = Boolean(page?.metrics && Object.keys(page.metrics).length);
  const experience = hasPageData ? page : origin;
  if (!experience?.metrics || !Object.keys(experience.metrics).length) return null;

  const metrics: FieldMetric[] = [];
  for (const spec of FIELD_METRICS) {
    const metric = experience.metrics[spec.key];
    if (!metric || typeof metric.percentile !== "number") continue;

    const value = metric.percentile / spec.divisor;
    metrics.push({
      id: spec.key,
      label: spec.label,
      acronym: spec.acronym,
      displayValue:
        spec.unit === "ms" ? formatMilliseconds(value) : value.toFixed(2),
      rating: cruxCategoryToRating(metric.category),
      distribution: (metric.distributions ?? []).map((bucket, index) => ({
        rating: (["good", "average", "poor"] as const)[index] ?? "none",
        proportion: typeof bucket.proportion === "number" ? bucket.proportion : 0,
      })),
      coreWebVital: spec.coreWebVital,
    });
  }

  if (!metrics.length) return null;

  return {
    source: hasPageData ? "page" : "origin",
    overall: cruxCategoryToRating(experience.overall_category),
    metrics,
  };
}

function collectAudits(
  auditRefs: RawAuditRef[],
  audits: Record<string, RawAudit>,
): {
  opportunities: AuditItem[];
  diagnostics: AuditItem[];
  passedAudits: number;
  scoredAudits: number;
} {
  const opportunities: AuditItem[] = [];
  const diagnostics: AuditItem[] = [];
  let passedAudits = 0;
  let scoredAudits = 0;

  for (const ref of auditRefs) {
    if (!ref.id || ref.group === "metrics" || ref.group === "hidden") continue;

    const audit = audits[ref.id];
    if (!audit) continue;

    const mode = audit.scoreDisplayMode ?? "numeric";
    if (mode === "notApplicable" || mode === "manual" || mode === "error") continue;

    const score = toScore(audit.score);
    if (mode !== "informative") {
      scoredAudits += 1;
      // Lighthouse itself treats >= 0.9 as passing.
      if (score !== null && score >= 0.9) {
        passedAudits += 1;
        continue;
      }
    } else if (score !== null && score >= 0.9) {
      continue;
    }

    const savingsBytes = audit.details?.overallSavingsBytes ?? null;

    const item: AuditItem = {
      id: ref.id,
      title: audit.title ?? ref.id,
      description: stripReferences(audit.description ?? ""),
      displayValue: audit.displayValue ?? null,
      score,
      rating: scoreToRating(score),
      savings: collectSavings(audit),
      savingsBytes:
        typeof savingsBytes === "number" && savingsBytes > 0 ? savingsBytes : null,
    };

    // Lighthouse 13 replaced the "opportunities" group with "insights", and
    // kept a handful of legacy `type: "opportunity"` audits under diagnostics.
    // Both belong in the actionable list; everything else is context.
    const isOpportunity =
      ref.group === "insights" || audit.details?.type === "opportunity";
    (isOpportunity ? opportunities : diagnostics).push(item);
  }

  opportunities.sort(
    (a, b) => maxSaving(b) - maxSaving(a) || (a.score ?? 1) - (b.score ?? 1),
  );
  diagnostics.sort(
    (a, b) => (a.score ?? 1) - (b.score ?? 1) || maxSaving(b) - maxSaving(a),
  );

  return { opportunities, diagnostics, passedAudits, scoredAudits };
}

/**
 * Lighthouse 13 reports savings in `metricSavings` and leaves
 * `details.overallSavingsMs` unset on the new insight audits; older
 * opportunity audits do the opposite. Read both.
 */
function collectSavings(audit: RawAudit): MetricSaving[] {
  const savings: MetricSaving[] = [];

  for (const [metric, ms] of Object.entries(audit.metricSavings ?? {})) {
    if (!TIMED_SAVING_METRICS.has(metric)) continue;
    if (typeof ms !== "number" || ms <= 0) continue;
    savings.push({ metric, ms });
  }

  const overall = audit.details?.overallSavingsMs;
  if (!savings.length && typeof overall === "number" && overall > 0) {
    savings.push({ metric: "Load", ms: overall });
  }

  return savings.sort((a, b) => b.ms - a.ms);
}

function maxSaving(item: AuditItem): number {
  return item.savings[0]?.ms ?? 0;
}

function collectScreenshot(audits: Record<string, RawAudit>): Screenshot | null {
  const details = audits["final-screenshot"]?.details;
  const data = typeof details?.data === "string" ? details.data : null;
  if (!data) return null;

  return {
    data,
    width: typeof details?.width === "number" ? details.width : null,
    height: typeof details?.height === "number" ? details.height : null,
  };
}

/* -------------------------------------------------------------------------- */
/* Small helpers                                                               */
/* -------------------------------------------------------------------------- */

function toScore(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function scoreToRating(score: number | null): Rating {
  if (score === null) return "none";
  if (score >= 0.9) return "good";
  if (score >= 0.5) return "average";
  return "poor";
}

function cruxCategoryToRating(category: string | undefined): Rating {
  switch (category) {
    case "FAST":
      return "good";
    case "AVERAGE":
      return "average";
    case "SLOW":
      return "poor";
    default:
      return "none";
  }
}

function formatMilliseconds(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`;
}

/**
 * Audit descriptions end with a markdown "[Learn more](…)" reference plus a
 * tracking query string. Drop it — the UI links to the audit docs itself.
 */
function stripReferences(description: string): string {
  return description
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1")
    .replace(/\s*Learn (more )?(how to |about )?[^.]*\.\s*$/i, "")
    .trim();
}
