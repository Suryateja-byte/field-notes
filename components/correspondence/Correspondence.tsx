import { Footer } from "@/components/furniture/Footer";
import { InkLink, PaperCard, PlateNumber } from "@/components/primitives";
import { LetterForm } from "./LetterForm";

export function Correspondence() {
  return (
    <section id="plate-viii" className="journal-plate correspondence" aria-labelledby="plate-viii-title">
      <span id="correspondence" className="anchor-alias" />
      <div className="correspondence__grid">
        <div className="correspondence__intro">
          <PlateNumber plate={8} label="CORRESPONDENCE" />
          {/* Soft hyphen: browsers skip auto-hyphenation for all-caps words,
              and at the locked --fs-h2 floor this word cannot fit a 320px
              column — without it the word breaks bare mid-letter. */}
          <h2 id="plate-viii-title">CORRESPOND&shy;ENCE</h2>
          <p>
            Reading these notes is observation. Writing is contact. Both are welcome. [FILL —
            owner may rewrite]
          </p>
          <div className="correspondence__links" aria-label="Direct links">
            <InkLink href="https://github.com/Suryateja-byte" target="_blank" rel="noopener noreferrer">
              GitHub
            </InkLink>
            <InkLink
              href="https://www.linkedin.com/in/surya-theja-konda"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </InkLink>
            <InkLink href="mailto:deverakondasuryatheja@gmail.com">
              deverakondasuryatheja@gmail.com
            </InkLink>
            <InkLink href="/expedition-report.pdf" target="_blank" rel="noopener">
              Expedition report (PDF)
            </InkLink>
          </div>
        </div>
        <PaperCard className="letter-sheet">
          <LetterForm />
        </PaperCard>
      </div>
      <Footer />
    </section>
  );
}
