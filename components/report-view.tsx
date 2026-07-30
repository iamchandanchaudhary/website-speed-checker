"use client";

import type { SpeedReport } from "@/lib/types";
import { AuditPanel } from "./audit-panel";
import { FieldDataPanel } from "./field-data-panel";
import { LabMetricsPanel } from "./lab-metrics-panel";
import { ScoreSummary } from "./score-summary";
import { ScreenshotCard } from "./screenshot-card";
import { Card } from "./ui";
import { AlertIcon, BoltIcon, UsersIcon } from "./icons";

export function ReportView({
  report,
  onRerun,
  isRerunning,
}: {
  report: SpeedReport;
  onRerun: () => void;
  isRerunning: boolean;
}) {
  return (
    <div className="flex flex-col gap-5 animate-rise">
      <ScoreSummary report={report} onRerun={onRerun} isRerunning={isRerunning} />

      {report.warnings.map((warning) => (
        <Card
          key={warning}
          className="flex items-start gap-3 border-average/30 bg-average/5 px-5 py-4"
        >
          <AlertIcon className="mt-0.5 size-4 shrink-0 text-average" />
          <div>
            <p className="text-[14px] font-medium">This run was incomplete</p>
            <p className="mt-1 max-w-prose text-[13px] leading-relaxed text-muted">
              {warning}
            </p>
          </div>
        </Card>
      ))}

      {report.fieldData ? (
        <FieldDataPanel fieldData={report.fieldData} url={report.finalUrl} />
      ) : (
        <Card className="flex items-start gap-3 px-5 py-4">
          <UsersIcon className="mt-0.5 size-4 shrink-0 text-faint" />
          <p className="text-[13px] leading-relaxed text-muted">
            <span className="font-medium text-fg">No real-user data yet.</span>{" "}
            The Chrome UX Report doesn&apos;t have enough traffic for this URL or
            its origin, so only lab results are shown below.
          </p>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className={report.screenshot ? "lg:col-span-2" : "lg:col-span-3"}>
          <LabMetricsPanel metrics={report.labMetrics} />
        </div>
        {report.screenshot ? (
          <ScreenshotCard
            screenshot={report.screenshot}
            strategy={report.strategy}
          />
        ) : null}
      </div>

      <AuditPanel
        icon={<BoltIcon className="size-4" />}
        title="Opportunities"
        description="Lighthouse's prioritised fixes. Each badge shows the metric a fix would move and by roughly how much — these are models, not promises."
        audits={report.opportunities}
        emptyMessage="No load-time opportunities found — nothing here would measurably speed the page up."
      />

      <AuditPanel
        icon={<AlertIcon className="size-4" />}
        title="Diagnostics"
        description="More detail about how this page performs. These don't have a direct time saving, but they explain the numbers above."
        audits={report.diagnostics}
        emptyMessage="No diagnostic issues found."
      />
    </div>
  );
}
