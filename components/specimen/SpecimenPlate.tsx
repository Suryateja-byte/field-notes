import Link from "next/link";
import { CountUp, InkLink, PlateNumber, SmallCaps } from "@/components/primitives";
import type { SpecimenDocument } from "@/lib/content";
import { ExplodedDiagram } from "./ExplodedDiagram";

type SpecimenPlateProps = {
  specimen: SpecimenDocument;
  alias?: string;
  mirror?: boolean;
};

function isRealHref(href: string | undefined) {
  return Boolean(href && !href.includes("[FILL]"));
}

export function SpecimenPlate({ specimen, alias, mirror = false }: SpecimenPlateProps) {
  const { frontmatter } = specimen;
  const diagram = frontmatter.diagram;

  if (!diagram) {
    return null;
  }

  return (
    <section
      id={`plate-${["", "i", "ii", "iii", "iv", "v", "vi"][frontmatter.plate]}`}
      className={`journal-plate specimen-plate ${mirror ? "specimen-plate--mirror" : ""}`.trim()}
      aria-labelledby={`${frontmatter.slug}-title`}
      data-testid={`specimen-${frontmatter.slug}`}
    >
      {alias ? <span id={alias} className="anchor-alias" /> : null}
      <div className="specimen-plate__pin" data-testid="specimen-pin">
        <div className="specimen-plate__diagram">
          <ExplodedDiagram title={frontmatter.title} diagram={diagram} anatomy={frontmatter.anatomy} />
        </div>
        <div className="specimen-plate__text">
          <PlateNumber plate={frontmatter.plate as 3 | 4 | 5} label="SPECIMEN" />
          <div>
            <h2 id={`${frontmatter.slug}-title`}>{frontmatter.title}</h2>
            <p className="specimen-plate__binomial">{frontmatter.binomial}</p>
          </div>

          <div>
            <SmallCaps as="h3">OBSERVED HABITAT</SmallCaps>
            <p className="specimen-plate__habitat">{frontmatter.habitat.join(" · ")}</p>
          </div>

          <div>
            <SmallCaps as="h3">ANATOMY</SmallCaps>
            <div className="specimen-plate__anatomy">
              {frontmatter.anatomy.map((item) => (
                <p key={item.key}>
                  <span>{item.key}</span> — {item.system} · <em>{item.part}</em>
                </p>
              ))}
            </div>
          </div>

          <div>
            <SmallCaps as="h3">FIELD MEASUREMENTS</SmallCaps>
            <div className="specimen-plate__measurements">
              {frontmatter.measurements.map((measurement) => (
                <CountUp
                  key={measurement.label}
                  label={measurement.label}
                  value={measurement.value}
                  unit={measurement.unit}
                />
              ))}
            </div>
          </div>

          <div className="specimen-plate__notes">
            <p>[FILL — specimen notes from the owner]</p>
            <p>[FILL — production result or failure-mode note]</p>
          </div>

          <div className="specimen-plate__actions">
            <Link className="button button--primary" href={`/specimens/${frontmatter.slug}`}>
              Open the full plate
            </Link>
            {isRealHref(frontmatter.links.source) ? (
              <InkLink href={frontmatter.links.source ?? ""}>Inspect the source</InkLink>
            ) : null}
            {isRealHref(frontmatter.links.live) ? (
              <InkLink href={frontmatter.links.live ?? ""}>Visit the habitat</InkLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
