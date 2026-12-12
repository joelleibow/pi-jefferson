{
  "mode": "council",
  "lens": "council-comprehension",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Resolve the user-visible parsing, bar identity, and failure-handling questions before design, and make refusal messages actionable.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "proposal.md, Open questions O3; specs/statusline/spec.md, Requirement: A bar's name is the one its thresholds watch",
      "finding": "The rule limiting an instrument to one distinct bar argument does not define when two calculations count as the same argument or how a rejected expression is identified.",
      "rationale": "Users need to know whether changing spacing or spelling an expression differently across states will reject their configuration, and what the warning will show.",
      "concrete_case": "A top-level format uses $bar(contextTokens / contextWindow * 100), while a threshold uses $bar(contextTokens/contextWindow*100).",
      "recommendation": "Specify expression identity, including whitespace and literal spelling, with accepted and rejected cross-state examples; specify how the second argument appears in the warning."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "proposal.md, Open questions O4 and O5; specs/statusline/spec.md, Requirements: $bar draws a variable or a calculation; A calculation with no number renders ? and draws 0",
      "finding": "The user-visible handling of Boolean bar operands and numeric readers that throw remains undecided.",
      "rationale": "These cases determine whether an instrument disappears or displays a zero/unknown result, and whether replacing a single-variable bar with a calculation changes behavior.",
      "concrete_case": "A provider exposes a true Boolean flag used by $bar(flag), or its numeric reader throws while evaluating $calc(provider.value * 2).",
      "recommendation": "Choose and document the behavior for both direct and calculated bars and for throwing readers, including threshold selection and whether the whole instrument blanks."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "proposal.md, Open questions Trap 3; specs/statusline/spec.md, Requirements: A format calculation computes with + - * /; A calculation's variable operands read numeric values",
      "finding": "The grammar does not resolve collisions between numeric literals and valid all-digit variable names.",
      "rationale": "The same expression can refer to a constant or a provider reading, producing different results and provider-registration behavior.",
      "concrete_case": "A provider registers an all-digit variable name and a format uses those digits as an operand in $calc(...).",
      "recommendation": "Specify lexical precedence and whether an all-digit name remains addressable in calculations and bars; add examples covering registration and evaluation."
    },
    {
      "id": "C4",
      "severity": "minor",
      "location": "specs/statusline/spec.md, Requirement: A format calculation computes with + - * /",
      "finding": "It is unclear whether a calculation may contain only one operand, since the grammar says operands are joined by binary operators but also allows literal-only calculations.",
      "rationale": "Users cannot tell whether applying calculation formatting to a single value is valid or will reject the document.",
      "concrete_case": "A format writes $calc(contextTokens) or $calc(5).",
      "recommendation": "Explicitly accept or reject single-operand $calc expressions and add examples, including whether their treatment differs from $bar's single-variable argument."
    },
    {
      "id": "C5",
      "severity": "minor",
      "location": "proposal.md, Open question O6; specs/statusline/spec.md, Requirement: A format calculation computes with + - * /",
      "finding": "Malformed-calculation warnings are only required to name the instrument, not the offending expression or reason.",
      "rationale": "An operator cannot reliably locate or repair an invalid expression when an instrument has several formats or calculations.",
      "concrete_case": "An instrument has $calc(1 +) in one state and $calc(2 * ) in another, but the warning identifies only the instrument.",
      "recommendation": "Require warnings to identify the offending written expression and a useful reason, and distinguish configuration rejection from provider-instrument refusal."
    }
  ],
  "assumptions": [
    {
      "assumption": "The two readable spec files correspond to the statusline and reference-overlay capabilities named in the proposal.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Could not enumerate the specs directory with the available read-only tool; additional files, if any, were not checked.",
    "Repository implementation, existing baseline specs, and referenced research and rulings were outside the permitted scope."
  ]
}