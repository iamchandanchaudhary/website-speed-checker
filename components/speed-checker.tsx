"use client";

import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import type { ApiError, SpeedReport, Strategy } from "@/lib/types";
import {
  clearHistory,
  getHistorySnapshot,
  getHistoryServerSnapshot,
  recordCheck,
  subscribeToHistory,
} from "@/lib/history";
import { AnalysisProgress } from "./analysis-progress";
import { RecentChecks } from "./recent-checks";
import { ReportView } from "./report-view";
import { UrlForm } from "./url-form";
import { Card } from "./ui";
import { AlertIcon } from "./icons";

type Status = "idle" | "loading" | "error";

/**
 * Owns the whole checking flow: submission, per-strategy result cache,
 * shareable URL state, and recent-check history.
 *
 * Results are cached per `strategy::url` in component state so flipping
 * between Mobile and Desktop after both have run is instant and costs no
 * extra API quota.
 */
export function SpeedChecker() {
  // `?url=` makes a report shareable. Reading it with useSearchParams (rather
  // than from an effect) means the prefilled form renders on the first pass.
  const searchParams = useSearchParams();
  const sharedUrl = searchParams.get("url") ?? "";
  const sharedStrategy: Strategy =
    searchParams.get("strategy") === "desktop" ? "desktop" : "mobile";

  const [strategy, setStrategy] = useState<Strategy>(sharedStrategy);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<Record<string, SpeedReport>>({});

  const history = useSyncExternalStore(
    subscribeToHistory,
    getHistorySnapshot,
    getHistoryServerSnapshot,
  );

  const abortRef = useRef<AbortController | null>(null);
  const autoRan = useRef(false);

  const report = submittedUrl
    ? (reports[cacheKey(submittedUrl, strategy)] ?? null)
    : null;
  const isLoading = status === "loading";

  const runAnalysis = useCallback(
    async (rawUrl: string, nextStrategy: Strategy, options?: { force?: boolean }) => {
      const url = rawUrl.trim();
      if (!url) return;

      const key = cacheKey(url, nextStrategy);
      setSubmittedUrl(url);
      setStrategy(nextStrategy);
      syncAddressBar(url, nextStrategy);

      // Already have this exact run in memory — show it without a round trip.
      if (!options?.force && reports[key]) {
        setStatus("idle");
        setError(null);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus("loading");
      setError(null);

      try {
        const params = new URLSearchParams({ url, strategy: nextStrategy });
        if (options?.force) params.set("fresh", "1");

        const response = await fetch(`/api/analyze?${params}`, {
          signal: controller.signal,
        });
        const payload: SpeedReport | ApiError = await response.json();

        if (!response.ok) {
          setError(
            (payload as ApiError).error ?? "The analysis could not be completed.",
          );
          setStatus("error");
          return;
        }

        const result = payload as SpeedReport;
        setReports((previous) => ({ ...previous, [key]: result }));
        recordCheck(result);
        setStatus("idle");
      } catch (caught) {
        // An abort means the user started a different run; leave the UI to it.
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(
          "Could not reach the analysis service. Check your connection and try again.",
        );
        setStatus("error");
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [reports],
  );

  // Opening a shared link should show the report, not an empty form.
  useEffect(() => {
    if (autoRan.current || !sharedUrl) return;
    autoRan.current = true;
    void runAnalysis(sharedUrl, sharedStrategy);
  }, [runAnalysis, sharedStrategy, sharedUrl]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleStrategyChange = (next: Strategy) => {
    setStrategy(next);
    if (submittedUrl) void runAnalysis(submittedUrl, next);
  };

  return (
    <div id="checker" className="scroll-mt-24">
      <UrlForm
        strategy={strategy}
        onStrategyChange={handleStrategyChange}
        onSubmit={(url) => void runAnalysis(url, strategy)}
        isBusy={isLoading}
        initialUrl={sharedUrl}
      />

      <RecentChecks
        entries={history}
        onSelect={(url, entryStrategy) => void runAnalysis(url, entryStrategy)}
        onClear={clearHistory}
        disabled={isLoading}
      />

      {(isLoading || error || report) && (
        <div className="mt-8 flex flex-col gap-5">
          {isLoading && submittedUrl ? <AnalysisProgress url={submittedUrl} /> : null}

          {error ? (
            <Card className="animate-rise flex items-start gap-3 border-poor/30 px-5 py-4">
              <AlertIcon className="mt-0.5 size-4 shrink-0 text-poor" />
              <div>
                <p className="text-[14px] font-medium">Analysis failed</p>
                <p className="mt-1 max-w-prose text-[13px] leading-relaxed text-muted">
                  {error}
                </p>
                {submittedUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      void runAnalysis(submittedUrl, strategy, { force: true })
                    }
                    className="mt-3 rounded-lg border border-line bg-elevated px-3 py-1.5 text-[13px] font-medium transition-colors hover:text-brand"
                  >
                    Try again
                  </button>
                ) : null}
              </div>
            </Card>
          ) : null}

          {report ? (
            <ReportView
              report={report}
              isRerunning={isLoading}
              // Re-run against the submitted text, not the report's normalized
              // URL, so the cache key is unchanged and the current report stays
              // on screen while the new one runs.
              onRerun={() =>
                void runAnalysis(submittedUrl ?? report.requestedUrl, strategy, {
                  force: true,
                })
              }
            />
          ) : null}
        </div>
      )}
    </div>
  );
}

function cacheKey(url: string, strategy: Strategy): string {
  return `${strategy}::${url}`;
}

/** Keeps the address bar shareable without adding a history entry per run. */
function syncAddressBar(url: string, strategy: Strategy): void {
  const params = new URLSearchParams({ url, strategy });
  const next = `${window.location.pathname}?${params}`;
  if (next !== `${window.location.pathname}${window.location.search}`) {
    window.history.replaceState(null, "", next);
  }
}
