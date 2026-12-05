{
  "mode": "review",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Revise before implementation. The owner-requested sections, existing binding reuse, and repository-specific file homes are sound; correct the warning and no-sample contracts, and keep shared text normalization below the section dispatcher.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/reference-instruments-and-rows/design.md: D3, especially lines 279–281; Module & File Placement, configuration.ts and startup.ts responsibilities",
      "finding": "The shared outcome extraction specifies a warning-composition rule that changes existing warnings: startup prefixes each outcome sentence with `row N: `, whereas the existing pending-namespace sentence has no row prefix. The design also assigns composition both to startup and to configuration.ts's acceptedWarning, leaving ownership unclear.",
      "rationale": "Source: extensions/jefferson/configuration.ts:953–965 prefixes unknown-name messages with their row, but appends pending-namespace messages without a row prefix. extensions/jefferson/startup.ts:84–92 filters current facts and calls that single composer. The proposal and design explicitly prohibit changing any warning text. Sharing the outcome decision is appropriate, but it must not conflate a placement's explanatory sentence with the existing warning envelope or introduce two composition paths.",
      "concrete_case": "A row places `model` with a format naming `$taiknr.saved`, and taiknr has not registered at startup completion. Today's warning contains `\"model\" names taiknr, which has not registered`. Following D3's instruction to prefix each sentence produces `row 1: \"model\" names taiknr, which has not registered`, violating the unchanged-warning contract.",
      "recommendation": "Keep placementOutcome responsible for the shared outcome and sentence, and name exactly one warning composer responsible for the existing envelope, ordering, and outcome-specific prefixes. State explicitly that unknown messages retain their row prefix and pending messages retain no prefix. Have startup supply current registry facts to that one path, and pin mixed unknown/pending warnings as well as individual cases."
    },
    {
      "id": "ZO-2",
      "severity": "major",
      "location": "openspec/changes/reference-instruments-and-rows/design.md: D7, lines 433–434, and Risks / Trade-offs, line 714",
      "finding": "The design blanks the format whenever there is no live sample, contradicting the supplied requirement that Rows still show the top-level format. Its rationale treats static format metadata as though it required a live provider read.",
      "rationale": "Source: openspec/changes/reference-instruments-and-rows/specs/reference-overlay/spec.md:489–509 explicitly requires the top-level format with no live sample and includes a released-footer scenario. D4 already retains written formats beside bound states, so obtaining this static fact should not require state selection, rendering, or provider execution. This is a design/spec mismatch, not a request to reopen the settled live-read or containment decisions.",
      "concrete_case": "Rows remains open when the footer is released and sampledAt becomes undefined. An instrument whose top-level format is `$model` must still show `$model` in Format under the spec; D7 and the risk mitigation instead make that column empty.",
      "recommendation": "Separate the no-sample value rule from the no-sample metadata rule. Keep values empty and call no provider code, but specify a static top-level-format path owned by the existing binding/read metadata and used by Rows. Update D7 and its risk mitigation to match the requirement without introducing a second binding or state-selection implementation."
    },
    {
      "id": "ZO-3",
      "severity": "minor",
      "location": "openspec/changes/reference-instruments-and-rows/design.md: Module & File Placement, lines 108–122 and 174–176",
      "finding": "Keeping plainText in reference-content.ts makes the dispatcher both the section composition module and a lower-level normalization dependency of the builders it imports. This creates an avoidable runtime import cycle and undermines the claimed single responsibility of the seam.",
      "rationale": "Source: the design makes reference-content.ts import all three builders through its builder record, while the new Instruments and Rows builders import plainText back from reference-content.ts; Variables will need the same shared helper after extraction. The existing helper is at extensions/jefferson/reference-content.ts:175–183, and extensions/jefferson/format.ts already owns collapse. ESM function declarations may make this cycle executable, but that does not make dispatcher-to-builder-to-dispatcher dependency flow necessary or clean.",
      "concrete_case": "The proposed graph includes reference-content.ts → reference-rows.ts → reference-content.ts and the equivalent Instruments cycle. A change to shared trust-edge normalization consequently belongs to the same module that changes when a section is added, despite those being separate reasons to change.",
      "recommendation": "Move the existing plainText implementation, without duplicating it, to a lower-level shared owner such as format.ts alongside collapse, and have each root-level builder import it directly. Keep reference-content.ts limited to builder selection and orchestration, update the export pin accordingly, and preserve components/reference/'s existing import restrictions."
    }
  ],
  "assumptions": [
    {
      "assumption": "The need for Instruments and Rows, root-level content builders, one section record, and a no-expiry read on the existing binding are settled scope; this review does not reopen them.",
      "status": "verified"
    },
    {
      "assumption": "The current acceptedWarning implementation applies different row-prefix rules to unknown-name and pending-namespace sentences.",
      "status": "verified"
    },
    {
      "assumption": "The supplied spec requires top-level format metadata when there is no live sample, even though live values remain absent.",
      "status": "verified"
    },
    {
      "assumption": "The existing content/view separation and registry can support the proposed sections without another overlay, subscription, cache, or binding.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No files were edited and no tests, typecheck, OpenSpec validation, or interactive terminal checks were run.",
    "The pi-tui export and behavior claims across versions were not independently remeasured; this review relies on the design's recorded compatibility evidence.",
    "The full source and test suites were not exhaustively audited; direct inspection focused on configuration, registration, binding, startup, reference content/view/types, package dependencies, and ADR 0009.",
    "This is Stage 1; there are no implementation edits or Stage 4 changes to audit for post-fix bloat."
  ]
}