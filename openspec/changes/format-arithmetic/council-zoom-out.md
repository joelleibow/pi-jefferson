{
  "mode": "council",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed with the bounded format-language extension, resolving ZO-1 first. Prefer keeping parsing and numeric evaluation in extensions/jefferson/format.ts initially: it already owns name grammar, lookup, pending providers, modifiers and refusal context, so a general expression subsystem or new dependency would add indirection without replacing those responsibilities. Reuse numberOf for numeric eligibility, formatNumber for result text, inspectFormats/stateFormats for operand discovery, and the binding's existing once-per-sample bar slot for threshold selection. Keep reference content in reference-modifiers.ts and painting roles in components/reference; neither the view nor the bar visual should learn arithmetic. No compaction, provider-contract, new-variable, caching or release work is needed.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/proposal.md:11,32; specs/statusline/spec.md: Requirement \"$bar draws a variable or a calculation\" and Requirement \"A format calculation computes with + - * /\"",
      "finding": "The delta adds overlapping literal and variable grammars without resolving their priority in an existing single-name bar. The proposal's open question assumes a numeric literal takes precedence, but that changes an already accepted format despite R6's compatibility promise.",
      "rationale": "The existing name grammar at extensions/jefferson/format.ts:206 accepts 1.5 as a namespaced variable, and the existing bar path treats its argument as that name. Michael's orientation Trap 3 confirms this measured behavior. Simply sharing a numeric-first calculation tokenizer with legacy bars turns a provider lookup into a constant, bypassing pending-name checks, operand blanking and the provider's numeric reading. This is a language-boundary responsibility, not something downstream lookup or rendering should patch.",
      "concrete_case": "An extension named 1 provides variable 5 with known text and numeric value 80, and an existing instrument writes $bar(1.5). Today it draws 80 and thresholds watch 80. Numeric-first parsing would instead draw 1.5 and select a different threshold state; before that provider registers it could render a constant rather than remain pending.",
      "recommendation": "Resolve the lexical contract in the delta before design. Prefer preserving the legacy single-name interpretation for $bar arguments that already satisfy the complete name grammar, with calculation-token priority used in $calc and operator-bearing bar expressions; a constant bar can then be written $bar(1.5 + 0). Add scenarios for the registered and pending numeric provider cases and document the distinction. Do not introduce registry-dependent token classification or a compatibility setting. If numeric-first single-argument bars are retained instead, explicitly reconcile that breaking change with R6 rather than claiming all existing formats remain unchanged."
    }
  ],
  "assumptions": [
    {
      "assumption": "Owner rulings R1–R7 are binding and newer than the orientation; arithmetic syntax and the sixth overlay group are therefore settled, not alternatives to revisit.",
      "status": "verified"
    },
    {
      "assumption": "The repository has no existing arithmetic parser to reuse; its installed runtime dependency is lodash-es, while format.ts already provides the relevant grammar and lookup boundaries and number-format.ts provides Intl formatting.",
      "status": "verified"
    },
    {
      "assumption": "The proposal leaves file placement open rather than committing to an unjustified new file; retaining arithmetic in the existing format-language module is sufficient at this stage.",
      "status": "verified"
    },
    {
      "assumption": "No real-world provider using an all-digit namespace and variable has been demonstrated; ZO-1 is based on the supported contract and existing parser behavior, not observed adoption.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No implementation or design.md exists in the supplied change directory; implementation-layer dependency flow and post-edit bloat cannot yet be reviewed.",
    "Tests and formatter probes were not executed; Node 22/26 output evidence comes from the supplied research and orientation.",
    "External npm advisories, sibling-provider implementation and the complete archived owner-ruling history were not independently rechecked.",
    "Detailed refusal wording, throwing numeric-reader behavior and Boolean compatibility in lone-name bars remain explicit design decisions; no parallel mechanisms are recommended for them."
  ]
}