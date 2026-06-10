# AGENTS.md

- docs/SPEC.md is law. Exact values (hex, ms, easings, copy deck, API contracts) are requirements. On any spec conflict or ambiguity: stop and ask, never improvise.
- Package manager: pnpm. Per-phase gate order: pnpm typecheck, pnpm lint, pnpm build, pnpm test:e2e, pnpm gates, pnpm lhci.
- No real secrets ever. External services (Anthropic, Upstash, Resend, embeddings) live behind the spec's interfaces; tests use the mocked SSE doubles from SPEC §15. MARGINALIA_ENABLED=false by default; .env.example documents all vars.
- data/corpus.json is server-only. Enforce the ESLint restriction + bundle check (SPEC §8.4, §17 E8).
- Never fabricate facts: every [FILL] stays a visible placeholder, logged in OPEN-ITEMS.md. No invented metrics, dates, or employer claims.
- Real engravings don't exist yet: generate procedural duotone placeholder SVG/AVIF at the exact paths/dimensions in frontmatter and Appendix A; log each in ASSETS.md as swap-ready.
- Hard design/motion rules: SPEC §3.1 and §7, verbatim. Commit at every phase gate: "gate: phase N".
- docs/ERRATA.md overrides docs/SPEC.md on conflict. Read both before any code.
