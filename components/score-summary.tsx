"use client";

import { useState } from "react";

import type { SpeedReport } from "@/lib/types";
import {
  RATING_PILL,
  displayUrl,
  formatTimestamp,
  ratingFromScore,
} from "@/lib/format";
import { ScoreGauge } from "./score-gauge";
import { Card, Dot, Pill } from "./ui";
import {
  CheckIcon,
  ClockIcon,
  DesktopIcon,
  LinkIcon,
  MobileIcon,
  RefreshIcon,
} from "./icons";

const controlClass =
  "inline-flex items-center gap-2 rounded-lg border border-line bg-elevated px-3 py-2 text-[13px] font-medium text-muted transition-colors hover:text-fg disabled:opacity-50";

export function ScoreSummary({
  report,
  onRerun,
  isRerunning,
}: {
  report: SpeedReport;
  onRerun: () => void;
  isRerunning: boolean;
}) {
  const performance = report.categories.find((c) => c.id === "performance");
  const others = report.categories.filter((c) => c.id !== "performance");
  const StrategyIcon = report.strategy === "mobile" ? MobileIcon : DesktopIcon;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <a
            href={report.finalUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="block truncate text-[15px] font-semibold tracking-tight hover:text-brand"
          >
            {displayUrl(report.finalUrl)}
          </a>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-faint">
            <span className="inline-flex items-center gap-1.5">
              <StrategyIcon className="size-3.5" />
              {report.strategy === "mobile"
                ? "Emulated Moto G Power, slow 4G"
                : "Desktop, cable connection"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="size-3.5" />
              {formatTimestamp(report.fetchTime)}
            </span>
            {report.cached ? (
              <span className="rounded bg-elevated px-1.5 py-0.5 ring-1 ring-line">
                cached result
              </span>
            ) : (
              <span>
                analysed in {(report.analysisTimeMs / 1000).toFixed(1)}s
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 gap-2">
          <ShareButton />
          <button type="button" onClick={onRerun} disabled={isRerunning} className={controlClass}>
            <RefreshIcon className={`size-4 ${isRerunning ? "animate-spin" : ""}`} />
            {isRerunning ? "Re-running…" : "Re-run"}
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-8 px-5 py-8 lg:flex-row lg:items-center lg:justify-center lg:gap-14">
        <div className="flex flex-col items-center gap-3">
          <ScoreGauge score={performance?.score ?? null} size={172} caption="Performance" />
          <Pill className={RATING_PILL[ratingFromScore(performance?.score ?? null)]}>
            {verdict(performance?.score ?? null)}
          </Pill>
        </div>

        <div className="hidden h-32 w-px bg-line lg:block" />

        <div className="grid grid-cols-3 gap-6 sm:gap-10">
          {others.map((category) => (
            <ScoreGauge
              key={category.id}
              score={category.score}
              size={96}
              strokeWidth={7}
              caption={category.title}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-line bg-elevated/40 px-5 py-3 text-[11px] text-faint">
        <span className="inline-flex items-center gap-1.5">
          <Dot className="bg-poor" /> 0–49 Poor
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Dot className="bg-average" /> 50–89 Needs improvement
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Dot className="bg-good" /> 90–100 Good
        </span>
        <span className="hidden sm:inline">
          Lighthouse {report.lighthouseVersion ?? "v5"} · {report.passedAudits} of{" "}
          {report.scoredAudits} performance audits passed
        </span>
      </div>
    </Card>
  );
}

/**
 * Copies the current address, which `SpeedChecker` keeps in sync with the
 * analysed URL and strategy — so the link reproduces this exact report.
 */
function ShareButton() {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className={controlClass}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // Clipboard blocked (insecure context or denied permission) — the
          // address bar already holds the shareable URL.
        }
      }}
    >
      {copied ? (
        <CheckIcon className="size-4 text-good" />
      ) : (
        <LinkIcon className="size-4" />
      )}
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

function verdict(score: number | null): string {
  if (score === null) return "No score available";
  if (score >= 0.9) return "This page is fast";
  if (score >= 0.5) return "This page needs work";
  return "This page is slow";
}
