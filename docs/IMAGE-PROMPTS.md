# Engraving Asset Production — gpt-image-2 Prompt Pack

Companion to SPEC Appendix A and ERRATA E9. One prompt per asset, written against
OpenAI's official gpt-image-2 prompting guidance (structure: scene → subject →
details → use case → constraints; concrete visual facts; explicit negative
constraints; quality="high" for fine line detail).

## Model facts that shape this workflow (verified June 2026)

- **No transparent backgrounds** on gpt-image-2 (official docs). Part layers
  (`part-a.avif` … `part-d.avif`) are NOT generated individually — generate the
  exploded view as ONE image and slice the parts apart in Figma onto a shared
  1200×1600 transparent canvas, exactly as Appendix A prescribes.
- **Sizes**: any resolution with edges that are multiples of 16, ≤3840px max
  edge, ≤3:1 ratio. Use `2048x2048` for square motifs, `1536x2048` for the 3:4
  specimen plates, `1920x1008` for the OG card (crop to 1200×630 after).
- **Quality**: set `quality: "high"` for everything here — cross-hatching is
  exactly the kind of dense fine detail that medium quality smears.
- **Format**: `output_format: "png"`, then run `scripts/duotone.sh` →
  AVIF q50 + WebP q70 at 1× and 2× (the pipeline re-tints everything to one
  ink, so minor color drift in generations is harmless).
- **Vector motifs**: generate raster → `vtracer` → SVGO. If the trace is dirty,
  hand-trace in Figma (SPEC 3.4). Tiny motifs (fleuron, inkwell) must be
  prompted as BOLD simplified marks or they turn to mud at 12–22px.
