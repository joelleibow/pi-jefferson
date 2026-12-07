{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Revise two boundary contracts before proceeding: budget the overlay against margin-adjusted height, and specify how the existing instrument-specific containment becomes usable for per-variable content reads. The report replacement, component placement, host utility reuse, and lack of timers or caches otherwise address the root problem simply.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/reference-overlay/design.md — D1 and D3; node_modules/@earendil-works/pi-tui/dist/tui.js:861-949,984-1042",
      "finding": "The height budget uses the terminal's full row count even though the overlay-options object reserves a one-row top and bottom margin. Removing maxHeight does not make those rows available to the component.",
      "rationale": "The inspected compositor calculates available height after margins and clamps the overlay's starting row to at least the top margin. It does not shrink an over-tall component when maxHeight is absent. Consequently, returning terminal.rows lines places the last line outside the viewport. This undermines the design's core promise that it budgets its own complete frame and keeps the highlighted line visible. This is an integration gap between the newly selected geometry and budget, not a challenge to the settled short-terminal priority.",
      "concrete_case": "On a two-row terminal, D3 returns hints followed by the highlighted line. D1's margin: 1 forces the overlay's starting row to 1; the highlighted line lands at viewport row 2, outside the two-row viewport. On a sufficiently populated 24-row terminal, the specified 24-line rendering similarly loses its bottom edge.",
      "recommendation": "Define one geometry contract shared by wiring and the view: derive the usable height from terminal rows and the actual vertical margins, and apply D3's priorities and art threshold to that usable height. Explicitly resolve the tiny-terminal case where margins consume the viewport, without duplicating margin constants or relying on compositor clipping. Test the rendered result through the host layout arithmetic, not only the view's returned lines."
    },
    {
      "id": "ZO-2",
      "severity": "major",
      "location": "openspec/changes/reference-overlay/design.md — Module & File Placement, changed instrument-binding.ts entry, and D8; extensions/jefferson/components/instruments/instrument-binding.ts:330-356; extensions/jefferson/registration.ts:28-32",
      "finding": "The claimed reuse of containProvided has no compatible contract or fault-reporting path in the proposed builder. The existing function is already exported and wraps a BoundInstrument, rather than executing an arbitrary variable read.",
      "rationale": "Its current signature requires a BoundInstrument, namespaces, and a fault recorder; it returns an Instrument whose render fallback is an empty string and whose escaped-fault report is namespace-scoped instrument wording. D8 instead needs a plain-data per-variable operation, a variable-scoped fault, and unknown fallback lines. The proposed referenceContent(sample, sets, source) receives neither a recorder nor a containment capability, and VariableSet carries neither. Simply exporting the existing function therefore cannot provide the promised boundary. Manufacturing a fake instrument to reuse it would also place reference content construction behind an unrelated footer abstraction.",
      "concrete_case": "A selected provider variable returns an object whose then getter throws. Its adapter lets that escape, as the design documents. The three-argument builder has no defined way to invoke the existing instrument wrapper over its line-building operation and record the required variable-scoped warning; using that wrapper unchanged would instead report an instrument failure under the extension namespace.",
      "recommendation": "Keep the settled single-boundary policy, but document the minimal shared containment operation and its ownership, callback/fallback contract, and variable-scoped reporting path. Adapt the existing instrument wrapper to reuse that operation where appropriate, and wire the existing ledger capability from startup into the builder without passing host or instrument types into content construction. Name the affected files and imports; do not add a second independent catch policy or synthetic instruments."
    }
  ],
  "assumptions": [
    {
      "assumption": "The existing report resolves and sanitizes variable text through format.ts, so replacing its presentation does not require a parallel format implementation.",
      "status": "verified"
    },
    {
      "assumption": "The proposed drawing directory has a distinct responsibility from the existing variables, row, and visuals directories; the top-level builder placement is explicitly settled by the delta and council.",
      "status": "verified"
    },
    {
      "assumption": "The installed pi compositor respects vertical margins when positioning an overlay even when maxHeight is omitted.",
      "status": "verified"
    },
    {
      "assumption": "The current containProvided API is an instrument wrapper and is already exported; VariableSet does not expose a fault reporter.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No implementation was edited or executed, and no test suite was run.",
    "Interactive terminal behavior, clipboard delivery, and the approved wordmark's visual fidelity were not exercised.",
    "Stage 4 post-edit bloat is outside this initial review."
  ]
}