{
  "mode": "council",
  "lens": "council-zoom-out",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed with the existing-module approach; correct the two contradictory requirement clauses before design. No new selection framework, dependency, or source directory is warranted.",
  "findings": [
    {
      "id": "ZO-1",
      "severity": "major",
      "location": "openspec/changes/state-based-instruments/specs/statusline/spec.md — “An instrument answers to one flag”",
      "finding": "The unconditional one-flag limit rejects existing instruments that write neither new key, contradicting the explicit byte-for-byte compatibility promise.",
      "rationale": "The settled one-selector rule resolves ambiguity when active/inactive selection is requested; it need not constrain ordinary formats that request no selection. Source inspection confirms inspectFormats currently limits bars and composed variables, not ordinary Boolean variables (extensions/jefferson/format.ts:757–790). Applying the new refusal universally would broaden validation beyond the root problem and turn the proposal's claim that existing requirement behavior does not change into a false statement.",
      "concrete_case": "An existing definition with format \"$ext.working · $ext.connected\", where both matching provider fields are declared boolean and neither active nor inactive is written, currently renders both variables. The new unconditional MUST permits or requires rejecting that document and rendering the default row instead.",
      "recommendation": "Scope the second-flag refusal to instruments writing active or inactive anywhere in their settings, including thresholds. Add a preservation scenario with two Boolean variables and neither key. This preserves the settled single-selector rule without imposing a new restriction on unrelated instruments."
    },
    {
      "id": "ZO-2",
      "severity": "minor",
      "location": "openspec/changes/state-based-instruments/specs/statusline/spec.md — “Inside a threshold the two keys layer as format does”, final normative sentence",
      "finding": "The claim that a threshold writing only format shows it only before a report omits the condition that both Boolean-state keys are inherited.",
      "rationale": "The preceding requirement explicitly accepts either key alone and uses format when the selected key is absent. Michael's trap 8 and this section's scenario correctly describe the narrower case with both top-level keys. The normative sentence generalizes that example into a conflicting rule; preserving the existing layering mechanism requires no special threshold behavior.",
      "concrete_case": "The top level writes active: \"working\" but no inactive; a threshold at 90 writes format: \"$ext.working · high\"; the percentage is 95 and the reported flag is false. The single-key fallback requirement says to render the threshold's format, while this sentence says that format can show only before a value is reported.",
      "recommendation": "Qualify the sentence with “when both active and inactive are inherited” or state the general rule: the effective threshold format renders when the report is unknown or its selected key is absent. Add the false-report/active-only example as a cross-feature scenario."
    }
  ],
  "assumptions": [
    {
      "assumption": "Owner rulings R1–R3 and Michael's settled decisions govern the feature; whole-format replacement, per-instrument settings, provider opt-in, and unknown-value fallback are not reopened.",
      "status": "verified"
    },
    {
      "assumption": "The existing binding, format inspector, field store, and registration wiring supply the necessary extension points without introducing a parallel state-selection subsystem.",
      "status": "verified"
    },
    {
      "assumption": "The repository has no dependency that needs to be added for this feature: provider field storage, format parsing/rendering, threshold layering, and per-sample binding selection already exist.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No implementation or test suite was executed; inspection was read-only.",
    "A design has not yet been supplied, so the final binding representation, single Boolean-member extension, and precise join-order fix remain for design review.",
    "External prior-art sources were assessed through research-chidi.md rather than independently fetched.",
    "Provider source and Joel's live configuration were not independently inspected; their relevant facts were taken from the required research and orientation."
  ]
}