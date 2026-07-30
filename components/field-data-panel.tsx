import type { FieldData, FieldMetric } from "@/lib/types";
import {
  RATING_FILL,
  RATING_PILL,
  RATING_TEXT,
  RATING_LABEL,
  formatPercent,
  hostnameOf,
} from "@/lib/format";
import { Card, CardHeader, Pill } from "./ui";
import { UsersIcon } from "./icons";

/**
 * Chrome UX Report data — what real visitors actually experienced over the
 * last 28 days. This is the data Google uses for ranking, so it leads the
 * report even though the lab run is what most people come for.
 */
export function FieldDataPanel({
  fieldData,
  url,
}: {
  fieldData: FieldData;
  url: string;
}) {
  const coreVitals = fieldData.metrics.filter((m) => m.coreWebVital);
  const other = fieldData.metrics.filter((m) => !m.coreWebVital);
  const passes = coreVitals.every((m) => m.rating === "good");

  return (
    <Card>
      <CardHeader
        icon={<UsersIcon className="size-4" />}
        title="Real-user data (Core Web Vitals)"
        description={
          fieldData.source === "page"
            ? "Measured from real Chrome visitors to this exact page over the last 28 days."
            : `Not enough traffic for this page, so this shows all of ${hostnameOf(url)} over the last 28 days.`
        }
        aside={
          <Pill className={RATING_PILL[passes ? "good" : "poor"]}>
            {passes ? "Passes the assessment" : "Fails the assessment"}
          </Pill>
        }
      />

      <div className="grid gap-px bg-line sm:grid-cols-3">
        {coreVitals.map((metric) => (
          <FieldMetricCell key={metric.id} metric={metric} emphasis />
        ))}
      </div>

      {other.length ? (
        <div className="grid gap-px border-t border-line bg-line sm:grid-cols-2">
          {other.map((metric) => (
            <FieldMetricCell key={metric.id} metric={metric} />
          ))}
        </div>
      ) : null}
    </Card>
  );
}

function FieldMetricCell({
  metric,
  emphasis = false,
}: {
  metric: FieldMetric;
  emphasis?: boolean;
}) {
  return (
    <div className="bg-surface px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-medium text-muted">
          {metric.label}
          <span className="ml-1.5 text-[11px] text-faint">{metric.acronym}</span>
        </span>
        <span
          className={`font-semibold tabular-nums ${RATING_TEXT[metric.rating]} ${
            emphasis ? "text-2xl" : "text-lg"
          }`}
        >
          {metric.displayValue}
        </span>
      </div>

      <DistributionBar metric={metric} />

      <div className="mt-2 flex items-center justify-between text-[11px]">
        <span className={RATING_TEXT[metric.rating]}>
          {RATING_LABEL[metric.rating]}
        </span>
        <span className="text-faint">
          {metric.distribution.length
            ? `${formatPercent(metric.distribution[0]?.proportion ?? 0)} of visits are good`
            : ""}
        </span>
      </div>
    </div>
  );
}

function DistributionBar({ metric }: { metric: FieldMetric }) {
  if (!metric.distribution.length) return null;

  return (
    <div className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full">
      {metric.distribution.map((bucket) => (
        <div
          key={bucket.rating}
          className={`${RATING_FILL[bucket.rating]} first:rounded-l-full last:rounded-r-full`}
          style={{ width: `${Math.max(bucket.proportion * 100, 0)}%` }}
          title={`${RATING_LABEL[bucket.rating]}: ${formatPercent(bucket.proportion)}`}
        />
      ))}
    </div>
  );
}
