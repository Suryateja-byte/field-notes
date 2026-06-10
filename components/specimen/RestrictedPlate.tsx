import { EngravedImage, InkLink, PaperCard, PlateNumber, SmallCaps } from "@/components/primitives";
import type { SpecimenDocument } from "@/lib/content";

type RestrictedPlateProps = {
  specimen: SpecimenDocument;
};

export function RestrictedPlate({ specimen }: RestrictedPlateProps) {
  const { frontmatter } = specimen;

  return (
    <section id="plate-vi" className="journal-plate restricted-plate" aria-labelledby="plate-vi-title">
      <div className="restricted-plate__grid">
        <div className="restricted-plate__image" aria-hidden="true">
          <EngravedImage
            avifSrc="/engravings/restricted/machine.avif"
            webpSrc="/engravings/restricted/machine.webp"
            alt=""
            width={1200}
            height={1600}
          />
          <span className="restricted-plate__bar restricted-plate__bar--a" />
          <span className="restricted-plate__bar restricted-plate__bar--b" />
          <span className="restricted-plate__seal">SK</span>
        </div>
        <div className="restricted-plate__text">
          <PlateNumber plate={6} label="RESTRICTED" />
          <div>
            <h2 id="plate-vi-title">{frontmatter.title}</h2>
            <p className="specimen-plate__binomial">{frontmatter.binomial}</p>
          </div>
          <PaperCard>
            <SmallCaps as="h3">ANATOMY</SmallCaps>
            <div className="specimen-plate__anatomy mt-4">
              <p>
                <span>A</span> — ████████ · retrieval pipeline
              </p>
              <p>
                <span>B</span> — guardrail layer · ███████
              </p>
            </div>
          </PaperCard>
          <div>
            <SmallCaps as="h3">FIELD MEASUREMENTS</SmallCaps>
            <p className="specimen-plate__habitat">Years observed —</p>
          </div>
          <p className="restricted-plate__caption">
            Specimen sealed under company covenant. Methods discussed gladly in person — inquire below.
          </p>
          <InkLink href="#correspondence">Inquire below ↓</InkLink>
        </div>
      </div>
    </section>
  );
}
