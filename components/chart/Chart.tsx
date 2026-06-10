import mapData from "@/data/map-coords.json";
import { hazards } from "@/content/chart-config";
import { InkLink, PlateNumber, SmallCaps } from "@/components/primitives";
import { ChartDesktop } from "./ChartDesktop";
import { ChartStrip } from "./ChartStrip";
import { ChartSurveyNote } from "./ChartSurveyNote";
import type { ChartMapData, ChartPoint } from "./types";

const chartData = mapData as ChartMapData;

export function Chart() {
  const points = chartData.points as ChartPoint[];

  return (
    <section id="plate-ii" className="journal-plate chart-plate" aria-labelledby="plate-ii-title">
      <span id="chart" className="anchor-alias" />
      <PlateNumber plate={2} label="THE CHART" />
      <div className="chart-plate__intro">
        <SmallCaps as="p">A CHART OF LATENT SPACE</SmallCaps>
        <h2 id="plate-ii-title">A CHART OF LATENT SPACE</h2>
        <p>Each island is placed by the embedding of its own description. The distances are real.</p>
      </div>

      <div className="chart-plate__surface">
        <ChartDesktop points={points} hazards={[...hazards]} unitsPerCosine={chartData.unitsPerCosine} />
        <ChartStrip points={points} />
      </div>

      <div className="chart-plate__caption">
        <p>Each island is placed by the embedding of its own description. The distances are real.</p>
        <ChartSurveyNote />
      </div>

      <div className="chart-index" aria-labelledby="chart-index-heading">
        <SmallCaps as="h3" id="chart-index-heading">
          Index of specimens
        </SmallCaps>
        <ul className="chart-index__list">
          {points.map((point) => (
            <li key={point.slug}>
              {point.href ? (
                <InkLink href={point.href}>
                  {point.title}
                  {point.binomial ? ` · ${point.binomial}` : ""}
                </InkLink>
              ) : (
                <span>
                  {point.title}
                  <span className="chart-index__islet"> · chart islet</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
