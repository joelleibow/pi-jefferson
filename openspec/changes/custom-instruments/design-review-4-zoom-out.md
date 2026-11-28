{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Architectural pass with minor altitude cleanup. The revised design resolves all three Stage 1 findings without a parallel pipeline, new dependency, speculative cache, or extra orchestration layer. Keep the clarified contracts and lifecycle boundaries, but move implementation recipes out of design.md before calling the intermediate zoom-out fully clean.",
  "findings": [
    {
      "id": "ZO4-1",
      "severity": "minor",
      "location": "openspec/changes/custom-instruments/design.md:263-276 (D3), 780-795 (D15), and 163-169 (Tests)",
      "finding": "Some review clarifications prescribe helper internals and test mechanics rather than staying at contracts and boundaries: D3 defines DistributiveOmit, D15 pins copier table expressions and Object.fromEntries, and the test section scripts individual mutations and their order.",
      "rationale": "Zoom-out standard §4 explicitly places helper internals outside design.md. The necessary decisions are already expressible as contracts: preserve the variable union, snapshot all supported members at arrival, retain functions without invoking them, preserve arbitrary map keys, and prove later mutation cannot affect checking or rendering. Repository inspection confirms registration-listener.ts:45-126 already owns the copier helpers and shape-pinned tables, so these details extend an existing implementation rather than require a new architectural decision.",
      "concrete_case": "For the revised registration-mutation case, D15 requires specific VARIABLE_COPY/COMPOSED_COPY table typing and Object.fromEntries while the test paragraph requires foreground reassignment followed by adding extra. An implementation that uses the existing copier differently but preserves the posted snapshot and arbitrary keys would satisfy the behavior yet contradict this high-level recipe. Likewise, an equivalent union-preserving internal type would contradict D3's prescribed helper unnecessarily.",
      "recommendation": "Retain the internal/provider type distinction, exclusive text/composed union, snapshot boundary, retired-member validation precedence, and mutation-test acceptance criteria. Move the DistributiveOmit implementation, copier expressions, concrete object-construction choice, and step-by-step test fixture instructions into tasks.md or implementation notes; continue reusing registration-listener.ts's existing copier."
    }
  ],
  "assumptions": [
    {
      "assumption": "Stage 1 ZO-1 is addressed: D10 gates notice subscriptions and scanning only, while D11 schedules expiry repaints for any showing timed piece and names footer-setup.ts as the commit boundary.",
      "status": "verified"
    },
    {
      "assumption": "Stage 1 ZO-2 is addressed: D3 gives foreground its resolved value and theme internally, while the published provider callback receives the value and is adapted at the binding boundary.",
      "status": "verified"
    },
    {
      "assumption": "Stage 1 ZO-3 is addressed: D8 requires both declaration permission and parsed capability rather than unioning the two; provider opt-in is preserved.",
      "status": "verified"
    },
    {
      "assumption": "The proposed components/variables directory has a stated presentation-model responsibility and inward type dependencies; datum-specific definitions move from existing instrument files rather than duplicate them.",
      "status": "verified"
    },
    {
      "assumption": "Namespace watches, late notice subscription opening, and render collect-and-commit are bounded extensions of the existing registry/watch, feed, footer, and single-timer machinery rather than new architectural layers.",
      "status": "verified"
    },
    {
      "assumption": "Owner-settled scope exclusions remain intact: no taiknr migration, provider timing support, resolver memoization, new report command, compatibility aliases, or extra configuration knobs.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No files were edited and no tests, type checking, or OpenSpec validation were executed.",
    "Post-edit comparison used the current design and the recorded Stage 1 and Stage 2 findings; an exact historical design diff was not available through the read-only tools used.",
    "Implementation conformance, external provider repositories, platform internals, and Joel's live configuration were not validated.",
    "All four delta specifications, proposal.md, design.md, and zoom-out-standard.md were read in full; this review is a simplicity, placement, reuse, and altitude assessment rather than an exhaustive behavioral review."
  ]
}