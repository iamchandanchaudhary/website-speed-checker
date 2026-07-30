"use client";

import { useState } from "react";

import type { Strategy } from "@/lib/types";
import { DesktopIcon, MobileIcon, SearchIcon } from "./icons";

const EXAMPLES = ["wikipedia.org", "github.com", "vercel.com"];

export function UrlForm({
  strategy,
  onStrategyChange,
  onSubmit,
  isBusy,
  initialUrl = "",
}: {
  strategy: Strategy;
  onStrategyChange: (strategy: Strategy) => void;
  onSubmit: (url: string) => void;
  isBusy: boolean;
  initialUrl?: string;
}) {
  const [value, setValue] = useState(initialUrl);

  return (
    <div className="w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(value);
        }}
        className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-2.5 shadow-[0_8px_30px_rgba(16,24,40,0.06)] sm:flex-row sm:items-center"
      >
        <label htmlFor="url" className="sr-only">
          Website URL
        </label>
        <div className="flex flex-1 items-center gap-2.5 px-2.5">
          <SearchIcon className="size-4 shrink-0 text-faint" />
          <input
            id="url"
            name="url"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Enter a website URL, e.g. example.com"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="w-full bg-transparent py-2.5 text-[15px] outline-none placeholder:text-faint"
          />
        </div>

        <StrategyToggle
          strategy={strategy}
          onChange={onStrategyChange}
          disabled={isBusy}
        />

        <button
          type="submit"
          disabled={isBusy || !value.trim()}
          className="rounded-xl bg-brand px-5 py-2.5 text-[14px] font-semibold text-on-brand transition-all hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isBusy ? "Analysing…" : "Analyse"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-[12px] text-faint">
        <span>Try:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            disabled={isBusy}
            onClick={() => {
              setValue(example);
              onSubmit(example);
            }}
            className="rounded-md border border-line px-2 py-1 font-mono transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}

function StrategyToggle({
  strategy,
  onChange,
  disabled,
}: {
  strategy: Strategy;
  onChange: (strategy: Strategy) => void;
  disabled: boolean;
}) {
  const options: { value: Strategy; label: string; Icon: typeof MobileIcon }[] = [
    { value: "mobile", label: "Mobile", Icon: MobileIcon },
    { value: "desktop", label: "Desktop", Icon: DesktopIcon },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Device to emulate"
      className="flex shrink-0 gap-1 rounded-xl bg-elevated p-1 ring-1 ring-line"
    >
      {options.map(({ value, label, Icon }) => {
        const active = strategy === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(value)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors disabled:opacity-50 ${
              active
                ? "bg-surface text-fg shadow-sm ring-1 ring-line"
                : "text-muted hover:text-fg"
            }`}
          >
            <Icon className="size-3.5" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
