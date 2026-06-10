import Link from "next/link";
import { notFound } from "next/navigation";
import { InkLink, PaperCard, PlateNumber, SmallCaps } from "@/components/primitives";
import { getPublicSpecimens, getSpecimen } from "@/lib/content";

type SpecimenPageProps = {
  params: Promise<{ slug: string }>;
};

function isRealHref(href: string | undefined) {
  return Boolean(href && !href.includes("[FILL]"));
}

function bodySections(body: string) {
  return body
    .split(/^#\s+/m)
    .filter(Boolean)
    .map((section) => {
      const [heading = "Notes", ...rest] = section.split("\n");
      return {
        heading: heading.trim(),
        text: rest.join("\n").trim() || "[FILL]",
      };
    });
}

export function generateStaticParams() {
  return getPublicSpecimens().map((specimen) => ({
    slug: specimen.frontmatter.slug,
  }));
}

export async function generateMetadata({ params }: SpecimenPageProps) {
  const { slug } = await params;
  const specimen = getSpecimen(slug);

  if (!specimen || specimen.frontmatter.plate > 5) {
    return {};
  }

  return {
    title: `${specimen.frontmatter.title} — Field Notes from Latent Space`,
    description: specimen.frontmatter.oneLiner,
  };
}

export default async function SpecimenPage({ params }: SpecimenPageProps) {
  const { slug } = await params;
  const specimen = getSpecimen(slug);

  if (!specimen || specimen.frontmatter.plate > 5) {
    notFound();
  }

  const { frontmatter } = specimen;
  const sections = bodySections(specimen.body);
  const specimenJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: frontmatter.title,
    description: frontmatter.oneLiner,
    isPartOf: {
      "@type": "CreativeWork",
      name: "Field Notes from Latent Space",
    },
  };

  return (
    <main className="journal-main specimen-detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(specimenJsonLd) }}
      />
      <article className="journal-plate specimen-detail__article" aria-labelledby="specimen-detail-title">
        <PlateNumber plate={frontmatter.plate as 3 | 4 | 5} label="FULL PLATE" />
        <div className="specimen-detail__header">
          <p className="small-caps">SPECIMEN</p>
          <h1 id="specimen-detail-title">{frontmatter.title}</h1>
          <p className="specimen-plate__binomial">{frontmatter.binomial}</p>
          <p>{frontmatter.oneLiner}</p>
        </div>

        <div className="specimen-detail__grid">
          <PaperCard>
            <SmallCaps as="h2">OBSERVED HABITAT</SmallCaps>
            <p className="specimen-plate__habitat">{frontmatter.habitat.join(" · ")}</p>
          </PaperCard>
          <PaperCard>
            <SmallCaps as="h2">FIELD MEASUREMENTS</SmallCaps>
            <div className="specimen-plate__measurements">
              {frontmatter.measurements.map((measurement) => (
                <p key={measurement.label} className="count-up">
                  <span className="count-up__label">{measurement.label}</span>
                  <span className="count-up__value">
                    {measurement.value === null
                      ? "—"
                      : `${measurement.value}${measurement.unit ? ` ${measurement.unit}` : ""}`}
                  </span>
                </p>
              ))}
            </div>
          </PaperCard>
        </div>

        <PaperCard>
          <SmallCaps as="h2">ANATOMY</SmallCaps>
          <div className="specimen-plate__anatomy mt-4">
            {frontmatter.anatomy.map((item) => (
              <p key={item.key}>
                <span>{item.key}</span> — {item.system} · <em>{item.part}</em>
              </p>
            ))}
          </div>
        </PaperCard>

        <div className="specimen-detail__actions">
          <Link className="button button--primary" href="/#chart">
            Return to the chart
          </Link>
          {isRealHref(frontmatter.links.source) ? (
            <InkLink href={frontmatter.links.source ?? ""}>Inspect the source</InkLink>
          ) : null}
          {isRealHref(frontmatter.links.live) ? (
            <InkLink href={frontmatter.links.live ?? ""}>Visit the habitat</InkLink>
          ) : null}
        </div>

        <div className="specimen-detail__body">
          {sections.map((section) => (
            <section key={section.heading} aria-labelledby={`${frontmatter.slug}-${section.heading}`}>
              <h2 id={`${frontmatter.slug}-${section.heading}`}>{section.heading}</h2>
              <p>{section.text}</p>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
