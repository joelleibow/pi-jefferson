{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Pass Stage 4 with one minor altitude-cleanup item. The design preserves the existing responsibility boundaries, adds no speculative layer or mechanism, and now supplies the layout delta missing at Stage 1. Review clarifications have added some task-level detail, but no architectural bloat.",
  "findings": [
    {
      "id": "ZO4-1",
      "severity": "minor",
      "location": "openspec/changes/session-report-variables/design.md:122–163 — “Test files this change touches,” particularly :133–143",
      "finding": "The test-impact section drops from architectural contracts into implementation-task instructions: it specifies replacement test-name and assertion-message strings, constant-reader arguments, and the ordering of entries in a notice-test fixture.",
      "rationale": "Zoom Out Standard §4 places helper internals and implementation mechanics outside design.md. The architectural obligations are to preserve notice assertions, adapt callers to the reader contract, and prove both render-path and notice-path handling of usage-less entries. Exact replacement strings and fixture assembly add another maintenance surface without clarifying those boundaries. The council rulings themselves assign these concrete edits to tasks.",
      "concrete_case": "The session-data-store.test.ts bullet prescribes three exact renamed strings and positions a usage-less assistant entry before the ended message. An implementer preserving the stated behavior but improving a test's wording or fixture organization would unnecessarily diverge from the design despite satisfying its contracts.",
      "recommendation": "Keep the affected test surfaces and required observable proofs in design.md; move exact replacement strings, constant callback arguments, and fixture-order instructions to tasks.md when tasks are drafted. Preserve the settled testing obligations unchanged."
    }
  ],
  "assumptions": [
    {
      "assumption": "The existing data store, host feed, variable presentation files, and shipped composition root are the responsibility boundaries this change should extend rather than replace with new layer directories.",
      "status": "verified"
    },
    {
      "assumption": "The proposed cache-stats.ts is pure accounting/domain logic within the existing data home; the store orchestrates cached readings, the feed adapts host price lookup, variable files own presentation, and shipped.ts owns composition. Their proposed dependency directions remain inward.",
      "status": "verified"
    },
    {
      "assumption": "Existing store caching, independent notice entry reads, token-derived instants, and shipped variable composition provide the required integration seams without another subscription or cache.",
      "status": "verified"
    },
    {
      "assumption": "The fixed dollar and percentage text is not supplied by number-format.ts, whose responsibility is locale-sensitive format modifiers; the shared formatter decision does not duplicate that mechanism.",
      "status": "verified"
    },
    {
      "assumption": "The previously missing MODIFIED source-tree requirement is now present in specs/extension-source-layout/spec.md, resolving Stage 1 finding ZO-1.",
      "status": "verified"
    },
    {
      "assumption": "The supported upstream API does not expose the required cache-accounting helpers, so maintaining one pinned local copy is necessary rather than importing a public upstream helper.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No historical Stage 1 design snapshot or executable diff was available through the read-only tools; change assessment used the recorded Stage 1 and Stage 2 reviews, council rulings, and current artifacts.",
    "No implementation, test run, typecheck, OpenSpec validation, or live check was performed.",
    "The platform research's comparison with globally installed pi 1.7.0 was not independently repeated.",
    "Settled choices about separate entry walks, notice freshness, price freshness, formatter extraction, and datum grouping were checked for architectural consistency, not reopened."
  ]
}