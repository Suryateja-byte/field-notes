"use client";

import { useRef } from "react";
import { useRouteDraw } from "./useRouteDraw";
import type { ChartPoint } from "./types";

type ChartStripProps = {
  points: ChartPoint[];
};

export function ChartStrip({ points }: ChartStripProps) {
  const surface = useRef<HTMLDivElement>(null);
  const stripPoints = points.map((point, index) => ({
    ...point,
    stripX: index % 2 === 0 ? 126 : 266,
    stripY: 132 + index * 190,
  }));
  const routePath = stripPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} 195 ${point.stripY}`)
    .join(" ");

  useRouteDraw(surface);

  return (
    <div ref={surface} className="chart-strip" data-testid="chart-strip">
      <svg viewBox="0 0 390 1560" role="group" aria-label="Strip map of latent space; specimen index follows">
        <defs>
          <pattern id="strip-waves" width="28" height="18" patternUnits="userSpaceOnUse">
            <path d="M2 10h8M16 5h10M17 15h7" stroke="var(--ink-200)" strokeWidth="1" opacity=".75" />
          </pattern>
          <mask id="strip-route-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="1560">
            <path
              className="chart-route-draw"
              d={routePath}
              fill="none"
              stroke="#fff"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
        <rect width="390" height="1560" fill="url(#strip-waves)" />
        <path className="chart-route" d={routePath} mask="url(#strip-route-mask)" />
        {stripPoints.map((point, index) => {
          const island = (
            <>
              <rect
                className="chart-island__hitbox"
                x={point.stripX - 34}
                y={point.stripY - 34}
                width="68"
                height="68"
                rx="0"
              />
              <image
                href={point.shape}
                x={point.stripX - 40}
                y={point.stripY - 28}
                width="80"
                height="55"
                preserveAspectRatio="xMidYMid meet"
              />
              <text
                x={point.stripX}
                y={point.stripY + 54}
                textAnchor="middle"
                className="chart-island__name"
              >
                {point.title}
              </text>
              {point.binomial ? (
                <text
                  x={point.stripX}
                  y={point.stripY + 73}
                  textAnchor="middle"
                  className="chart-island__binomial"
                >
                  {point.binomial}
                </text>
              ) : null}
            </>
          );

          return point.href ? (
            <a
              key={point.slug}
              href={point.href}
              className="chart-island-link"
              aria-label={`${point.title} chart island`}
              data-chart-island-link="true"
              data-route-index={index}
            >
              {island}
            </a>
          ) : (
            <g key={point.slug} className="chart-island chart-island--islet" aria-label={point.title}>
              {island}
            </g>
          );
        })}
        <g transform="translate(28 24) scale(.28)" aria-hidden="true">
          <image href="/engravings/motifs/compass-rose.svg" width="280" height="280" />
        </g>
        <g className="chart-scale" transform="translate(74 1486)">
          <text x="0" y="0">COSINE DISTANCE</text>
          <line x1="0" y1="18" x2="240" y2="18" />
          <path d="M0 12v12M120 12v12M240 12v12" />
          <text x="0" y="40">0 — 0.25 — 0.5</text>
        </g>
      </svg>
    </div>
  );
}
