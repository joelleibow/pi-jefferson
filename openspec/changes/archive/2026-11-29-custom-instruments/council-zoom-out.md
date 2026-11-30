{
  "mode": "council",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design after reconciling the provider numeric-failure contract. Shared variable definitions solve the actual ownership problem; reuse the existing parser, binding/state selection, registry, provider-field view and timed visual rather than introducing a second rendering or custom-instrument pipeline. The design should assign the shared-variable responsibility a justified home and preserve inward dependencies; do not turn the neighbouring spinner or provider-timing follow-ups into implementation scope.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/custom-instruments/specs/instrument-registration/spec.md:140-172, requirement “Provider code costs one entry and no more”",
      "finding": "The requirement says an out-of-type numeric result blanks the instrument, but its “A bar that returns text” scenario requires the same result to draw an empty track. These prescribe different policies at the provider boundary.",
      "rationale": "This is precisely where reusing the current adapter unchanged produces the wrong result: instrument-binding.ts:230-237 converts an invalid numeric result into undefined, while the new shared-variable/bar contract distinguishes unknown data (blank) from a known nonnumeric value (empty track). Leaving both outcomes normative invites a provider-specific normalization path that disagrees with the shared bar rule. The owner explicitly requires nonnumbers to draw zero.",
      "concrete_case": "A registered provider variable has known text and its numeric resolver returns \"50\" or NaN. A custom instrument draws `$bar(taiknr.saved)`. The requirement's opening sentence demands that the instrument and label disappear, whereas lines 169-172 demand an empty track and one fault report.",
      "recommendation": "State one policy for returned invalid numeric values: report the provider contract fault once, normalize the known nonnumeric result to zero, and retain the instrument with an empty track. Separately specify thrown numeric callbacks and genuinely unknown variables so their containment/blanking behavior is not conflated with returned nonnumbers. Feed the resulting numeric normalization into the existing binding's state choice and drawing rather than implementing provider-only bar semantics."
    }
  ],
  "assumptions": [
    {
      "assumption": "The newest owner rulings, including the intentional taiknr break and bar-based thresholds, override older recommendations; these settled choices are not reopened.",
      "status": "verified"
    },
    {
      "assumption": "There is no existing shared-variable source module to reuse wholesale; current variables and forms live on instrument declarations, while the parser, instrument binding, threshold rules, provider field isolation and timed visual already supply the necessary surrounding machinery.",
      "status": "verified"
    },
    {
      "assumption": "The repository's only runtime dependency is lodash-es; the proposed change needs no new template engine or dependency.",
      "status": "verified"
    },
    {
      "assumption": "File placement and the variable contract remain design decisions rather than missing implementation commitments in this pre-design proposal.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No design.md exists in the reviewed change directory, so final source-file placement, layer boundaries and any post-design abstraction growth cannot yet be audited.",
    "Tests and type checking were not executed; the recorded 648-test baseline was not independently reproduced.",
    "External prior-art implementations and pi platform typings were not independently checked beyond the supplied research.",
    "The taiknr repository and Joel's live configuration were not inspected; both are outside this repository-only review."
  ]
}