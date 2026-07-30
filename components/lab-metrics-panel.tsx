import type { LabMetric } from "@/lib/types";
import { RATING_FILL, RATING_TEXT, ratingFromScore } from "@/lib/format";
import { Card, CardHeader } from "./ui";
import { BeakerIcon } from "./icons";

/**
 * Lighthouse lab metrics — a single controlled run on emulated hardware.
 * Reproducible, unlike field data, which is why it's the one you optimise
 * against while making changes.
 */
export function LabMetricsPanel({ metrics }: { metrics: LabMetric[] }) {
  return (
    <Card className="h-full">
      <CardHeader
        icon={<BeakerIcon className="size-4" />}
        title="Lab metrics"
        description="A single simulated load on throttled hardware and network. Use these to compare before and after a change."
      />
      {metrics.length === 0 ? (
        <p className="px-5 py-6 text-[13px] text-muted">
          Lighthouse could not measure any lab metrics on this run.
        </p>
      ) : (
        <div className="grid gap-px bg-line sm:grid-cols-2">
          {metrics.map((metric) => (
            <MetricCell key={metric.id} metric={metric} />
          ))}
        </div>
      )}
    </Card>
  );
}

function MetricCell({ metric }: { metric: LabMetric }) {
  const rating = ratingFromScore(metric.score);

  return (
    <div className="group bg-surface px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`size-2 shrink-0 rounded-full ${RATING_FILL[rating]}`} />
            <span className="truncate text-[13px] font-medium text-muted">
              {metric.label}
            </span>
          </div>
          <span className="mt-0.5 block pl-4 text-[11px] text-faint">
            {metric.acronym}
            {metric.weighted ? " · scored" : " · diagnostic"}
          </span>
        </div>
        <span
          className={`shrink-0 text-xl font-semibold tabular-nums ${RATING_TEXT[rating]}`}
        >
          {metric.displayValue}
        </span>
      </div>

      <p className="mt-2.5 line-clamp-2 pl-4 text-[12px] leading-relaxed text-faint transition-[line-clamp] group-hover:line-clamp-none">
        {metric.description}
      </p>
    </div>
  );
}
