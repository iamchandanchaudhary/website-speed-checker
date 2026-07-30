/**
 * Tiny in-memory TTL cache for PageSpeed reports.
 *
 * A Lighthouse run takes 20–60s and burns API quota, so repeat checks of the
 * same URL within a few minutes are served from here. This is process-local
 * and deliberately so — it is a courtesy cache, not a source of truth, and it
 * simply misses on a cold serverless instance.
 */

import type { SpeedReport, Strategy } from "./types";

const TTL_MS = 10 * 60 * 1000;
const MAX_ENTRIES = 50;

interface Entry {
  report: SpeedReport;
  expiresAt: number;
}

// Survives hot reloads in dev, where the module graph is re-evaluated often.
const globalForCache = globalThis as typeof globalThis & {
  __psiReportCache?: Map<string, Entry>;
};

const store: Map<string, Entry> = (globalForCache.__psiReportCache ??= new Map());

function keyFor(url: string, strategy: Strategy): string {
  return `${strategy}::${url}`;
}

export function getCachedReport(
  url: string,
  strategy: Strategy,
): SpeedReport | null {
  const key = keyFor(url, strategy);
  const entry = store.get(key);
  if (!entry) return null;

  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return null;
  }

  // Refresh insertion order so hot entries survive eviction.
  store.delete(key);
  store.set(key, entry);

  return { ...entry.report, cached: true };
}

export function setCachedReport(
  url: string,
  strategy: Strategy,
  report: SpeedReport,
): void {
  const key = keyFor(url, strategy);
  store.delete(key);
  store.set(key, { report, expiresAt: Date.now() + TTL_MS });

  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next();
    if (oldest.done) break;
    store.delete(oldest.value);
  }
}
