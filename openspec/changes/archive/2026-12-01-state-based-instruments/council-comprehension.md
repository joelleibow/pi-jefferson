{
  "mode": "council",
  "lens": "council-comprehension",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Resolve the compatibility and threshold-fallback contradictions, and specify when deferred validation completes and recovers.",
  "findings": [
    {
      "id": "COMP-1",
      "severity": "major",
      "location": "specs/statusline/spec.md — “An instrument answers to one flag”; “A document that writes neither key”",
      "finding": "The unconditional one-flag limit conflicts with the promise that instruments without either new key behave exactly as before.",
      "rationale": "The limit requires rejection based on the instrument's formats even when state-based selection is not used; the compatibility scenario says those instruments change nothing.",
      "concrete_case": "An existing instrument with no active or inactive setting names two distinct provider Boolean variables in its format. The one-flag requirement rejects it, while the compatibility requirement says its rows must render as today.",
      "recommendation": "Apply the one-flag validation only when at least one state key is configured, including in a threshold, or explicitly revise the compatibility promise."
    },
    {
      "id": "COMP-2",
      "severity": "major",
      "location": "specs/statusline/spec.md — “Inside a threshold the two keys layer as format does”; “One of the two formats written alone is enough”",
      "finding": "The statement that a threshold writing only format shows it only while the flag is unreported contradicts the missing-state fallback.",
      "rationale": "A reported state with no corresponding key must fall back to the effective format, which can be the threshold's format.",
      "concrete_case": "The top level writes active but not inactive; the selected threshold writes only format; the provider reports false. The missing-state rule selects the threshold format, but the threshold requirement says that format shows only before a report.",
      "recommendation": "State that a threshold format is used when the value is unknown or the selected state key is absent after threshold layering, and add this case as a scenario."
    },
    {
      "id": "COMP-3",
      "severity": "major",
      "location": "specs/statusline/spec.md — “The check waits for the flag's field declarations”",
      "finding": "The deferred-check contract does not define when startup is considered complete or what happens if a provider registers after the missing-provider warning.",
      "rationale": "An operator cannot tell how long blank rows are expected, and an implementation cannot distinguish a provider that never registers from one that will register later. The specification also does not say whether a held instrument recovers automatically.",
      "concrete_case": "Jefferson loads the document first, startup completes and the namespace warning is emitted, and the provider subsequently registers and reports its flag.",
      "recommendation": "Define the lifecycle boundary that triggers the warning, the held instrument's behavior before and after it, and whether late registration revalidates and restores the instrument; add a late-registration scenario."
    }
  ],
  "assumptions": [
    {
      "assumption": "The proposal's single modified capability, statusline, identifies the delta spec at specs/statusline/spec.md.",
      "status": "verified"
    },
    {
      "assumption": "Existing documents may contain formats naming multiple distinct Boolean variables without using the new keys.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "The read tool cannot list directories, so other files potentially present under specs/ could not be discovered or checked.",
    "Existing source, baseline specifications, research, and referenced rulings were not read."
  ]
}