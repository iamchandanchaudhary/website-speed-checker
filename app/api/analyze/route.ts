import type { NextRequest } from "next/server";

import { getCachedReport, setCachedReport } from "@/lib/cache";
import { PsiError, normalizeUrl, parseStrategy, runPageSpeed } from "@/lib/psi";
import { checkRateLimit, clientIdFromHeaders } from "@/lib/rate-limit";

/**
 * GET /api/analyze?url=<site>&strategy=mobile|desktop
 *
 * Proxies Google PageSpeed Insights so the API key stays server-side, and
 * returns the normalized `SpeedReport` the UI renders.
 */

// A cold Lighthouse run on a slow origin regularly passes 60s.
export const maxDuration = 120;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  let url: string;
  try {
    url = normalizeUrl(searchParams.get("url") ?? "");
  } catch (error) {
    return errorResponse(error);
  }

  const strategy = parseStrategy(searchParams.get("strategy"));

  // `fresh=1` backs the "Re-run" button, which must not replay a cached run.
  if (searchParams.get("fresh") !== "1") {
    const cached = getCachedReport(url, strategy);
    if (cached) {
      return Response.json(cached, { headers: noStore });
    }
  }

  const limit = checkRateLimit(clientIdFromHeaders(request.headers));
  if (!limit.allowed) {
    return Response.json(
      {
        error: `Too many analyses from this network. Try again in ${limit.retryAfter}s.`,
      },
      {
        status: 429,
        headers: { ...noStore, "Retry-After": String(limit.retryAfter) },
      },
    );
  }

  try {
    const report = await runPageSpeed(url, strategy);
    setCachedReport(url, strategy, report);
    return Response.json(report, { headers: noStore });
  } catch (error) {
    return errorResponse(error);
  }
}

const noStore = { "Cache-Control": "no-store" };

function errorResponse(error: unknown): Response {
  if (error instanceof PsiError) {
    return Response.json(
      { error: error.message, detail: error.detail },
      { status: error.status, headers: noStore },
    );
  }

  console.error("[analyze] unexpected failure", error);
  return Response.json(
    { error: "Something went wrong while running the analysis." },
    { status: 500, headers: noStore },
  );
}
