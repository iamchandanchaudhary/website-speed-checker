import type { Screenshot, Strategy } from "@/lib/types";
import { Card, CardHeader } from "./ui";
import { DesktopIcon, MobileIcon } from "./icons";

export function ScreenshotCard({
  screenshot,
  strategy,
}: {
  screenshot: Screenshot;
  strategy: Strategy;
}) {
  const Icon = strategy === "mobile" ? MobileIcon : DesktopIcon;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        icon={<Icon className="size-4" />}
        title="What the page looked like"
        description="Captured at the end of the Lighthouse run."
      />
      <div className="flex flex-1 items-start justify-center bg-elevated/50 p-5">
        <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
          <img
            src={screenshot.data}
            alt={`Screenshot of the analysed page as rendered on ${strategy}`}
            width={screenshot.width ?? undefined}
            height={screenshot.height ?? undefined}
            className="block h-auto w-full max-w-70"
          />
        </div>
      </div>
    </Card>
  );
}
