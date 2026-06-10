# PROGRESS.md

## Phase 0 — Berth

Status: machine gate passed.

Evidence commands:

- Passed: `pnpm typecheck`
- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `pnpm test:e2e` — 10 passed across chromium, webkit, firefox, iphone-13, and pixel-7.
- Passed: `pnpm gates` — contrast gate passed; corpus sentinel absent from `.next/static`; map hash gate passed.
- Passed: `pnpm lhci` — Performance 0.95, Accessibility 1.00, Best Practices 0.96, SEO 1.00.

Remaining:

- Phase 1 may begin.

Notes:

- Local test/LHCI server uses port 3100 because port 3000 is occupied by another Next server in this environment.
- `pnpm test:e2e`, `pnpm gates`, and `pnpm lhci` required sandbox escalation for local binding or `tsx` IPC support.
- Installed a temporary Brotli Python wheel into `/tmp/field-notes-py` only to convert Google Font TTF sources to required self-hosted WOFF2 files; no project dependency was added for that conversion.
- ESLint is pinned to 9.39.4 because `eslint-config-next` 16.2.9 peer dependencies do not yet support ESLint 10.
- Gate commit created as `gate: phase 0` in external Git dir `/tmp/field-notes.git` because the workspace `.git` directory is a read-only invalid placeholder.

Owner-pending human gates:

- Safari/iOS sweep.
- Manual red-team hour for the Scribe.
- Real inbox delivery confirmation.
- Speed Insights field check after deploy.
- DevTools 60fps scrub trace.
- Final unredaction approval for Plate VI.
- CSP tightening if the E11 fallback is used.

## Phase 1 — Rigging

Status: machine gate passed.

Evidence commands:

- Passed: `pnpm typecheck`
- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `pnpm test:e2e` — 10 passed across chromium, webkit, firefox, iphone-13, and pixel-7.
- Passed: `pnpm gates` — contrast gate passed; corpus sentinel absent from `.next/static`; map hash gate passed.
- Passed: `pnpm lhci` — Performance 0.96, Accessibility 1.00, Best Practices 0.96, SEO 1.00.

Completed:

- Added primitive components: `Rule`, `SmallCaps`, `PlateNumber`, `InkLink`, `PaperCard`, `EngravedImage`, `CountUp`, and `Button`.
- Replaced the body pseudo-element frame with explicit `PageFrame` furniture.
- Expanded `/styleguide` to show tokens, type roles, every primitive, and representative states.
- Added `scripts/duotone.sh` and generated the manifest-approved restricted-machine AVIF/WebP placeholder through it.
- Added `ASSETS.md` entries for the generated paper tile and restricted-machine placeholder.

Remaining:

- Phase 2 may begin.

Notes:

- ImageMagick is not installed in this environment, so `scripts/duotone.sh` uses its Pillow fallback here while preserving the same grayscale, levels, tint, AVIF, and WebP contract.
- LHCI now uses a `/tmp` Chrome user data dir to avoid writing generated browser profiles into the repo root.

Owner-pending human gates:

- Safari/iOS sweep.
- Manual red-team hour for the Scribe.
- Real inbox delivery confirmation.
- Speed Insights field check after deploy.
- DevTools 60fps scrub trace.
- Final unredaction approval for Plate VI.
- CSP tightening if the E11 fallback is used.

## Phase 2 — Hull

Status: machine gate passed.

Evidence commands:

- Passed: `pnpm typecheck`
- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `pnpm test:e2e` — 25 passed, 5 expected skips across chromium, webkit, firefox, iphone-13, and pixel-7.
- Passed: `pnpm gates` — contrast gate passed; corpus sentinel absent from `.next/static`; map hash gate passed.
- Passed: `pnpm lhci` — Performance 0.95, Accessibility 1.00, Best Practices 1.00, SEO 1.00.

Completed:

- Added the persistent running head, INDEX ToC dialog, mobile bookmark bar, and footer composition per ERRATA E3/E13.
- Completed Plate I frontispiece structure and scaffolded Plates I-VIII with the required copy deck, anchors, aliases, and placeholder-safe links.
- Added `content/methods.mdx`, `content/log.mdx`, MDX/content loaders, and `[FILL]`-only corpus skip behavior.
- Added deterministic manifest-approved placeholder motifs for the frontispiece flourish and footer ship-at-anchor, logged in `ASSETS.md`.
- Added `nav.spec` coverage for ToC focus trap/restore, anchor landing, running-head current plate updates, and mobile bookmark hide/return.

