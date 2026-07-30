"use client";

import { useEffect, useState } from "react";

import { displayUrl } from "@/lib/format";
import { Card } from "./ui";

/**
 * The PageSpeed API gives no progress signal — a run just takes 15–60s and
 * then returns. This models the wait instead: an asymptotic bar that never
 * quite reaches 100%, plus stage labels so the delay reads as work rather
 * than a hang.
 */

const STAGES: { after: number; label: string }[] = [
  { after: 0, label: "Queuing the analysis with Google…" },
  { after: 4, label: "Loading the page in a headless Chrome…" },
  { after: 11, label: "Throttling the network and re-loading…" },
  { after: 20, label: "Measuring Core Web Vitals…" },
  { after: 30, label: "Running accessibility, SEO and best-practice audits…" },
  { after: 42, label: "Almost there — scoring the results…" },
];

/** Controls how fast the bar decelerates; roughly the expected run time. */
const EXPECTED_SECONDS = 22;

export function AnalysisProgress({ url }: { url: string }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(
      () => setElapsed((Date.now() - startedAt) / 1000),
      200,
    );
    return () => clearInterval(timer);
  }, []);

  const progress = Math.min(0.96, 1 - Math.exp(-elapsed / EXPECTED_SECONDS));
  const stage = [...STAGES].reverse().find((s) => elapsed >= s.after) ?? STAGES[0];

  return (
    <Card className="animate-rise px-5 py-6">
      <div
        className="flex flex-wrap items-baseline justify-between gap-2"
        aria-live="polite"
      >
        <p className="text-[15px] font-semibold tracking-tight">
          Analysing {displayUrl(url)}
        </p>
        <p className="font-mono text-[12px] tabular-nums text-faint">
          {elapsed.toFixed(0)}s elapsed
        </p>
      </div>

      <div
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-label="Analysis progress"
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <p className="mt-3 text-[13px] text-muted animate-shimmer">{stage.label}</p>
      <p className="mt-1 text-[12px] text-faint">
        A full Lighthouse run usually takes 15–45 seconds. Slower origins can take
        longer.
      </p>
    </Card>
  );
}
