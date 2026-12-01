{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Pass Stage 4 on scope, reuse and responsibility placement, with one minor altitude cleanup. The clarifications introduce no new production layer, dependency, source file or speculative mechanism; however, the test-placement table now contains procedural detail that belongs in tasks or implementation.",
  "findings": [
    {
      "id": "ZO4-01",
      "severity": "minor",
      "location": "openspec/changes/state-based-instruments/design.md:128–129 — Module & File Placement, tests/registration.test.ts and tests/configuration.test.ts rows",
      "finding": "The test-placement rows mix architectural ownership and required proofs with detailed test-construction instructions.",
      "rationale": "The zoom-out standard §4 keeps design.md at boundaries, data flow and contracts. Naming the real listener/registry/field-store integration boundary is appropriate, but prescribing individual fixture helpers, lifecycle callbacks, copied registration shapes, exact test names and assertion instants makes the placement table an implementation recipe. These details do not add a production layer, but they are document bloat and obscure the responsibility mapping.",
      "concrete_case": "For the composed-only-in-active regression and timed-notice regression, these rows prescribe useTempAgentDir, writeAgentDocument, harness, line, readWithProvider, particular existing fixtures, and sampledAt values 4_000 and 8_000. A harmless fixture refactor would invalidate these design instructions while leaving the required composed-text and notice-expiry behavior unchanged.",
      "recommendation": "Keep each row's ownership and the required behavioral proof, including the requirement to exercise document reading through the real registration boundary. Move fixture assembly, helper names, callback sequencing and exact assertion setup into tasks.md or the eventual tests. Do not change the settled behavior or expand the test framework."
    }
  ],
  "assumptions": [
    {
      "assumption": "The existing configuration reader, format inspector, per-state bindState and per-sample outcome cache provide the mechanisms needed; the design extends these rather than introducing parallel services.",
      "status": "verified"
    },
    {
      "assumption": "The proposed module placement follows existing responsibility boundaries and import direction: configuration orchestrates validation, instrument-binding adapts and binds, the listener owns bus ordering, and the internal variable model supplies capability types.",
      "status": "verified"
    },
    {
      "assumption": "The current listener accepts the registration before declaring its fields, so moving the declaration repairs the ordering at the boundary that owns it.",
      "status": "verified"
    },
    {
      "assumption": "The Stage 1 report and settled council rulings approve the existing one-shot join, compile-time option-set tie and documentation deferrals; those decisions need not be reopened.",
      "status": "verified"
    },
    {
      "assumption": "The reported test counts and throwaway-clone measurements are accurate.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No tests or typecheck were executed; this was a read-only review.",
    "No historical design snapshot or revision diff was available for a line-by-line Stage 1 comparison; the comparison used the persisted Stage 1 and Stage 2 reports and the settled rulings.",
    "External provider implementations and platform behavior were not independently executed.",
    "Detailed implementation correctness and exhaustive test adequacy were outside this zoom-out pass."
  ]
}