Remaining:

- Phase 3 may begin.

Notes:

- `pnpm test:e2e`, `pnpm gates`, and `pnpm lhci` required sandbox escalation for local binding, browser execution, or `tsx` IPC support.
- Local server commands continue to use port 3100 because port 3000 is occupied in this environment.
- The mobile bookmark bar now syncs its hidden state on hydration so hash/deep-scroll loads and fast WebKit scrolls do not leave it stale.
- No stray `C:*` Lighthouse profile directories were present after the LHCI run.

Owner-pending human gates:

- Safari/iOS sweep.
- Manual red-team hour for the Scribe.
- Real inbox delivery confirmation.
- Speed Insights field check after deploy.
- DevTools 60fps scrub trace.
- Final unredaction approval for Plate VI.
- CSP tightening if the E11 fallback is used.

## Phase 3 — The Chart

Status: machine gate passed.

Evidence commands:

- Passed: `pnpm build:map` twice — `data/map-coords.json` hash remained `3ee1fbe1389c8bb47395e842c5f1ce62afaac4595f82c7769fd5c0d1fc99263a`.
- Passed: `pnpm typecheck`
- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `pnpm test:e2e` — 38 passed, 12 expected skips across chromium, webkit, firefox, iphone-13, and pixel-7.
- Passed: `pnpm gates` — contrast gate passed; corpus sentinel absent from `.next/static`; map hash gate passed.
- Passed: `pnpm lhci` — Performance 0.98, Accessibility 1.00, Best Practices 1.00, SEO 1.00.

Completed:

- Added specimen and chart-islet content records for the chart survey, with unconfirmed metrics and links left as placeholders or omitted controls.
- Replaced the placeholder map script with a deterministic source-hashed survey pipeline over `embedText`, seeded UMAP coordinates, declared label nudges, and committed `data/map-coords.json`.
- Added the desktop/tablet chart SVG layers, chart furniture, hover/focus tooltips, tablet first-tap behavior, mobile strip map, and visible specimen index.
- Added manifest-approved placeholder island, compass, and serpent SVG assets and logged them in `ASSETS.md`.
- Added `chart.spec` coverage for route-order focusability, Enter navigation, hover/focus tooltip behavior, mobile strip rendering, scale-bar text, and the specimen index.

Remaining:

- Phase 4 may begin.

Notes:

- `pnpm build:map`, `pnpm test:e2e`, `pnpm gates`, and `pnpm lhci` required sandbox escalation for local binding, browser execution, or `tsx` IPC support.
- Local server commands continue to use port 3100 because port 3000 is occupied in this environment.
- `gate:map` remains warn-only on source-hash mismatch per ERRATA E8; the Phase 3 deterministic proof was run explicitly before the canonical gate sequence.
- No stray `C:*` Lighthouse profile directories were present after the LHCI run.

Owner-pending human gates:

- Safari/iOS sweep.
- Manual red-team hour for the Scribe.
- Real inbox delivery confirmation.
- Speed Insights field check after deploy.
- DevTools 60fps scrub trace.
- Final unredaction approval for Plate VI.
- CSP tightening if the E11 fallback is used.

## Phase 4 — Specimens

Status: machine gate passed.

Evidence commands:

- Passed: `pnpm typecheck`
- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `pnpm test:e2e` — 56 passed, 14 expected skips across chromium, webkit, firefox, iphone-13, and pixel-7.
- Passed: `pnpm gates` — contrast gate passed; corpus sentinel absent from `.next/static`; map hash gate passed.
- Passed: `pnpm lhci` — Performance 0.99, Accessibility 1.00, Best Practices 1.00, SEO 1.00.

Completed:

