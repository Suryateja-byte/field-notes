import Image from "next/image";
import { InkLink, Rule, SmallCaps } from "@/components/primitives";

export function Footer() {
  return (
    <footer className="journal-footer">
      <Rule variant="double" />
      <nav className="journal-footer__row" aria-label="Section links">
        <InkLink href="#chart">The Chart</InkLink>
        <InkLink href="#specimens">Specimens</InkLink>
        <InkLink href="#log">The Log</InkLink>
        <InkLink href="#correspondence">Correspondence</InkLink>
      </nav>
      <div className="journal-footer__row" aria-label="External links">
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
        {/* E10: stays plain text until the PDF lands at public/expedition-report.pdf */}
        <span className="text-ink-500">Expedition report (PDF)</span>
      </div>
      <p className="journal-footer__colophon">
        Set in Caslon, Garamond &amp; Fell types. Engraved by machine, examined by
        hand. Charted from real embeddings.
      </p>
      <Image
        src="/engravings/motifs/ship-anchor.svg"
        alt=""
        width={96}
        height={72}
        className="journal-footer__ship"
      />
      <SmallCaps as="p" className="journal-footer__vessel">
        Vessel {process.env.NEXT_PUBLIC_GIT_SHA?.slice(0, 7) ?? "dev"} · launched{" "}
        {process.env.NEXT_PUBLIC_BUILD_DATE ?? "2026-06-09"} · all systems logged in the Ledger
      </SmallCaps>
    </footer>
  );
}
