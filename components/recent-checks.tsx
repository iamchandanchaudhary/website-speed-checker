"use client";

import type { HistoryEntry } from "@/lib/history";
import type { Strategy } from "@/lib/types";
import {
  RATING_TEXT,
  displayUrl,
  formatRelative,
  formatScore,
  ratingFromScore,
} from "@/lib/format";
import { DesktopIcon, MobileIcon, TrashIcon } from "./icons";

export function RecentChecks({
  entries,
  onSelect,
  onClear,
  disabled,
}: {
  entries: HistoryEntry[];
  onSelect: (url: string, strategy: Strategy) => void;
  onClear: () => void;
  disabled: boolean;
}) {
  if (!entries.length) return null;

  return (
    <div className="mt-6">
      <div className="mb-2 flex items-center justify-between px-1">
        <h2 className="text-[12px] font-medium uppercase tracking-wide text-faint">
          Recent checks
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 text-[12px] text-faint transition-colors hover:text-fg"
        >
          <TrashIcon className="size-3.5" />
          Clear
        </button>
      </div>

      <ul className="flex flex-wrap gap-2">
        {entries.map((entry) => {
          const Icon = entry.strategy === "mobile" ? MobileIcon : DesktopIcon;
          return (
            <li key={`${entry.strategy}:${entry.url}`}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelect(entry.url, entry.strategy)}
                className="group inline-flex items-center gap-2.5 rounded-xl border border-line bg-surface py-2 pl-2.5 pr-3 text-left transition-colors hover:border-brand/40 disabled:opacity-50"
              >
                <span
                  className={`w-7 text-center text-[13px] font-semibold tabular-nums ${
                    RATING_TEXT[ratingFromScore(entry.score)]
                  }`}
                >
                  {formatScore(entry.score)}
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="max-w-[16rem] truncate text-[13px] font-medium">
                    {displayUrl(entry.url)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-faint">
                    <Icon className="size-3" />
                    {formatRelative(entry.checkedAt)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