- Added `SpecimenPlate`, `ExplodedDiagram`, and `RestrictedPlate` components with desktop sticky specimen sections and reduced-motion/mobile static fallbacks.
- Generated manifest-approved 1200x1600 procedural AVIF/WebP placeholders for RoomShare, DependencyRadar, and OPTPal assembled, exploded-flat, and part-a through part-d diagrams.
- Updated specimen frontmatter with diagram paths while leaving owner-supplied measurements as dash-rendered nulls and omitting missing live/source controls.
- Added SSG specimen routes for `/specimens/roomshare`, `/specimens/dependency-radar`, and `/specimens/optpal`.
- Added `plate.spec` and `motion.spec` coverage for deep links, specimen route frontmatter, missing live-link omission, and reduced-motion unpinned diagrams.

Remaining:

- Phase 5 may begin.

Notes:

- `pnpm test:e2e`, `pnpm gates`, and `pnpm lhci` required sandbox escalation for local binding, browser execution, or `tsx` IPC support.
- Local server commands continue to use port 3100 because port 3000 is occupied in this environment.
- Current raster engraving payload under `public/engravings` is 562,560 bytes, under the 1.4 MB Appendix A budget.
- The desktop running-head update now has a scroll-position fallback for tall sticky specimen sections.
- No stray `C:*` Lighthouse profile directories were present after the LHCI run.

Owner-pending human gates:

- Safari/iOS sweep.
- Manual red-team hour for the Scribe.
- Real inbox delivery confirmation.
- Speed Insights field check after deploy.
- DevTools 60fps scrub trace.
- Final unredaction approval for Plate VI.
- CSP tightening if the E11 fallback is used.

## Phase 5 — Marginalia

Status: machine gate passed.

Evidence commands:

- Passed: `pnpm typecheck`
- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `pnpm test:e2e` — 116 passed, 14 expected skips across chromium, webkit, firefox, iphone-13, and pixel-7.
- Passed: `pnpm gates` — contrast gate passed; corpus sentinel absent from `.next/static`; map hash gate passed.
- Passed: `pnpm lhci` — Performance 0.98, Accessibility 1.00, Best Practices 1.00, SEO 1.00.

Completed:

- Added the `/api/marginalia` server route with disabled-by-default behavior, JSON validation, session/IP/global rate limits, deterministic local retrieval, and SSE responses for sources, deltas, guardrail stamps, and completion.
- Added guardrail helpers with the ERRATA E4 Rule 1 regex list, E5 transport/stamp/silent semantics, Rule 5 post-processing, and deterministic no-model handling for low-retrieval misses.
- Added local corpus retrieval helpers, cosine scoring, and the Scribe system-prompt builder while keeping `data/corpus.json` server-only.
- Updated `build-corpus.ts` to embed the server-only sentinel, generate deterministic local vectors, skip `[FILL]`-only chunks, and rebuild `data/corpus.json` from specimen content.
- Added the persistent Scribe affordance, responsive drawer/bottom sheet, source chips, STRUCK stamp, printed FAQ/offline copy, 429 rest copy, Escape abort behavior, focus restore, and mobile bookmark-bar suppression while open.
- Added `scribe.spec` coverage for the eight ERRATA E5 guardrail cases plus happy-path SSE, 429, offline 503, and abort/focus restoration.

Remaining:

- Phase 6 may begin.

Notes:

- `pnpm test:e2e`, `pnpm gates`, and `pnpm lhci` required sandbox escalation for local binding, browser execution, or `tsx` IPC support.
- Local server commands continue to use port 3100 because port 3000 is occupied in this environment.
- `MARGINALIA_ENABLED` remains disabled by default; tests use mocked SSE doubles or deterministic local server behavior, with no live external service calls.
- No stray `C:*` Lighthouse profile directories were present after the LHCI run.

Owner-pending human gates:

- Safari/iOS sweep.
- Manual red-team hour for the Scribe.
- Real inbox delivery confirmation.
- Speed Insights field check after deploy.
- DevTools 60fps scrub trace.
- Final unredaction approval for Plate VI.
- CSP tightening if the E11 fallback is used.

## Phase 6 — Log, Ledger, Letters

Status: machine gate passed.

Evidence commands:

- Passed: `pnpm typecheck`
- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `pnpm test:e2e` — 146 passed, 14 expected skips across chromium, webkit, firefox, iphone-13, and pixel-7.
- Passed: `pnpm gates` — contrast gate passed; corpus sentinel absent from `.next/static`; map hash gate passed.
- Passed: `pnpm lhci` — Performance 0.97, Accessibility 1.00, Best Practices 1.00, SEO 1.00.

