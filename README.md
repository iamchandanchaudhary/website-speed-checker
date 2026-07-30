# Website Speed Checker

A free website performance platform built on the Google PageSpeed Insights API.
Enter any public URL and get a full Lighthouse report: Core Web Vitals from real
Chrome users, lab metrics from a controlled run, category scores, and a
prioritised list of what to fix.

Built with Next.js 16 (App Router, Turbopack), React 19 and Tailwind CSS v4.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

A PageSpeed Insights API key is read from `.env`:

```
Page_Speed_API="your-key-here"
```

`PAGESPEED_API_KEY` is accepted as an alternative name. The key is only ever
read on the server. Without a key the upstream API still works but is rate
limited aggressively, so one is strongly recommended.

Get a key from the [PageSpeed Insights API console](https://developers.google.com/speed/docs/insights/v5/get-started).

## How it works

The browser never talks to Google directly. `GET /api/analyze?url=…&strategy=…`
proxies the request so the key stays server-side, then normalizes the ~1 MB
Lighthouse payload down to the ~12 KB `SpeedReport` the UI actually renders.

```
app/
  page.tsx              Landing page — static, with the checker as a client island
  api/analyze/route.ts  PageSpeed proxy: validation, rate limit, cache
lib/
  psi.ts                PageSpeed client + payload normalizer
  types.ts              SpeedReport and friends (client-safe)
  format.ts             Formatting + rating-to-class maps
  cache.ts              10-minute in-memory report cache
  rate-limit.ts         Per-IP fixed-window limiter
  history.ts            Recent checks (localStorage external store)
components/             Report UI — gauges, metric panels, audit lists
```

### Notable behaviour

- **Shareable results.** The address bar tracks `?url=` and `?strategy=`; opening
  such a link re-runs and renders the report automatically.
- **Per-strategy caching.** Mobile and desktop results are cached client-side, so
  switching tabs after both have run is instant and costs no quota.
- **Server-side caching.** Identical checks within 10 minutes are served from
  memory. The "Re-run" button bypasses it with `fresh=1`.
- **Rate limiting.** 12 analyses per minute per client IP, to protect the API
  quota. Both the cache and the limiter are process-local — replace them with a
  shared store if you run more than one instance.

### A note on Lighthouse versions

The API currently returns Lighthouse 13, which replaced the old "opportunities"
audit group with **insights** and moved estimated savings from
`details.overallSavingsMs` into a per-metric `metricSavings` map. `lib/psi.ts`
reads both shapes, so it keeps working across that change.

## Scripts

```bash
npm run dev     # Turbopack dev server
npm run build   # production build
npm start       # serve the production build
npm run lint    # ESLint
npx tsc --noEmit
```
