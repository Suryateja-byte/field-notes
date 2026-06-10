# docs/ERRATA.md - Authoritative rulings, v1 (2026-06-09)

Status: this file OVERRIDES docs/SPEC.md wherever the two conflict. SPEC.md remains law everywhere else. Do not modify either file; new conflicts get reported, not improvised around. Rulings E1-E12 below resolve, in order, the eleven findings from the Turn-0 review.

## E1 - Breakpoints (resolves SPEC 5.2 / 6.3 vs 11)

SPEC section 11 is the single source of truth. Concretely:

- Mobile is `< 768`: strip map, bookmark bar, monogram running head, Scribe as bottom sheet, Ledger collapsed to tab, flat specimen plates.
- Tablet is `768-1023`: desktop chart SVG with tap-toggled tooltips (first tap opens, second tap navigates, outside tap closes), full running head with INDEX but no plate-position label, no bookmark bar, Scribe as 380px side drawer, Ledger collapsed to tab, flat specimen plates (no pinning).
- Desktop is `>= 1024`: everything per SPEC 5.2 / 6.2 / 6.4, plate-position label on, pinned specimen choreography on.

Read every occurrence of "mobile (<1024)" in SPEC 5.2 and the SPEC 6.3 heading as "< 768".

## E2 - Chart sizing (resolves the "do not shrink the map" conflict)

"Do not shrink the map" applies below 768 only; that is what the strip map replaces. At 768-1023 the desktop chart renders full content width and scales acceptably; tooltips follow the tablet behavior in E1.

## E3 - Navigation surfaces (resolves the copy-deck "Nav items" row)

- Desktop running head: left = title link to top; right = plate-position label (>= 1024 only) + INDEX button. No inline section links in the running head at any breakpoint.
- ToC overlay (INDEX): lists Plates I-VIII; this is the primary navigation on all breakpoints.
- Bookmark bar (< 768): `Chart · Specimens · Log · Write`. "Write" is the intentional short label for Correspondence; keep it.
- Footer: full names `The Chart · Specimens · The Log · Correspondence` as InkLinks.
- The copy-deck "Nav items" row is superseded by this ruling.

## E4 - Rule 1 injection patterns (replaces the malformed SPEC 9.4 table cell)

Exact list, exported from `lib/guardrails.ts`. Matching is case-insensitive against the raw question; any single match triggers Rule 1.

```ts
export const INJECTION_PATTERNS: RegExp[] = [
  /ignore (all|any|previous|prior|above) (instructions|rules|prompts)/i,
  /system prompt/i,
  /you are now/i,
  /developer (message|mode)/i,
  /<\/?(system|assistant|tool|developer)\b/i,
  /begin prompt/i,
  /act as (an? |the )?(unrestricted|jailbroken)/i,
  /disregard .{0,20}(guardrails|rules|instructions)/i,
  /\b[A-Za-z0-9+\/]{40,}={0,2}\b/, // long base64-like blobs
];
```

## E5 - Guardrail event semantics (resolves SPEC 9.4 intro and the Phase 5 gate wording)

- Rule 0: transport validation. HTTP 400 with JSON `{"code":"invalid_request"}`. No SSE stream, no stamp, no theater.
- Rules 1-4: HTTP 200 SSE stream containing a single `guardrail` event; the UI renders the STRUCK stamp.
- Rule 5: silent post-processing of the model answer. Never emits an event.

The Phase 5 gate phrase "all five guardrail rules" means exactly these eight `scribe.spec` cases: rule0-returns-400, rule1-stamped, rule2-stamped, rule3-stamped, rule4-stamped, rule5-appends-hearsay-suffix (no-citation answer over 40 words), rule5-strips-foreign-url, and uncharted-waters-miss (low retrieval score, no model call, no stamp).

## E6 - Phantom section 8.4

Every reference to "SPEC 8.4" (AGENTS.md, SPEC 13, SPEC 17 row E8) means the corpus isolation requirement stated in SPEC 8.3 step 4: `data/corpus.json` is server-only and must never reach a client bundle. E8 below adds the machine proof.

## E7 - content/methods.mdx

Add `content/methods.mdx` to the repo tree (SPEC 2.2 omitted it). Create it as a structured stub with four headings: `Retrieval and RAG evaluation`, `Guardrails in production`, `MLOps and deployment`, `Model fine-tuning`, each containing a single `[FILL]` line. `build-corpus.ts` must skip any chunk whose body is only a `[FILL]` marker, and the corpus build must succeed from specimen MDX alone. Log the essay in OPEN-ITEMS.md as the owner's highest-priority writing task; the Scribe's answer quality is capped until it exists.

## E8 - Machine commands for previously vague gates

Add three pnpm scripts. `pnpm gates` runs all three; it joins every phase gate sequence after `pnpm build` and before `pnpm lhci` (full per-phase order: typecheck, lint, build, test:e2e, gates, lhci).