- **Consistency across the machine family**: generate RoomShare's assembled
  machine first, then pass that image to the **edits endpoint** as the
  reference for the other two ("same brass-and-glass machine family, same
  line weight, same lighting") and repeat the preservation constraints
  verbatim in every prompt. Recurring-subject consistency is a documented
  weak point — the reference image does more work than words.

## The shared style block

Append this to every prompt below (it is the "established style block" from
Appendix A, expanded with the researched phrasing):

> STYLE: Victorian copperplate engraving from an 1850s naturalist's expedition
> journal. Fine cross-hatching and stipple shading, confident single-weight
> etched lines, intaglio plate-press character, slight hand-drawn waver. Dark
> sepia-black ink (#2A2116) on aged cream paper (#F5EFE0). Flat printed look —
> no photographic lighting, no gradients, no color washes.
> CONSTRAINTS: no text, no letters, no numbers, no labels, no watermark, no
> signature, no border or frame.

(Exception: the wax seal and OG card intentionally contain letters — their
prompts override the no-text constraint.)

---

## 1. Paper tile — `public/textures/paper-tile.avif` (512×512 seamless)

Generate `1024x1024`, downscale to 512, then verify seamlessness by tiling 3×3
(SPEC 3.4). gpt-image-2 cannot guarantee a perfectly seamless edge — fix the
seams with an offset-wrap + clone pass in Figma/GIMP if visible.

> SCENE: A flat, even sheet of antique laid paper, photographed perfectly
> straight-on, uniform soft illumination with no shadows or vignetting.
> SUBJECT: Only the paper surface itself — cream-colored (#F5EFE0) handmade
> laid paper with extremely subtle horizontal chain lines, faint fiber flecks,
> and the gentlest mottling of age.
> DETAILS: The texture must be so subtle it is barely nameable at arm's
> length — think 4–6% tonal variation at most. Edge-to-edge uniform density
> with no darker corners, no creases, no stains, no folds, so the image can
> repeat as a seamless background tile.
> USE CASE: A repeating website background texture tile.
> CONSTRAINTS: no text, no watermark, no border, no objects, no shadows,
> no vignette, uniform brightness across the entire frame.

## 2–5. Four island shapes — `public/engravings/islands/island-1..4.svg`

Generate each at `2048x2048`, duotone, `vtracer`, SVGO. Final viewBox 320×220.
Vary the silhouette line between the four (run the same prompt 4× swapping the
SILHOUETTE sentence) — the chart reuses them with rotation/scale so they must
read as siblings, not copies.

> SCENE: Open water on an antique nautical chart, drawn from a high oblique
> bird's-eye view, the island floating alone on blank cream paper.
> SUBJECT: One small uninhabited island as engraved on a 17th-century sea
> chart: a single irregular landmass with hatched coastal shading radiating
> into the water, a few engraved hills and ridges inland, sparse tufts of
> sketched vegetation.
> SILHOUETTE (island-1): a long comma-shaped island with one curled headland
> and a small bay on its southern shore.
> SILHOUETTE (island-2): a compact rugged oval with twin peaks inland and a
> scatter of three offshore rocks.
> SILHOUETTE (island-3): a crescent atoll, thin and elongated, enclosing a
> calm lagoon.
> SILHOUETTE (island-4): a broad wedge-shaped island with steep hatched
> cliffs on the west and a low sandy spit tapering east.
> DETAILS: Water indicated only by short horizontal ripple strokes hugging
> the coastline, fading to blank paper within one island-width. Strong, clean,
> closed contour lines suitable for automatic vector tracing.
> USE CASE: A small map icon that will be vector-traced; clarity of line
> beats richness of tone.
> + STYLE BLOCK + CONSTRAINTS.

## 6. Compass rose — `public/engravings/motifs/compass-rose.svg` (280×280)

> SCENE: Centered emblem on blank cream paper, perfectly symmetrical, drawn
> as chart furniture on an antique nautical map.
> SUBJECT: An eight-pointed engraved compass rose: four long primary points
> and four shorter intermediate points, each point split lengthwise — one half
> filled solid ink, the other half left as outline — around a small central
> circle with fine radiating tick marks.
> DETAILS: A delicate double-ring band encircles the points; a fleur-de-lis
> style ornament crowns the north point INSTEAD of a letter. Fine hairline
> ornamental rays between points. Bilateral symmetry, crisp closed paths for
> vector tracing.
> USE CASE: Decorative map emblem, rendered small (≈134px); medium bold lines.
> + STYLE BLOCK + CONSTRAINTS (especially: no letters — no N, E, S, W).

## 7. Sea serpent — `public/engravings/motifs/serpent.svg` (360×220)

> SCENE: A patch of open ocean on an antique sea chart, blank cream paper
> around it.
> SUBJECT: A sea serpent in the manner of Olaus Magnus's Carta Marina: a
> sinuous serpent showing three coils above the waterline, small fierce head
> with open jaw raised left, finned crest along the spine, tail fluke breaking
> the surface at the right.
> DETAILS: Scales suggested by crescent hatching, belly in parallel-line
> shading, four or five short engraved wave strokes where each coil meets the
> water. Horizontal composition, roughly 360:220 proportions.
> USE CASE: A map hazard vignette ("Here Be Dragons"), displayed ≈136px wide.
> + STYLE BLOCK + CONSTRAINTS.

## 8. Ship at anchor — `public/engravings/motifs/ship-anchor.svg` (240×180)

> SCENE: Calm harbor water indicated by a few short horizontal strokes, blank
> cream paper sky.
> SUBJECT: A small two-masted brigantine lying at anchor in profile facing
> left, sails furled on the yards, anchor cable running from the bow down
> into the water at a 45° angle.
> DETAILS: Rigging as single hairlines, hull shaded with close parallel
> hatching below the waterline strake, tiny engraved flag at the mainmast
> truck. Modest deck detail only — it renders at 96px wide.
> USE CASE: A footer colophon vignette; must stay legible very small.
> + STYLE BLOCK + CONSTRAINTS.

## 9. Inkwell and nib — `public/engravings/motifs/inkwell-nib.svg` (64×64)

Renders at 22px — prompt for a pictogram, not an illustration.

> SCENE: Single centered emblem on blank cream paper.
> SUBJECT: A bold, simplified engraving-style pictogram of a squat glass
> inkwell with a quill pen standing in it diagonally, nib down, feather up
> and to the right.
> DETAILS: Thick, even outlines; at most six or seven interior strokes total
> (two hatching lines on the well, a center spine on the feather, a slit on
> the nib). High contrast, instantly readable at 22 pixels. Closed shapes for
> clean vector tracing.
> USE CASE: A tiny UI glyph (button icon).
> + STYLE BLOCK + CONSTRAINTS.

## 10. Wax seal — `public/engravings/motifs/wax-seal.svg` (128×128) — TEXT ALLOWED

> SCENE: Single centered object on blank cream paper, viewed straight-on.
> SUBJECT: A pressed oxblood-red sealing-wax seal (#7C2D26), irregular
> hand-poured edge with soft blobs and drips, a circular die impression at
> the center.
> DETAILS: The impression contains the monogram "SK" — spell it S, K — in
> engraved serif capitals, cream-colored (#F5EFE0) where the die pressed,
> encircled by a fine impressed double ring. Letterforms must be exactly
> "SK", once, centered, crisp and legible. Subtle radial cracking in the wax
> surface drawn as hairlines.
> USE CASE: A signature seal stamp, also used as the site favicon — must read
> at 32px.
> CONSTRAINTS: no other text besides "SK", no watermark, no border, flat
> printed look, engraved line character (overrides the no-text rule of the
> style block).

## 11. Postmark — `public/engravings/motifs/postmark.svg` (160×160)

> SCENE: A single ink stamp impression on blank cream paper, slightly
> imperfect as if hand-struck.
> SUBJECT: A circular postal cancellation mark: two concentric rings, a small
> five-pointed star at the center top of the ring band, and seven straight
> "killer" cancellation bars extending horizontally to the right of the
> circle.
> DETAILS: The ink coverage is unevenly inked in places — tiny gaps where the
> stamp pressed lightly — but the geometry stays crisp. The ring band that
> would normally carry a town name is left EMPTY.
> USE CASE: A form-success stamp animation; displayed at 92px.
> + STYLE BLOCK + CONSTRAINTS (especially: no letters or numerals anywhere,
> including inside the ring band).

## 12. Fleuron — `public/engravings/motifs/fleuron.svg` (24×24)

Honestly the easiest path is keeping the existing hand-drawn ❧ path. If
generating:

> SUBJECT: A single bold hedera (ivy-leaf fleuron, ❧) printer's ornament,
> solid ink fill with a short curled stem, centered on blank cream paper.
> DETAILS: One solid closed shape, no interior detail, readable at 12 pixels.
> USE CASE: Tiny typographic divider ornament.
> + STYLE BLOCK + CONSTRAINTS.

## 13. Flourish — `public/engravings/motifs/flourish.svg` (440×80)

> SCENE: A wide, short horizontal panel of blank cream paper.
> SUBJECT: A symmetrical engraver's calligraphic flourish: a central
> almond-shaped cartouche knot from which two long swelling penstrokes sweep
> outward left and right, each ending in a small spiral curl, with one thin
> echo line shadowing each main stroke.
> DETAILS: Strokes swell and taper like burin cuts; composition strictly
> horizontal, roughly 440:80, bilaterally symmetrical, generous blank margins
> top and bottom. Clean separated paths for vector tracing.
> USE CASE: A frontispiece title ornament that draws itself in via clip-path
> — the simpler and cleaner the strokes, the better the reveal reads.
> + STYLE BLOCK + CONSTRAINTS.

---

## The thinking machines (Plates III–V)

Family grammar (repeat VERBATIM in all six prompts, per the series-consistency
guidance): **gears = compute, glass pipes with flowing liquid = data flow,
valves = gates and rules, gauges = metrics.**

Workflow per specimen:
1. Generate the ASSEMBLED view (`1536x2048`, quality high).
2. Generate the EXPLODED view by passing the assembled image to the **edits
   endpoint** with the exploded prompt ("same machine…").
3. For DependencyRadar and OPTPal, also pass RoomShare's assembled image as a
   family reference.
4. Duotone both; slice the exploded render's four modules in Figma onto four
   transparent 1200×1600 canvases (`part-a..d`), positioned so the site's
   frontmatter `dx/dy/rot` offsets compose them back together; flatten the
   exploded render itself to `exploded-flat`.

### 14. RoomShare assembled — `engravings/roomshare/assembled.avif`

> SCENE: A naturalist's specimen plate: one machine displayed alone on blank
> cream paper, viewed from a slightly elevated three-quarter angle, portrait
> composition with generous margins.
> SUBJECT: "Habitatio communis" — a brass-and-glass thinking machine built
> around a dollhouse-sized open-fronted boarding house at its heart. Family
> grammar: gears = compute, glass pipes with flowing liquid = data flow,
> valves = gates and rules, gauges = metrics.
> DETAILS — the machine has exactly four visible organ-modules:
> (A) CIRCULATORY SYSTEM, lower left: a network of branching brass and glass
> pipes wrapping the base like roots, joining at a small engraved globe
> showing meridian lines — the geography of search.
> (B) NERVOUS SYSTEM, upper right: a crown of fine filament wires rising to
> a spherical wire-cage antenna with tiny porcelain insulators — the
> semantic feelers.
> (C) IMMUNE SYSTEM, mid left: a lattice of small check-valves and a hinged
> gate grille guarding the house's doorway — the rules that admit fairly.
> (D) HEARTBEAT, lower right: an exposed clockwork escapement with a swinging
> pendulum and a small hourglass mounted beside it — the timer that releases
> a held room.
> All four modules connect visibly to the central house by pipes or linkages.
> One or two small dial gauges on the frame. Dense cross-hatched shading on
> brass, clear-glass pipes left mostly white with single reflection hairlines.
> USE CASE: A museum-quality specimen engraving for a portfolio; the four
> modules will later be cut apart, so keep each module visually self-contained
> with clean boundaries.
> + STYLE BLOCK + CONSTRAINTS.

### 15. RoomShare exploded — `engravings/roomshare/exploded-flat.avif` (edit of #14)

> Change: redraw this exact machine as an exploded technical diagram — the
> four organ-modules (pipe-network globe, wire-cage antenna crown, valve-gate
> grille, clockwork escapement with hourglass) drift apart from the central
> house along a gentle diagonal, each separated by clear blank paper, none
> overlapping any other part.
> Preserve: the same machine, same module designs, same brass-and-glass
> family grammar, same line weight, same viewing angle, same portrait
> composition.
> Constraints: every module fully visible and self-contained for cutting into
> separate layers; no leader lines, no callout circles, no letters or numbers,
> no text; generous spacing between parts.

### 16. DependencyRadar assembled — `engravings/dependency-radar/assembled.avif`

(Reference image: RoomShare assembled. "Same brass-and-glass machine family,
same line weight, same lighting, different instrument.")

> SCENE: identical staging to the previous plate (specimen alone on cream,
> slight three-quarter elevation, portrait, wide margins).
> SUBJECT: "Speculatrix dependentiarum" — a surveying instrument of the same
> brass-and-glass machine family, built like a cross between an astronomical
> telescope mount and a harbor-master's signal desk. Family grammar: gears =
> compute, glass pipes with flowing liquid = data flow, valves = gates and
> rules, gauges = metrics.
> DETAILS — exactly four organ-modules:
> (A) LENS, top: a large brass magnifying objective on an articulated arm,
> aimed down at a small constellation-web of nodes and connecting threads
> pinned to a board — the package graph under inspection.
> (B) BAROMETER, right: a tall mercury-column gauge with an engraved dial
> face and a quivering needle — the risk pressure.
> (C) LEDGER, lower left: a thick open ledger book clamped into the frame
> with a punched-card stack feeding into it — the recorded evidence.
> (D) RELAY, lower right: a telegraph relay with twin coils and a small
> semaphore arm raised mid-signal — the report going out.
> Modules joined to the central mount by pipes, wires, and gear trains; tiny
> gauges stud the frame.
> USE CASE: as before; modules will be cut apart later — keep them
> self-contained.
> + STYLE BLOCK + CONSTRAINTS.

### 17. DependencyRadar exploded — (edit of #16, same pattern as #15)

> Change: exploded diagram — lens arm, barometer column, ledger-and-cards,
> and telegraph relay drift apart from the central mount along a gentle
> diagonal with clear paper between them, none overlapping.
> Preserve / Constraints: identical to the RoomShare exploded prompt.

### 18. OPTPal assembled — `engravings/optpal/assembled.avif`

(Reference image: RoomShare assembled, same family instruction.)

> SCENE: identical staging to the previous plates.
> SUBJECT: "Custos visarum" — a document-keeper's machine of the same
> brass-and-glass family, built around a clerk's writing desk with a paper
> path running through it. Family grammar: gears = compute, glass pipes with
> flowing liquid = data flow, valves = gates and rules, gauges = metrics.
> DETAILS — exactly four organ-modules:
> (A) ARCHIVE, upper left: a bank of small card-catalog drawers, two drawers
> ajar with index cards fanning out, connected by glass pipes to the desk —
> the retrieval store.
> (B) FORCEPS, upper right: an articulated brass arm ending in fine forceps,
> lifting a single highlighted slip of paper from a passing page — the
> extractor of fields.
> (C) SPECIMEN TRAY, lower left: a partitioned brass tray holding neat rows
> of small paper slips, a few compartments conspicuously empty — the
> evaluation cases.
> (D) SEAL, lower right: a heavy hand-stamp press poised above a document,
> with a small inked approval die — the human hand that decides.
> A visible paper path (rollers, guides) threads all four modules through the
> central desk. Gauges and one shut-off valve on the frame.
> USE CASE: as before; modules will be cut apart later.
> + STYLE BLOCK + CONSTRAINTS.

### 19. OPTPal exploded — (edit of #18, same pattern as #15)

> Change: exploded diagram — card-catalog bank, forceps arm, partitioned
> tray, and stamp press drift apart from the central desk along a gentle
> diagonal, clear paper between them, none overlapping.
> Preserve / Constraints: identical to the RoomShare exploded prompt.

### 20. Restricted machine — `engravings/restricted/machine.avif` (1200×1600, shown at 8% opacity)

Displayed as a ghost at 8% opacity behind redaction bars — silhouette is
everything; interior detail is nearly invisible.

> SCENE: identical specimen staging, portrait.
> SUBJECT: A large, imposing machine of the same brass-and-glass family,
> almost entirely shrouded under a draped canvas tarpaulin tied with rope —
> only suggestive shapes push through the cloth: one large gear arc, a row of
> gauge domes along the top, pipe elbows at the base.
> DETAILS: Strong, readable outer silhouette with bold contour; drapery folds
> in long confident hatch strokes; the visible pipe elbows and one exposed
> valve wheel at the lower corner are the only uncovered machinery.
> USE CASE: Rendered at 8% opacity as a watermark-ghost — prioritize a
> dramatic silhouette over interior detail.
> + STYLE BLOCK + CONSTRAINTS.

---

## 21. Open Graph card — `app/opengraph-image.png` (1200×630) — TEXT ALLOWED

Generate `1920x1008` (multiple of 16, same 1.9 ratio), quality high; downscale
to 1200×630. Re-running duotone is optional here — ask for the palette
directly.

> SCENE: A wide landscape book-cover composition on aged cream paper
> (#F5EFE0) with a thin double-rule frame inset from the edges (outer rule
> hairline dark, inner rule hairline gold #A98435).
> SUBJECT: Centered title in engraved serif capitals, dark ink (#2A2116),
> reading exactly: "FIELD NOTES FROM LATENT SPACE" — render it once,
> letter-perfect, three centered lines: "FIELD" / "NOTES FROM" / "LATENT
> SPACE". Below it a smaller engraved line reading exactly "SURYA KONDA ·
> AI ENGINEER".
> DETAILS: A small Victorian copperplate vignette flanks the title: an
> engraved compass rose to the left and a small sea-serpent coil to the
> right, both subtle, sepia ink. A thin calligraphic flourish under the
> byline. Plenty of negative space; flat printed look, no gradients.
> USE CASE: A social-share Open Graph card; the title must be perfectly
> legible at thumbnail size.
> CONSTRAINTS: exactly the two text strings above and nothing else — no
> watermark, no extra words, no photographic effects.

---

## Post-production checklist (per SPEC 3.4 / Appendix A)

1. `duotone.sh` every raster: grayscale → levels 12%,88% → tint #2A2116 on
   #F5EFE0 → AVIF q50 + WebP q70 at 1× and 2×.
2. Vector motifs: `vtracer` → SVGO; hand-trace in Figma if dirty.
3. Specimen parts: slice exploded renders in Figma to four transparent
   1200×1600 layers each; verify the site's `dx/dy/rot` frontmatter offsets
   recompose them over `assembled` (tweak frontmatter offsets if needed —
   they are presentation data, not survey data).
4. Paper tile: checkerboard 3×3 to verify seamlessness; fix seams by
   offset-wrap.
5. Total raster budget after compression: ≤1.4MB sitewide.
6. Log each swapped asset in ASSETS.md as the placeholder registry expects.
