import {
  Button,
  CountUp,
  EngravedImage,
  InkLink,
  PaperCard,
  PlateNumber,
  Rule,
  SmallCaps,
} from "@/components/primitives";

const swatches = [
  ["--paper-0", "#F5EFE0"],
  ["--paper-1", "#EDE4CE"],
  ["--paper-2", "#E2D5B6"],
  ["--ink-900", "#2A2116"],
  ["--ink-700", "#4C3D2C"],
  ["--ink-500", "#6B583F"],
  ["--ink-200", "#C9BBA0"],
  ["--indigo-700", "#2F3A56"],
  ["--oxblood-600", "#7C2D26"],
  ["--gold-500", "#A98435"],
] as const;

export default function Styleguide() {
  return (
    <main className="page-shell py-24">
      <SmallCaps as="p">PHASE 1 STYLEGUIDE</SmallCaps>
      <h1 className="masthead mt-6">FIELD NOTES FROM LATENT SPACE</h1>
      <p className="mt-6 max-w-[60ch] text-ink-700">
        Tokens, type roles, primitive states, and the paper ground are wired for the
        journal system.
      </p>

      <section aria-labelledby="tokens" className="mt-16">
        <SmallCaps as="h2" id="tokens">
          Color tokens
        </SmallCaps>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {swatches.map(([name, hex]) => (
            <PaperCard key={name}>
              <div
                className="h-16 border border-ink-200"
                style={{ backgroundColor: `var(${name})` }}
              />
              <SmallCaps as="p" className="mt-4">
                {name}
              </SmallCaps>
              <p className="font-[var(--font-ledger)] text-[length:var(--fs-ledger)] text-ink-700">
                {hex}
              </p>
            </PaperCard>
          ))}
        </div>
      </section>

      <section aria-labelledby="type" className="mt-16 grid gap-8 lg:grid-cols-2">
        <div>
          <SmallCaps as="h2" id="type">
            Type roles
          </SmallCaps>
          <p className="mt-6 font-[var(--font-display)] text-5xl leading-none">
            Fell masthead
          </p>
          <p className="mt-6 font-[var(--font-heading)] text-3xl">
            Libre Caslon heading
          </p>
          <p className="mt-6 max-w-[42ch]">
            EB Garamond carries the naturalist&apos;s running prose with old-style
            figures and a measured line.
          </p>
        </div>
        <PaperCard>
          <p className="font-[var(--font-marginalia)] text-[length:var(--fs-marginalia)] leading-[1.9]">
            The scribe&apos;s hand is reserved for live marginalia.
          </p>
          <p className="mt-6 font-[var(--font-ledger)] text-[length:var(--fs-ledger)]">
            TELEMETRY 0000 · Vessel dev · build 2026-06-09
          </p>
        </PaperCard>
      </section>

      <section aria-labelledby="primitives" className="mt-16">
        <SmallCaps as="h2" id="primitives">
          Primitive states
        </SmallCaps>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <PaperCard>
            <PlateNumber plate={3} label="SPECIMEN" />
            <h3 className="mt-8 font-[var(--font-heading)] text-[length:var(--fs-h3)]">
              Rules and links
            </h3>
            <Rule className="my-6" />
            <Rule variant="double" fleuron className="my-6" />
            <p>
              <InkLink href="/">InkLink resting</InkLink>
              <span className="mx-3 text-ink-500">·</span>
              <InkLink href="/styleguide">InkLink hover target</InkLink>
            </p>
          </PaperCard>

          <PaperCard>
            <SmallCaps as="p">Field measurements</SmallCaps>
            <div className="mt-6 grid gap-3">
              <CountUp label="p95 search latency" value={null} unit="ms" />
              <CountUp label="E2E shards" value={40} />
              <CountUp label="Cost, this visit" value={0} unit="USD" />
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button>Begin the expedition</Button>
              <Button variant="seal">Seal and send</Button>
            </div>
          </PaperCard>

          <PaperCard className="lg:col-span-2">
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
              <EngravedImage
                avifSrc="/engravings/restricted/machine.avif"
                webpSrc="/engravings/restricted/machine.webp"
                alt="Procedural duotone placeholder engraving for the restricted machine."
                width={1200}
                height={1600}
              />
              <div>
                <SmallCaps as="p">EngravedImage</SmallCaps>
                <h3 className="mt-4 font-[var(--font-heading)] text-[length:var(--fs-h3)]">
                  Duotone placeholder, swap-ready
                </h3>
                <p className="mt-4 max-w-[52ch] text-ink-700">
                  The image uses AVIF with a WebP fallback, explicit dimensions, and
                  multiply blending so the paper grain remains visible.
                </p>
              </div>
            </div>
          </PaperCard>
        </div>
      </section>
    </main>
  );
}