Completed:

- Replaced the Plate VII scaffold with the expedition-log timeline, alternating desktop spine, mobile left spine, port markers, cargo chips, and visible `[FILL]` placeholders for unconfirmed dates, skills, and weather.
- Added the fixed Telemetry Ledger with fleet-average dash fallback, session override after Scribe `done`, vessel row, collapsed mobile/tablet tab, and screen-reader snapshot button.
- Added `/api/telemetry` with strict no-PII payload validation, 24h aggregate reads, memory fallback, and Upstash-backed counters when credentials are configured.
- Added the Plate VIII correspondence section, letter-sheet form, inline validation, honeypot, startedAt sub-3s rejection, 3/day/IP limiter, wax-seal submit state, success postmark, and value-preserving error state.
- Added `/api/correspond` and the Resend adapter wrapper; with placeholder env vars it stays in mock mode and makes no live external call.
- Added manifest-approved `wax-seal.svg` and `postmark.svg` placeholders and logged both in `ASSETS.md`.
- Added `ledger.spec` and `correspond.spec` coverage for fleet fallback, Scribe-session overrides, telemetry POST shape, correspondence payload shape, sub-3s rejection, mock-mode delivery, and form error/success states.

Remaining:

- Phase 7 may begin.

Notes:

- `pnpm test:e2e`, `pnpm gates`, and `pnpm lhci` required sandbox escalation for local binding, browser execution, or `tsx` IPC support.
- Local server commands continue to use port 3100 because port 3000 is occupied in this environment.
- Real Resend delivery remains owner-pending; machine coverage asserts payload shape and mock-mode behavior only, per ERRATA E8.
- `CONTACT_FROM_EMAIL=[FILL verified sender]` was added to `.env.example` and `OPEN-ITEMS.md` because Resend needs an owner-confirmed sender address for preview delivery.
- No stray `C:*` Lighthouse profile directories were present after the LHCI run.

Owner-pending human gates:

- Safari/iOS sweep.
- Manual red-team hour for the Scribe.
- Real inbox delivery confirmation.
- Speed Insights field check after deploy.
- DevTools 60fps scrub trace.
- Final unredaction approval for Plate VI.
- CSP tightening if the E11 fallback is used.

## Phase 7 — Polish, A11y, Perf

Status: machine gate passed.

Evidence commands:

- Passed: `pnpm typecheck`
- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `pnpm test:e2e` — 176 passed, 14 expected skips across chromium, webkit, firefox, iphone-13, and pixel-7.
- Passed: `pnpm gates` — contrast gate passed; corpus sentinel absent from `.next/static`; map hash gate passed.
- Passed: `pnpm lhci` — Performance 0.97, Accessibility 1.00, Best Practices 1.00, SEO 1.00.

Completed:

- Added Phase 7 a11y, responsive, and print Playwright coverage, including axe checks, open-Scribe a11y, 320px overflow, mobile Scribe sizing, and print furniture/link rendering.
- Added a real 404 surface with an empty-chart fragment and generated the manifest-approved 1200x630 Open Graph placeholder at `app/opengraph-image.png`.
- Added placeholder-safe metadata, canonical URL, viewport metadata, sitemap specimen entries, and JSON-LD without creating dead `[FILL]` links.
- Tightened print CSS to remove Scribe, Ledger, ToC, chart tooltip, frame, and bookmark furniture while preserving journal text and printed link destinations.
- Completed the responsive polish pass for mobile chart labels, narrow plate numbers, correspondence layout, and Scribe keyboard-accessible scroll regions.

Remaining:

- Phases 0-7 are complete. Phase 8 remains out of scope.

Notes:

- `pnpm test:e2e`, `pnpm gates`, and `pnpm lhci` required sandbox escalation for local binding, browser execution, or `tsx` IPC support.
- Local server commands continue to use port 3100 because port 3000 is occupied in this environment.
- No stray `C:*` Lighthouse profile directories were present after the LHCI run.

Owner-pending human gates:

- Safari/iOS sweep.
- Manual red-team hour for the Scribe.
- Real inbox delivery confirmation.
- Speed Insights field check after deploy.
- DevTools 60fps scrub trace.
- Final unredaction approval for Plate VI.
- CSP tightening if the E11 fallback is used.
