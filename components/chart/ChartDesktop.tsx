"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useMotion } from "@/components/motion/MotionProvider";
import { glideTo } from "@/lib/motion";
import { useRouteDraw } from "./useRouteDraw";
import type { ChartHazard, ChartPoint } from "./types";

type ChartDesktopProps = {
  points: ChartPoint[];
  hazards: ChartHazard[];
  unitsPerCosine: number;
};

function plateRoman(point: ChartPoint) {
  return ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"][point.plate ?? 0] ?? "";
}

function isTabletTapSurface() {
  return window.matchMedia("(min-width: 768px) and (max-width: 1023px) and (pointer: coarse)")
    .matches;
}

export function ChartDesktop({ points, hazards, unitsPerCosine }: ChartDesktopProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const { lenis } = useMotion();
  const activePoint = points.find((point) => point.slug === activeSlug);
  const routePath = useMemo(
    () => points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" "),
    [points],
  );

  useRouteDraw(surface, { hazardLabels: true });

  useEffect(() => {
    if (!activeSlug) {
      return;
    }

    const close = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest(".chart-desktop")) {
        setActiveSlug(null);
      }
    };

    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [activeSlug]);

  return (
    <div
      ref={surface}
      className="chart-desktop"
      data-testid="chart-desktop"
      onMouseLeave={() => {
        // Hover dismissal is fine-pointer only; on tablet the tap-toggle
        // contract (first tap opens, outside tap closes) must keep the
        // tooltip up after synthetic mouse events.
        if (!isTabletTapSurface()) {
          setActiveSlug(null);
        }
      }}
    >
      <svg viewBox="0 0 1200 800" role="group" aria-label="Engraved chart of latent space; specimen index follows">
        <defs>
          <pattern id="chart-waves" width="32" height="20" patternUnits="userSpaceOnUse">
            <path d="M2 10h8M18 5h10M17 16h8" stroke="var(--ink-200)" strokeWidth=".8" opacity=".75" />
          </pattern>
          <pattern id="chart-stipple" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".8" fill="var(--ink-200)" />
            <circle cx="8" cy="6" r=".7" fill="var(--ink-200)" />
            <circle cx="5" cy="10" r=".6" fill="var(--ink-200)" />
          </pattern>
          <mask id="chart-route-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="800">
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

        <g id="water">
          <rect width="1200" height="800" fill="url(#chart-waves)" />
        </g>

        <g id="graticule" className="chart-graticule" aria-hidden="true">
          {Array.from({ length: 11 }, (_, index) => (
            <line key={`v-${index}`} x1={100 + index * 100} y1="80" x2={100 + index * 100} y2="720" />
          ))}
          {Array.from({ length: 7 }, (_, index) => (
            <line key={`h-${index}`} x1="60" y1={100 + index * 100} x2="1140" y2={100 + index * 100} />
          ))}
        </g>

        <g id="hazards">
          {hazards.map((hazard) => (
            <g key={hazard.id}>
              <ellipse
                cx={hazard.x}
                cy={hazard.y}
                rx={hazard.rx}
                ry={hazard.ry}
                fill="url(#chart-stipple)"
                stroke="var(--ink-200)"
                strokeWidth="1"
              />
              <text
                x={hazard.x + (hazard.labelDx ?? 0)}
                y={hazard.y + 4 + (hazard.labelDy ?? 0)}
                textAnchor="middle"
                className="chart-hazard-label"
              >
                {hazard.label}
              </text>
              {hazard.id === "here-be-dragons" ? (
                <image
                  href="/engravings/motifs/serpent.svg"
                  x={hazard.x - 68}
                  y={hazard.y - 86}
                  width="136"
                  height="84"
                  opacity=".82"
                />
              ) : null}
            </g>
          ))}
        </g>

        <g id="route" mask="url(#chart-route-mask)">
          <path className="chart-route" d={routePath} />
          {points.map((point) => (
            <circle key={point.slug} cx={point.x} cy={point.y} r="3.5" className="chart-route__mark" />
          ))}
        </g>

        <g id="islands">
          {points.map((point, index) => {
            const scale = point.kind === "islet" ? 0.62 : 0.82;
            const width = 158 * scale;
            const height = 108 * scale;
            const labelY = point.y + height / 2 + 20;
            const island = (
              <>
                <rect
                  className="chart-island__hitbox"
                  x={point.x - width / 2 - 14}
                  y={point.y - height / 2 - 16}
                  width={width + 28}
                  height={height + 60}
                />
                <image
                  href={point.shape}
                  x={point.x - width / 2}
                  y={point.y - height / 2}
                  width={width}
                  height={height}
                  preserveAspectRatio="xMidYMid meet"
                />
                <text x={point.x} y={labelY} textAnchor="middle" className="chart-island__name">
                  {point.title}
                </text>
                {point.binomial ? (
                  <text x={point.x} y={labelY + 18} textAnchor="middle" className="chart-island__binomial">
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
                onMouseEnter={() => setActiveSlug(point.slug)}
                onFocus={() => setActiveSlug(point.slug)}
                onBlur={(event) => {
                  if ((event.relatedTarget as Element | null)?.closest(".chart-tooltip")) {
                    return;
                  }
                  setActiveSlug((current) => (current === point.slug ? null : current));
                }}
                onClick={(event) => {
                  if (isTabletTapSurface() && activeSlug !== point.slug) {
                    event.preventDefault();
                    setActiveSlug(point.slug);
                    return;
                  }
                  // SPEC 6.2: click/Enter glides to the plate (1.1s,
                  // power3.inOut) when Lenis is active; native jump otherwise.
                  const section = point.href?.startsWith("#")
                    ? document.getElementById(point.href.slice(1))
                    : null;
                  if (lenis && section) {
                    event.preventDefault();
                    glideTo(lenis, section.offsetTop);
                    history.pushState(null, "", point.href);
                  }
                }}
              >
                {island}
              </a>
            ) : (
              <g key={point.slug} className="chart-island chart-island--islet" aria-label={point.title}>
                {island}
              </g>
            );
          })}
        </g>

        <g id="furniture">
          <g transform="translate(82 575) scale(.48)" aria-hidden="true">
            <image href="/engravings/motifs/compass-rose.svg" width="280" height="280" />
          </g>
          {/* Upper-right per SPEC 6.2, raised into the chart margin so it
              clears the RoomShare island (surveyed to x≈802, y≈140) and the
              Hallucination Shoals label. */}
          <g className="chart-cartouche" transform="translate(874 24)">
            <rect width="310" height="104" />
            <text x="155" y="38" textAnchor="middle" className="chart-cartouche__title">
              A CHART OF LATENT SPACE
            </text>
            <text x="155" y="68" textAnchor="middle" className="chart-cartouche__sub">
              surveyed from embeddings · MMXXVI
            </text>
          </g>
          {/* Lower-right water: the Capital One island's caption occupies
              x≈725–1055 at y≈674–692, so the scale sits below the graticule
              in the bottom margin instead. */}
          <g className="chart-scale" transform="translate(560 726)">
            <text x="0" y="0">COSINE DISTANCE</text>
            <line x1="0" y1="20" x2={Math.min(260, unitsPerCosine * 0.5)} y2="20" />
            <path d={`M0 14v12M${Math.min(260, unitsPerCosine * 0.25)} 14v12M${Math.min(260, unitsPerCosine * 0.5)} 14v12`} />
            <text x="0" y="44">0 — 0.25 — 0.5</text>
          </g>
        </g>
      </svg>

      {activePoint ? (
        <div
          className={`paper-card chart-tooltip ${activePoint.y < 230 ? "chart-tooltip--below" : ""}`}
          style={
            {
              "--tt-x": `${(activePoint.x / 1200) * 100}%`,
              top: `${(activePoint.y / 800) * 100}%`,
            } as CSSProperties
          }
        >
          <p className="small-caps">{activePoint.title}</p>
          {activePoint.binomial ? <p className="chart-tooltip__binomial">{activePoint.binomial}</p> : null}
          <p>{activePoint.oneLiner}</p>
          {activePoint.href ? (
            <a className="ink-link" href={activePoint.href}>
              View Plate {plateRoman(activePoint)} →
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
