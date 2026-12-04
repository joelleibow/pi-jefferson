{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Architecturally sound after the earlier fixes: no new overlay, binding, cache, subscription, dependency, or speculative layer was introduced. One minor documentation cleanup remains: lift D4 back to boundary and contract level before treating the design as free of altitude drops.",
  "findings": [
    {
      "id": "ZO4-1",
      "severity": "minor",
      "location": "openspec/changes/reference-instruments-and-rows/design.md:153–156 and D4:537–542",
      "finding": "The binding clarification prescribes a private helper's name, closure placement, complete return shape, and internal sequence, then repeats that prescription in the changed-files inventory. This drops below high-level design altitude.",
      "rationale": "Source: zoom-out-standard.md §4 reserves helper internals for tasks or implementation. The relevant architectural decision is that render and drawn reuse one resolution path, while only render forwards expiry and drawn exposes the chosen format inside the existing containment. Existing instrument-binding.ts:540 onward already owns the render internals; specifying resolveAt's exact placement and intermediate state/expiries structure adds implementation coupling without another boundary or user-visible contract.",
      "concrete_case": "An implementation that shares the existing resolution logic and preserves identical text, selected format, containment, and zero expiry forwarding, but uses a differently shaped private result or helper placement, would satisfy the proposal and specs while violating D4's prescribed resolveAt structure. The same prescription must also be maintained in two portions of design.md.",
      "recommendation": "Keep drawn's public contract, topLevelFormat's static/no-provider guarantee, the single shared resolution path, containment, and expiry ownership in design.md. Move the private resolver signature, closure placement, and step inventory into tasks.md or implementation, and summarize rather than duplicate them in the changed-files inventory."
    }
  ],
  "assumptions": [
    {
      "assumption": "The Instruments/Rows scope, section record, root-level builders, and existing-binding no-expiry read are settled requirements, not new abstractions to reopen in Stage 4.",
      "status": "verified"
    },
    {
      "assumption": "The earlier warning finding is addressed: acceptedWarning remains the sole accepted-file composer, unknown messages retain row prefixes, and pending messages retain no row prefix, matching configuration.ts:951–961.",
      "status": "verified"
    },
    {
      "assumption": "The earlier no-sample finding is addressed through static topLevelFormat metadata on the existing bound instrument, without state selection or provider execution.",
      "status": "verified"
    },
    {
      "assumption": "The earlier dispatcher dependency-cycle finding is addressed: plainText moves to format.ts, and builders import only types back from the dispatcher.",
      "status": "verified"
    },
    {
      "assumption": "The proposed module homes fit the directly inspected repository: shared pure placement logic and section flows at the extension root, rendering and geometry in components/reference, binding behavior in components/instruments, and composition in startup.ts.",
      "status": "verified"
    },
    {
      "assumption": "The added per-row cutoff, no-sample not-drawn rule, outcome precedence, and display/copy distinction clarify requested behavior without adding another runtime subsystem.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No files were edited; no tests, typecheck, OpenSpec validation, or interactive terminal checks were run.",
    "Review read the complete design, proposal, all three spec delta files, and zoom-out standard, and compared the current design with the recorded Stage 1 and Stage 2 findings. A complete version-control diff of intermediate design revisions was not available through the read-only tools used.",
    "The pi-tui behavior and compatibility measurements recorded in the design were not independently rerun.",
    "Implementation correctness, exhaustive test coverage, archive execution, and final documentation/ADR numbering remain outside this intermediate architectural review."
  ]
}