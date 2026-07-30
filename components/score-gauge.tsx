"use client";

import { useEffect, useState } from "react";

import { RATING_STROKE, RATING_TEXT, formatScore, ratingFromScore } from "@/lib/format";

interface ScoreGaugeProps {
  score: number | null;
  size?: number;
  strokeWidth?: number;
  /** Rendered under the number, inside the ring's bounding box. */
  caption?: string;
}

/**
 * Lighthouse-style circular score gauge. The arc animates from empty on mount
 * so a fresh result reads as "just measured" rather than static.
 */
export function ScoreGauge({
  score,
  size = 160,
  strokeWidth = 10,
  caption,
}: ScoreGaugeProps) {
  const [progress, setProgress] = useState(0);
  const rating = ratingFromScore(score);
  const target = score ?? 0;

  useEffect(() => {
    // Two frames: one to mount at 0, one to transition to the real value.
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => setProgress(target)),
    );
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${caption ?? "Score"}: ${
        score === null ? "not available" : `${formatScore(score)} out of 100`
      }`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={`${RATING_STROKE[rating]} opacity-15`}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className={`${RATING_STROKE[rating]} transition-[stroke-dashoffset] duration-1000 ease-out`}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-semibold tabular-nums ${RATING_TEXT[rating]}`}
          style={{ fontSize: size * 0.3, lineHeight: 1 }}
        >
          {formatScore(score)}
        </span>
        {caption ? (
          <span
            className="mt-1 text-center font-medium text-muted"
            style={{ fontSize: Math.max(10, size * 0.085) }}
          >
            {caption}
          </span>
        ) : null}
      </div>
    </div>
  );
}
