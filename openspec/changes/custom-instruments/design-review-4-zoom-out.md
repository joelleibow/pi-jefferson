{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Architectural pass with minor altitude cleanup. All three Stage 1 findings are resolved without extra layers, a parallel rendering pipeline, new dependencies, or speculative caching. Move helper implementations and step-by-step test recipes out of design.md before calling the intermediate zoom-out fully clean.",
  "findings": [
    {
      "id": "ZO4-1",
      "severity": "minor",
      "location": "openspec/changes/custom-instruments/design.md:160-216 (Tests), 319-329 (D3), and 898-914 (D15)",
      "finding": "Review clarifications descend from contracts into helper internals and test mechanics: D3 defines DistributiveOmit, D15 prescribes copier-table typing expressions and Object.fromEntries, and Tests scripts fixture construction, mutations, and callback execution.",
      "rationale": "Zoom-out standard §4 reserves helper internals and implementation recipes for tasks.md or implementation. The architectural requirements are sufficient without these prescriptions: preserve the exclusive variable union, snapshot supported members at arrival without invoking functions, preserve arbitrary map keys, and commit collected expiries after a successful complete footer render. Direct inspection confirms registration-listener.ts:45-126 already owns the copying helpers and shape-pinned tables, while footer-setup.ts:24-34 owns the complete render boundary; neither clarification requires a new architectural construct.",
      "concrete_case": "For a registration posted before startup and mutated afterward, D15 requires specific VARIABLE_COPY/COMPOSED_COPY expressions and Object.fromEntries, while Tests specifies foreground reassignment and addition of an extra variable. An equivalent extension of the existing copier that preserves the posted snapshot and arbitrary keys satisfies the intended behavior but conflicts with the implementation recipe. Similarly, a union-preserving internal type need not use the named DistributiveOmit helper.",
      "recommendation": "Retain the published type contract, internal/provider distinction, exclusive text/composed union, arrival-time snapshot guarantee, retired-member validation precedence, render commit boundary, and test acceptance outcomes. Move the internal type utility, copier expressions, concrete object-construction choice, and detailed fixture/callback instructions into tasks.md or implementation notes; reuse the existing copier and footer boundary."
    }
  ],
  "assumptions": [
    {
      "assumption": "Stage 1 ZO-1 is resolved: D10 gates notice subscriptions and scanning, while D11 schedules repaints for any showing timed piece and commits them at the existing footer render boundary.",
      "status": "verified"
    },
    {
      "assumption": "Stage 1 ZO-2 is resolved: D3 supplies the resolved value and theme to internal foreground callbacks; the published callback receives the value and is adapted at the binding boundary.",
      "status": "verified"
    },
    {
      "assumption": "Stage 1 ZO-3 is resolved: D8 requires both declaration permission and parsed capability, preserving provider opt-in and excluding defaults that no effective state uses.",
      "status": "verified"
    },
    {
      "assumption": "components/variables is a justified presentation-model home with stated inward type dependencies; its datum definitions move from existing instrument modules rather than creating a second vocabulary or rendering path.",
      "status": "verified"
    },
    {
      "assumption": "Namespace watches, late notice subscription opening, and expiry collect-and-commit extend existing registry, feed, footer, and single-timer machinery rather than adding orchestration layers.",
      "status": "verified"
    },
    {
      "assumption": "The scope exclusions remain intact: no taiknr migration, provider timing support, resolver memoization, report command, compatibility aliases, or additional configuration knobs.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No files were edited; tests, type checking, and OpenSpec validation were not executed.",
    "Post-review growth was assessed against the recorded Stage 1 and Stage 2 findings and the current design, not an exact historical design diff.",
    "Implementation conformance, external provider repositories, platform internals, and Joel's live configuration were not validated.",
    "The proposal, design, all four delta specifications, and zoom-out standard were read in full. This assessment covers simplicity, placement, reuse, scope, and altitude rather than exhaustive behavioral correctness."
  ]
}