/**
 * Recent-check history, stored in localStorage and exposed as an external
 * store for `useSyncExternalStore`.
 *
 * localStorage genuinely is an external system, so reading it through the
 * store API (rather than seeding React state from an effect) keeps the
 * component free of mount-time cascading renders and picks up changes made in
 * another tab for free.
 */

import type { SpeedReport, Strategy } from "./types";

const STORAGE_KEY = "wsc:recent-checks";
const MAX_ENTRIES = 6;

export interface HistoryEntry {
  url: string;
  strategy: Strategy;
  score: number | null;
  checkedAt: string;
}

/** Stable empty array — `getSnapshot` must not return a new reference each call. */
const EMPTY: HistoryEntry[] = [];

let snapshot: HistoryEntry[] | null = null;
const listeners = new Set<() => void>();

/* -------------------------------------------------------------------------- */
/* External store API                                                          */
/* -------------------------------------------------------------------------- */

export function subscribeToHistory(listener: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") {
    window.addEventListener("storage", handleStorageEvent);
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorageEvent);
    }
  };
}

export function getHistorySnapshot(): HistoryEntry[] {
  snapshot ??= read();
  return snapshot;
}

/** Nothing is known about the visitor's storage during prerender. */
export function getHistoryServerSnapshot(): HistoryEntry[] {
  return EMPTY;
}

/* -------------------------------------------------------------------------- */
/* Mutations                                                                   */
/* -------------------------------------------------------------------------- */

/** Prepends the report, de-duplicating on url + strategy. */
export function recordCheck(report: SpeedReport): void {
  const entry: HistoryEntry = {
    url: report.finalUrl,
    strategy: report.strategy,
    score: report.categories.find((c) => c.id === "performance")?.score ?? null,
    checkedAt: report.fetchTime,
  };

  const next = [
    entry,
    ...getHistorySnapshot().filter(
      (item) => !(item.url === entry.url && item.strategy === entry.strategy),
    ),
  ].slice(0, MAX_ENTRIES);

  commit(next);
}

export function clearHistory(): void {
  commit(EMPTY);
}

/* -------------------------------------------------------------------------- */
/* Internals                                                                   */
/* -------------------------------------------------------------------------- */

function commit(entries: HistoryEntry[]): void {
  snapshot = entries;
  persist(entries);
  for (const listener of listeners) listener();
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  snapshot = null;
  for (const listener of listeners) listener();
}

function read(): HistoryEntry[] {
  if (typeof window === "undefined") return EMPTY;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;

    const entries = parsed.filter(isHistoryEntry).slice(0, MAX_ENTRIES);
    return entries.length ? entries : EMPTY;
  } catch {
    return EMPTY;
  }
}

function persist(entries: HistoryEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Private mode or a full quota — history is a convenience, not a feature
    // worth failing the page over.
  }
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<HistoryEntry>;
  return (
    typeof entry.url === "string" &&
    (entry.strategy === "mobile" || entry.strategy === "desktop") &&
    (typeof entry.score === "number" || entry.score === null) &&
    typeof entry.checkedAt === "string"
  );
}
