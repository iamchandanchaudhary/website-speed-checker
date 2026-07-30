import { Suspense } from "react";

import { SpeedChecker } from "@/components/speed-checker";
import {
  BeakerIcon,
  BoltIcon,
  CheckIcon,
  GaugeIcon,
  UsersIcon,
} from "@/components/icons";
import { Card } from "@/components/ui";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-backdrop" aria-hidden />

        <div className="relative mx-auto max-w-4xl px-4 pb-4 pt-14 text-center sm:px-6 sm:pt-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[12px] font-medium text-muted">
            <GaugeIcon className="size-3.5 text-[#6b55fa]" />
            Website Speed Checker
          </span>

          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            How fast is your website, <span className="text-[#6b55fa]">really?</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-pretty text-[16px] leading-relaxed text-muted sm:text-[17px]">
            Run a full Lighthouse audit on any public URL. You&apos;ll get Core
            Web Vitals from real visitors, lab metrics from a controlled run, and
            a prioritised list of what to fix first — in under a minute, free, no
            signup.
          </p>
        </div>
      </section>

      <div className="relative mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <Suspense fallback={<CheckerSkeleton />}>
          <SpeedChecker />
        </Suspense>
      </div>

      <section id="how-it-works" className="scroll-mt-20 border-t border-line bg-surface/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <SectionIntro
            eyebrow="How it works"
            title="Two kinds of data, one report"
            body="Speed tools disagree because they measure different things. This report shows both sources side by side so you can tell a real problem from a noisy measurement."
          />

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <Card className="p-6">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#6b55fa]/10 text-[#6b55fa]">
                <UsersIcon className="size-5" />
              </span>
              <h3 className="mt-4 text-[16px] font-semibold tracking-tight">
                Field data — what your visitors felt
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                Pulled from the Chrome UX Report: anonymised measurements from
                real Chrome users over the last 28 days. It&apos;s the data
                Google uses to assess Core Web Vitals, so it&apos;s the number
                that matters for search. It only exists once a page gets enough
                traffic.
              </p>
            </Card>

            <Card className="p-6">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#6b55fa]/10 text-[#6b55fa]">
                <BeakerIcon className="size-5" />
              </span>
              <h3 className="mt-4 text-[16px] font-semibold tracking-tight">
                Lab data — a controlled, repeatable run
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                Lighthouse loads your page in a headless Chrome on emulated
                hardware with a throttled network. Every run uses identical
                conditions, which makes it the right tool for checking whether a
                change actually helped.
              </p>
            </Card>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-3">
            {STEPS.map((item) => (
              <li key={item.step} className="rounded-2xl border border-line bg-surface p-5">
                <span className="flex size-7 items-center justify-center rounded-full bg-fg text-[12px] font-semibold text-canvas">
                  {item.step}
                </span>
                <h4 className="mt-3 text-[14px] font-semibold">{item.title}</h4>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="metrics" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <SectionIntro
            eyebrow="Metrics"
            title="What each number actually means"
            body="Core Web Vitals come first — they're the three metrics Google uses as a ranking signal. The rest explain how you got there."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {METRIC_GUIDE.map((metric) => (
              <Card key={metric.acronym} className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[14px] font-semibold tracking-tight">
                    {metric.name}
                  </h3>
                  <span className="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-faint ring-1 ring-line">
                    {metric.acronym}
                  </span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">
                  {metric.body}
                </p>
                <p className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-good">
                  <CheckIcon className="size-3.5" />
                  Good: {metric.threshold}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/** Matches the resting height of the URL form so the hero doesn't jump. */
function CheckerSkeleton() {
  return (
    <div className="h-15.5 animate-shimmer rounded-2xl border border-line bg-surface shadow-[0_8px_30px_rgba(16,24,40,0.06)]" />
  );
}

function SectionIntro({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="max-w-2xl">
      <span className="text-[12px] font-medium uppercase tracking-wide text-[#6b55fa]">
        {eyebrow}
      </span>
      <h2 className="mt-2 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-pretty text-[15px] leading-relaxed text-muted">{body}</p>
    </div>
  );
}

const STEPS = [
  {
    step: "1",
    title: "Paste a URL",
    body: "Any public page. Pick mobile or desktop — Google ranks on mobile, so start there.",
  },
  {
    step: "2",
    title: "We run Lighthouse",
    body: "Google's servers load the page, throttle it, and score around 50 audits.",
  },
  {
    step: "3",
    title: "Fix the top items",
    body: "Opportunities are sorted by estimated time saved. Start at the top and re-run.",
  },
];

const METRIC_GUIDE = [
  {
    name: "Largest Contentful Paint",
    acronym: "LCP",
    threshold: "under 2.5s",
    body: "How long until the biggest thing on screen — usually a hero image or headline — has rendered. This is the metric visitors experience as 'the page loaded'.",
  },
  {
    name: "Interaction to Next Paint",
    acronym: "INP",
    threshold: "under 200ms",
    body: "How quickly the page responds when someone taps or clicks. High INP almost always means too much JavaScript running on the main thread.",
  },
  {
    name: "Cumulative Layout Shift",
    acronym: "CLS",
    threshold: "under 0.1",
    body: "How much the layout jumps while loading. Caused by images without dimensions, late-loading fonts, and ads injected above existing content.",
  },
  {
    name: "First Contentful Paint",
    acronym: "FCP",
    threshold: "under 1.8s",
    body: "When the first text or image appears. It tells the visitor something is happening, even if the page isn't finished.",
  },
  {
    name: "Total Blocking Time",
    acronym: "TBT",
    threshold: "under 200ms",
    body: "How long the main thread was blocked and unable to respond during load. It's the lab stand-in for INP, and the single best predictor of a sluggish-feeling page.",
  },
  {
    name: "Time to First Byte",
    acronym: "TTFB",
    threshold: "under 800ms",
    body: "How long your server took to start responding. Slow TTFB delays everything after it, so fix this before optimising anything on the front end.",
  },
];
