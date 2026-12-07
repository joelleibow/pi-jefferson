{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "Add a Modifiers section to the /jefferson overlay, with live examples for formatting modifiers, theme foreground colours and a bar, plus a static timed-visual example. Build the list from existing formatter metadata, evaluate live examples through the same instrument binding path as placed instruments, and expose the validated locale to that builder. The design also makes section memory data-driven, permits builder-provided styling, and describes tests and a staged release.",
  "paraphrase_existing": "The existing overlay has Variables, Instruments and Rows sections, driven by section definitions and content builders, although its remembered-section state is still written as a three-key literal. The formatter privately owns the modifier table and resolves modifier names before foreground colours; instrument bindings supply default thresholds and can draw without scheduling expiry. The configuration already validates a locale for instrument bindings, and the view passes styling through while restoring selection styling after full resets.",
  "recommendation": "Revise the document to specify the builder inputs and row contracts and make the combined archive dry-run reproducible; the overall proposal and existing system are understandable.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "Decisions D3–D5; Module & File Placement",
      "finding": "The modifier-row contract is not fully specified: the document gives the full expressions used for evaluation but does not say what each modifier row writes, identifies, and copies.",
      "rationale": "A reader cannot determine from the document alone whether the Written cell and copy value should be the modifier alone or the full sample expression, or how its identity relates to the example and meaning. The live check expects copying |group, but it does not define the general construction rule.",
      "concrete_case": "For the group modifier, D4 evaluates $totalTokens|group, while migration step 6 asks to copy |group; D3 does not map either value to texts[0], id, name, or shownName.",
      "recommendation": "Specify the ReferenceLine fields for all modifier rows, including Written text, stable identity, copy value, example, and meaning, with one concrete example."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "Decisions D4–D6; Module & File Placement",
      "finding": "The design uses inputs.configuration.locale without establishing whether the existing builder inputs carry Configuration or how that value reaches modifiersPage.",
      "rationale": "Adding locale to Configuration does not by itself guarantee that the section builder can access it. The changed-file list mentions adding the builder to reference-content.ts but does not describe an input-contract or call-site change if configuration is not already present.",
      "concrete_case": "An implementer reaches the instrumentBindings call in D4 and needs inputs.configuration.locale, but the document does not define the inputs shape or its construction.",
      "recommendation": "State the existing builder input contract and configuration flow; if Configuration is not already available, specify the required input and call-site changes."
    },
    {
      "id": "C3",
      "severity": "minor",
      "location": "Decision D5, statement row; Risks / Trade-offs",
      "finding": "The statement-row instructions do not explain how a registry lookup becomes an unmodified sampled value, especially when the variable is unregistered.",
      "rationale": "D4 describes checking the lookup's kind before binding, but D5 says to take each variable's unmodified text and compute a number without explaining the known/unknown lookup handling or how the sample is applied. This leaves the empty-registry and valueless-variable paths difficult to implement consistently.",
      "concrete_case": "With a live sample and an empty registry, the examples should be empty, but the document does not explicitly say how the lead obtains or omits $model and $totalTokens values without dereferencing an unknown lookup.",
      "recommendation": "Describe the lookup, known-variable evaluation against inputs.sample, and unknown or valueless fallbacks for both statement values and the optional numeric parenthetical."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "Migration Plan, steps 1 and 5–7",
      "finding": "The dry-run asks for a copy of branch 1 holding all three changes before specifying how the stacked branches have been combined there.",
      "rationale": "The plan says branch 3 is based on branch 2 and only later directs the merges 3 -> 2 -> 1. Without an integration preparation step, an operator cannot reproduce the stated branch-1 workspace before the six archive commands.",
      "concrete_case": "Before step 7's merges, an operator copies an unmerged branch 1 at step 5 and may lack the reference-instruments-and-rows and reference-modifiers change artifacts.",
      "recommendation": "Specify the exact source revision and integration method for the disposable workspace, including how all three change directories and their latest edits are present without altering the release branches."
    }
  ],
  "assumptions": [
    {
      "assumption": "The review is restricted to the named design.md, so statements about existing implementation and repository layout are evaluated only as documented.",
      "status": "verified"
    },
    {
      "assumption": "Builder input and variable lookup shapes are not fully defined elsewhere within design.md.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Source files, specifications, research, owner rulings and prior designs were not read.",
    "Runtime behavior, tests, version compatibility and performance measurements were not independently verified."
  ]
}