{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Pass with one non-blocking altitude cleanup. The feature addresses an explicit reference gap, adds only the section builder the existing architecture expects, and reuses formatting, binding, selection, navigation, and configuration validation rather than creating parallel mechanisms.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "minor",
      "location": "openspec/changes/reference-modifiers/design.md:173-177 and 221-227 (D1 and D3)",
      "finding": "A few passages descend from architectural contracts into exact helper implementation: the complete remembered-state initialization expression, the projection's map expression, and the private classifier's property-test sequence.",
      "rationale": "Zoom Out Standard §4 keeps high-level design at boundaries, data flow, and contracts. The relevant decisions are already clear without these internals: initialize independent state for every SECTIONS key, project private modifier metadata in table order, and classify variants exhaustively. This is an altitude issue only, not a request to reopen the settled mechanisms or export shape.",
      "concrete_case": "When implementing the remembered-state fix in reference-view.ts:174-178 or the new listedModifiers projection in format.ts, an equivalent implementation must now be compared with exact expressions in design.md even though it preserves every section-state and metadata contract.",
      "recommendation": "Keep the initialization invariant, exported signatures, ordering, and exhaustiveness requirement in design.md; move the exact initialization expression and private projection/classifier mechanics to tasks.md or implementation. Retain the separately required width table, declaration shape, and settled behavioral decisions."
    }
  ],
  "assumptions": [
    {
      "assumption": "The existing section record, typed builder seam, and source-less lead row can host Modifiers without new view branches or a separate rendering subsystem; verified directly in reference-content.ts, reference-sections.ts, reference-view.ts, reference-rows.ts, and ADR 0034.",
      "status": "verified"
    },
    {
      "assumption": "instrumentBindings already supplies the shared resolution path and an expiry-dropping drawn reader, so Modifiers need not duplicate bar thresholds, number formatting, or rendering semantics.",
      "status": "verified"
    },
    {
      "assumption": "The new builder's placement directly under extensions/jefferson/ follows the repository's explicit ownership boundary; it is not an unexplained root-level helper placement.",
      "status": "verified"
    },
    {
      "assumption": "The recorded per-frame performance measurements and compatibility measurements for three pi versions are accurate; their evidence was read in michael-council-rulings.md but not independently rerun.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No implementation edits or test execution were performed; this was a read-only Stage 1 design review.",
    "Did not independently reproduce Node 22/26 timings, ICU differentials, or installed-host compatibility measurements.",
    "Did not visually evaluate highlighted inverse, theme colours, or live bar rendering; these remain on the design's explicit owner live-check list."
  ]
}