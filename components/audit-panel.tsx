import type { AuditItem } from "@/lib/types";
import {
  RATING_FILL,
  RATING_PILL,
  auditDocsUrl,
  formatBytes,
  formatMs,
} from "@/lib/format";
import { Card, CardHeader, Pill } from "./ui";
import { BoltIcon, CheckIcon, ChevronIcon, ClockIcon } from "./icons";

/**
 * Uses native <details> for expansion so the list costs no client JS — the
 * report already ships a fair amount for the gauges and form.
 */
export function AuditPanel({
  title,
  description,
  audits,
  icon,
  emptyMessage,
}: {
  title: string;
  description: string;
  audits: AuditItem[];
  icon: React.ReactNode;
  emptyMessage: string;
}) {
  const totalSavings = audits.reduce((sum, a) => sum + (a.savingsMs ?? 0), 0);

  return (
    <Card>
      <CardHeader
        icon={icon}
        title={title}
        description={description}
        aside={
          totalSavings > 0 ? (
            <Pill className={RATING_PILL.average}>
              <BoltIcon className="size-3" />
              Up to {formatMs(totalSavings)} to save
            </Pill>
          ) : null
        }
      />

      {audits.length === 0 ? (
        <p className="flex items-center gap-2 px-5 py-6 text-[13px] text-muted">
          <CheckIcon className="size-4 text-good" />
          {emptyMessage}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {audits.map((audit) => (
            <AuditRow key={audit.id} audit={audit} />
          ))}
        </ul>
      )}
    </Card>
  );
}

function AuditRow({ audit }: { audit: AuditItem }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3.5 transition-colors hover:bg-elevated/60">
          <span
            className={`size-2 shrink-0 rounded-full ${RATING_FILL[audit.rating]}`}
          />
          <span className="min-w-0 flex-1 text-[13.5px] font-medium">
            {audit.title}
          </span>

          <span className="hidden shrink-0 items-center gap-2 text-[12px] text-faint sm:flex">
            {audit.displayValue ? <span>{audit.displayValue}</span> : null}
            {audit.savingsBytes !== null ? (
              <span className="rounded bg-elevated px-1.5 py-0.5 ring-1 ring-line">
                {formatBytes(audit.savingsBytes)}
              </span>
            ) : null}
          </span>

          {audit.savingsMs !== null ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-average/10 px-2 py-1 text-[11.5px] font-semibold tabular-nums text-average">
              <ClockIcon className="size-3" />
              {formatMs(audit.savingsMs)}
            </span>
          ) : null}

          <ChevronIcon className="size-4 shrink-0 text-faint transition-transform group-open:rotate-180" />
        </summary>

        <div className="px-5 pb-4 pl-10">
          <p className="max-w-prose text-[13px] leading-relaxed text-muted">
            {audit.description}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px]">
            {audit.displayValue ? (
              <span className="text-faint sm:hidden">{audit.displayValue}</span>
            ) : null}
            <a
              href={auditDocsUrl(audit.id)}
              target="_blank"
              rel="noreferrer noopener"
              className="font-medium text-brand hover:underline"
            >
              How to fix this →
            </a>
          </div>
        </div>
      </details>
    </li>
  );
}