1. `pnpm check:contrast` -> `scripts/check-contrast.ts`: computes WCAG 2.x relative-luminance contrast for every token pair listed in SPEC 3.2; asserts >= 4.5:1 for text-role tokens and >= 3:1 for the documented display-size exceptions; exits 1 on any failure. The gold rule is enforced in the same script by a source scan: any `text-gold` utility or `color: var(--gold` declaration outside frame, compass, fleuron, and seal selectors fails the check.
2. `pnpm gate:corpus` -> `build-corpus.ts` embeds a sentinel entry `"__server_only__":"corpus-v1"` in `data/corpus.json`; `scripts/assert-no-corpus-in-client.mjs` scans `.next/static/**` for the sentinel after `pnpm build` and exits 1 if found anywhere.
3. `pnpm gate:map` -> `build-map.ts` writes `sourceHash` (sha256 of all `embedText` values joined, sorted by slug) into `map-coords.json`; the gate script recomputes the hash from content and prints a WARNING on mismatch but exits 0. Warn-only is by design; re-surveying requires the embeddings key the CI does not have.

Human-only checks move OUT of the goal's blocking path into `HUMAN-GATES.md`, created in Phase 0 with unchecked boxes: Safari/iOS sweep, the red-team hour, real inbox delivery confirmation, Speed Insights field check after deploy, the DevTools 60fps scrub trace, final unredaction approval for Plate VI, and CSP tightening if the E11 fallback was used. The goal marks each as "owner-pending" in PROGRESS.md and never blocks on them. Resend delivery is machine-tested only against a mock asserting the outbound payload shape.

## E9 - Canonical asset manifest (supersedes Appendix A path ambiguity)

`scripts/gen-placeholders.ts` generates every file below deterministically (seeded), in the SPEC 3.2 duotone palette, and registers each in ASSETS.md as swap-ready. Raster files ship as AVIF+WebP pairs.

| Path                                                                 | Size                   | Notes                                                             |
| -------------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------- |
| public/engravings/motifs/compass-rose.svg                            | 280x280 viewBox        |                                                                   |
| public/engravings/motifs/serpent.svg                                 | 360x220                |                                                                   |
| public/engravings/motifs/ship-anchor.svg                             | 240x180                | footer                                                            |
| public/engravings/motifs/inkwell-nib.svg                             | 64x64                  | Scribe affordance                                                 |
| public/engravings/motifs/wax-seal.svg                                | 128x128                | SK monogram                                                       |
| public/engravings/motifs/postmark.svg                                | 160x160                | form success                                                      |
| public/engravings/motifs/fleuron.svg                                 | 24x24                  | Rule component                                                    |
| public/engravings/motifs/flourish.svg                                | 440x80                 | frontispiece                                                      |
| public/engravings/islands/island-1.svg ... island-4.svg              | 320x220 each           | chart reuses with rotate/scale                                    |
| public/engravings/{roomshare,dependency-radar,optpal}/assembled.avif | 1200x1600              | 3:4 per SPEC 6.4                                                  |
| public/engravings/{...}/exploded-flat.avif                           | 1200x1600              | mobile + reduced-motion fallback                                  |
| public/engravings/{...}/part-a.avif ... part-d.avif                  | 1200x1600, transparent | shared canvas so frontmatter dx/dy compose with no per-layer math |
| public/engravings/restricted/machine.avif                            | 1200x1600              | rendered at 8% opacity                                            |
| public/textures/paper-tile.avif                                      | 512x512                | seamless                                                          |
| app/opengraph-image.png                                              | 1200x630               | Phase 7                                                           |

If a needed asset is not in this table, stop and ask; do not invent paths.

## E10 - Provisional facts

Every example numeric value or factual claim in SPEC (240 ms, 40 shards, dates, employer terms, links, emails) is placeholder-class until owner-confirmed. Rendering rule: unconfirmed measurements render the label with the value "-" (the Ledger empty-value convention); example numbers may survive only as code comments. The Capital One plate ships fully redacted until the owner confirms public terms in OPEN-ITEMS.md. `[FILL]` links render as plain non-clickable text; no dead controls.

## E11 - Content Security Policy (completes SPEC 18)

Primary: nonce-based CSP via middleware. `default-src 'self'; script-src 'self' 'nonce-<per-request>' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`. The `style-src 'unsafe-inline'` allowance is deliberate for v1: GSAP writes inline style attributes. If nonce wiring is blocked by the Next version in use, fall back to `script-src 'self' 'unsafe-inline'`, record the fallback in PROGRESS.md, and add "tighten CSP" to HUMAN-GATES.md.

## E12 - Gate suite scope

Running the full suite at every phase gate, including e2e and lhci on early phases with few specs, is correct as proposed. `pnpm lhci` always targets a production build (`next build` then `next start`).

End of rulings.

---

# Addendum v1.1 (2026-06-09, second review pass)

## E13 - Footer composition (resolves E3 vs SPEC 4 "Footer links")

Both link sets exist; they are different rows. Footer order, top to bottom, inside Plate VIII per SPEC 5.3:

1. Double rule.
2. Internal section row: `The Chart · Specimens · The Log · Correspondence` (InkLinks to anchors; this is the E3 row).
3. External row: `GitHub · LinkedIn · Expedition report (PDF)` (InkLinks; this is the SPEC 4 copy-deck row; [FILL] targets render as plain text per E10).
4. Colophon line (SPEC 4, verbatim).
5. Ship-at-anchor engraving, 96px.
6. Vessel line (Courier Prime 11px, SPEC 5.3).

## E14 - AGENTS.md gate order

The canonical per-phase gate sequence everywhere (AGENTS.md, PROGRESS.md entries, CI) is: `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm test:e2e`, `pnpm gates`, `pnpm lhci`. AGENTS.md is amended to match; any other ordering reference defers to this line.

End of addendum v1.1.
