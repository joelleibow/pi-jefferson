{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "The design moves variables into shared sets so any instrument can use them, and lets a document define its own instruments. Bars and timed pieces explicitly name the variables they use; providers register their variables once and Jefferson checks and isolates provider faults. It also proposes changes to notice subscriptions, expiry repaints, errors, documentation, and migration from the old syntax.",
  "paraphrase_existing": "Today, each instrument declaration owns its own variable names and formatting behavior, even though the underlying readings already come from one store. Notice subscriptions are tied to the notice instrument, and its visibility is based on a stored expiry derived from a single seconds setting. Provider boundaries depend on the instrument name, bar state and drawing clamp independently, and registrations can persist beyond a document read.",
  "recommendation": "Revise the design to make the provider contract, timed-variable lifecycle, rollback, and user-facing syntax actionable without relying on other artifacts.",
  "findings": [
    {
      "id": "C1",
      "severity": "blocking",
      "location": "D4; D9, provider registration contract",
      "finding": "The published registration shape requires `variables` on every registration, while D9 explicitly permits later registrations only when they omit it. The example also states an extension-name type check in a comment but types `extension` as plain `string`, and never defines the promised `VariableDeclaration` shape.",
      "rationale": "A provider author cannot construct a type-correct registration sequence or implement the claimed compile-time check from this document alone.",
      "concrete_case": "An extension registers its shared variables and one instrument, then tries to add another instrument without `variables`; D9 allows this but D4's `Registration` type rejects it.",
      "recommendation": "Show the actual type signatures, including the first and subsequent registration shapes, generic extension-name constraint, and complete provider variable declaration, with a compiling example."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "D12, provider lifecycle; D11, timed pieces",
      "finding": "The delayed-provider-check trigger lists ordinary references, forms and `$bar(ext.x)`, but not `$timed(ext.x, seconds)`. The document does not say whether a timed reference participates in namespace watches or provider validation.",
      "rationale": "The parser and lifecycle implementer cannot tell how a timed-only reference behaves if its provider is absent or later registers.",
      "concrete_case": "A custom instrument contains only `$timed(example.value, 5)` and `example` registers after the document is read; D12's enumerated trigger does not say to create a watch.",
      "recommendation": "State that namespace discovery covers every parsed variable reference, including timed arguments, and specify the delayed-check and missing-provider behavior for that case."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "D11, timed piece and repaint",
      "finding": "The expiry scheduler is described as replacing the whole pending set on every render, but the document does not identify the render boundary, how registrations from all instruments are collected before replacement, or how the pending instant causes a future repaint.",
      "rationale": "The described per-piece callback alone cannot distinguish a complete render from one instrument's resolution or arrange a wake-up when no new events occur.",
      "concrete_case": "Two instruments show timed pieces expiring at different times, or the final timed piece disappears on a render with no registrations; an implementation needs an explicit begin/commit or equivalent lifecycle to retain the earliest expiry and clear stale timers.",
      "recommendation": "Describe the complete render-to-scheduler protocol, including collection/reset, timer scheduling and cancellation, and who invokes each step."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "Migration Plan, Rollback and Version skew",
      "finding": "The rollback section says the old taiknr rows remain placeholders after reverting, while the version-skew table says the previous Jefferson accepts an old-shape provider and the document says taiknr is untouched and remains old-shape.",
      "rationale": "These statements give opposite expectations for the primary recovery procedure, so an operator cannot assess whether rollback restores their footer.",
      "concrete_case": "Revert Jefferson and restore the saved configuration while taiknr remains on its existing registration shape: the rollback text predicts placeholders, but the skew table predicts acceptance.",
      "recommendation": "Reconcile the two statements and spell out the expected taiknr result after the specified revert, including any prerequisites."
    },
    {
      "id": "C5",
      "severity": "major",
      "location": "Module & File Placement, format.ts; D11; Migration Plan",
      "finding": "The design names the `$bar(name)` and `$timed(name, seconds)` grammar but provides no complete grammar or validation rules for the seconds argument and no concrete refusal for malformed timed calls.",
      "rationale": "A user cannot determine what durations are valid, and an implementer cannot derive consistent parsing and error behavior without consulting another artifact.",
      "concrete_case": "It is unspecified whether `$timed(notice, 0)`, `$timed(notice, -1)`, `$timed(notice, 1.5)`, or a nonnumeric second argument is valid and what a user sees if it is not.",
      "recommendation": "State the accepted duration syntax and range, whitespace rules, and error scope and message for malformed calls, or include a self-contained explicit contract."
    },
    {
      "id": "C6",
      "severity": "major",
      "location": "D13–D15; provider contract change hand-off",
      "finding": "The migration hand-off tells providers to remove `shownUntil`, but the lists of retired declaration members to refuse omit it, and D15 says unknown keys are ignored.",
      "rationale": "A provider author and implementer cannot tell whether an old `shownUntil` is rejected with an actionable message or silently ignored, potentially changing behavior.",
      "concrete_case": "A provider migrates the five listed members but accidentally retains `shownUntil`; D13 has no corresponding refusal and D15 may classify it as an ignored key.",
      "recommendation": "Explicitly classify `shownUntil` at the registration boundary and, if refused, include its warning, scope and deduplication alongside the other retired members."
    },
    {
      "id": "C7",
      "severity": "minor",
      "location": "D13, faults table",
      "finding": "Several fault rows do not provide the promised actionable sentence for every condition: the option row omits a `fill` sentence, the unknown-name row cannot identify an unknown form, and the resolver row has no sentence for a promise.",
      "rationale": "Users encountering these distinct failures cannot reliably identify what to change, and implementers must invent behavior the table says is settled.",
      "concrete_case": "A provider returns a promise from a form, or a user writes `fill` without a bar; neither case has a matching complete sentence in its row.",
      "recommendation": "Specify a distinct sentence or explicit parameterized template for each listed condition, including the offending form or option."
    },
    {
      "id": "C8",
      "severity": "minor",
      "location": "D4; Migration Plan, only after the merge",
      "finding": "The only custom-instrument example omits rows, and complete user documentation and the migration table's public placement are deferred until after merge.",
      "rationale": "The first release can reject existing configurations without a complete, published example showing how to define and place the replacement instruments.",
      "concrete_case": "A user updates Jefferson after merge but before the docs pass and needs to convert a broken configuration or place a new `llm` instrument.",
      "recommendation": "Include a complete copyable definition-and-row example and ensure the public migration instructions are available when the breaking change is released."
    }
  ],
  "assumptions": [
    {
      "assumption": "The task permits reading only the named design.md, not its referenced specs, research, source, or rulings.",
      "status": "verified"
    },
    {
      "assumption": "The published registration snippet is intended to guide provider authors rather than merely illustrate unrelated pseudocode.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "All referenced specifications, research, rulings, source files, and existing documentation; this review is strictly based on design.md.",
    "Actual runtime behavior, tests, and whether the referenced guide or migration documentation exists."
  ]
}