{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "The design adds two shared variables: a limit derived from pi’s compaction settings and context window, and a count of compactions on the current branch. Jefferson will read settings on each render sample, cache the limit derivation by its inputs, and count branch entries when the existing scan key changes. The change also updates formatting, documentation, tests, and a live check without adding a default instrument or host subscription.",
  "paraphrase_existing": "Jefferson currently samples context usage into a store, but does not read compaction settings. It already encounters compaction through notices, cache-stat resets, and usage totals, and its feed supplies host readers to the store. Pi resolves compaction settings for the selected model and triggers automatic compaction when context tokens exceed the window minus the reserve.",
  "recommendation": "Revise the design to make the limit’s unknown cases, host-data assumptions, compatibility boundary, and live check independently actionable before implementation.",
  "findings": [
    {
      "id": "COMP-1",
      "severity": "major",
      "location": "Council Obligations: STRUCT-06, C7; Decisions: The reading",
      "finding": "The design says the limit has four unknown cases, but identifies only three: missing context usage, automatic compaction being off, and a setting pi refuses. It does not state the fourth case or define the exact conditions for each.",
      "rationale": "An implementer cannot reproduce the promised number-or-unknown contract or write a complete test matrix from this document alone.",
      "concrete_case": "A sample has a selected model and a reported window, but some other required input is absent; the document does not say whether that is the fourth unknown case or whether to calculate a limit.",
      "recommendation": "Enumerate all four cases with their precise input conditions, including how missing model, missing settings, and missing window are handled."
    },
    {
      "id": "COMP-2",
      "severity": "major",
      "location": "Council Obligations: C4, C6; Decisions: The reading",
      "finding": "The boundary between constructing the in-memory settings manager and resolving compaction settings is unclear. The design promises unknown for a setting pi refuses, but says only the getCompactionSettings call is caught and does not explain whether construction can reject those settings.",
      "rationale": "A reader cannot tell which malformed or refused input is supposed to become unknown and which is supposed to throw.",
      "concrete_case": "SettingsManager.inMemory({ compaction }) rejects a malformed compaction value before getCompactionSettings is called.",
      "recommendation": "Specify the exact expression inside the catch, identify which operations may reject settings, and state the intended outcome for each failure point."
    },
    {
      "id": "COMP-3",
      "severity": "major",
      "location": "Migration Plan: The pi floor and the residual; Council Obligations: C6",
      "finding": "The compatibility explanation identifies getSettings as available from 0.99.0 onward but only discusses 0.74–0.87 as the unsupported residual. It leaves versions 0.88–0.98 and any earlier versions outside that range unclassified despite the wildcard peer range.",
      "rationale": "An operator cannot determine from the design which installed pi versions will load and run Jefferson, or whether another runtime-failure range exists.",
      "concrete_case": "A user installs Jefferson alongside pi 0.95: the document does not state whether that combination is supported or how it fails.",
      "recommendation": "State the supported minimum pi version, the behavior of every relevant older range, and the evidence or explicit uncertainty for unverified versions."
    },
    {
      "id": "COMP-4",
      "severity": "major",
      "location": "Live Check: steps 1 and 5",
      "finding": "The setup places a bar, limit, window, count, and timed count, but no numeric ratio. Step 5 nevertheless requires observing that the ratio reads '?'.",
      "rationale": "The listed configuration does not expose the numeric ratio whose post-compaction text the check asks Joel to verify.",
      "concrete_case": "Joel follows step 1 exactly and runs /compact: the bar can show an empty track, but no $calc ratio is present to show '?'.",
      "recommendation": "Add an explicit $calc(contextTokens / compactionLimit * 100) instrument to the scratch configuration and identify which display should show '?'."
    },
    {
      "id": "COMP-5",
      "severity": "major",
      "location": "Live Check: steps 1–4",
      "finding": "The scratch setup does not provide a usable settings or Jefferson configuration example, identify concrete models and reserve values, or specify which global reserve entry to edit. It also does not say to restore the global edit made in step 4.",
      "rationale": "The project-specific override and instrument syntax, merge precedence, and expected numeric changes cannot be inferred safely from the document; the check can also leave a persistent user setting behind.",
      "concrete_case": "Joel edits a global reserve that is overridden by the project or selected model, sees no change after /reload, and cannot distinguish a bad setup from a defect; the global edit remains after the check.",
      "recommendation": "Provide a complete minimal scratch settings and instrument example with expected values, explicit model selection and override precedence, and a backup/restore procedure for every modified global setting."
    },
    {
      "id": "COMP-6",
      "severity": "major",
      "location": "Council Obligations: O3, C8; Risks / Trade-offs: The count's extra host read",
      "finding": "The design keys the branch count only by sessionId and leafId without explaining the host guarantee that branch contents cannot change while that pair remains equal, including for an initially empty session.",
      "rationale": "Without that prerequisite, a count can remain stale even though its branch has changed; the document gives no alternative invalidation mechanism.",
      "concrete_case": "A branch gains or changes a compaction entry while its session and leaf identifiers remain unchanged, so the scan is skipped and $compactions retains the old value.",
      "recommendation": "State the relevant host immutability and leaf-change guarantees, including empty-session transitions, or define an additional invalidation mechanism."
    },
    {
      "id": "COMP-7",
      "severity": "major",
      "location": "Risks / Trade-offs: A registry refresh that swaps the model object; Council Obligations: C4, CR-3",
      "finding": "The document says the resolver uses provider and id held in the store, but also claims a registry refresh that swaps the model object is reflected on the next sample. It does not explain how the store obtains refreshed model data without a model_select event.",
      "rationale": "A reader cannot verify that the key actually changes or that the resolver receives the same model pair pi uses after a registry refresh.",
      "concrete_case": "A registry refresh replaces the selected model object without model_select and changes its provider or id; the store may still hold the old pair.",
      "recommendation": "Describe the existing per-sample model refresh path and its guarantees, or narrow the claim and specify how stale model information is invalidated."
    },
    {
      "id": "COMP-8",
      "severity": "minor",
      "location": "Context; Goals / Non-Goals; Decisions: The texts and The /jefferson reference",
      "finding": "Several project-specific user-facing terms are used without introduction: Jefferson’s relationship to pi, an instrument and its blanking behavior, the shared set/reference, and the meaning of a last-change instant for $timed.",
      "rationale": "A reader limited to this design cannot connect the host, store, configuration, reference screen, and rendered output without consulting other artifacts.",
      "concrete_case": "A reader sees that an instrument blanks and a neighbour stays, but the document does not explain what an instrument or row neighbour is, or how a shared variable reaches one.",
      "recommendation": "Add a short system and rendering overview defining these terms and showing how a variable becomes displayed text."
    },
    {
      "id": "COMP-9",
      "severity": "minor",
      "location": "Context; Decisions: The /jefferson reference; Risks / Trade-offs",
      "finding": "The reference calls the limit 'the context tokens at which pi compacts automatically', while the trigger is strictly greater than that number. The document also does not define how $bar renders negative, unavailable, or zero-denominator inputs.",
      "rationale": "The wording suggests compaction occurs at equality, and the live-check and risk expectations rely on display behavior the reader cannot derive.",
      "concrete_case": "With window 200000, reserve 16000, and usage exactly 184000, the proposed reference says pi compacts at that number even though the documented trigger does not fire.",
      "recommendation": "Describe the limit as the threshold that usage must exceed, and briefly specify the relevant $calc and $bar behavior for invalid and non-positive ratios."
    },
    {
      "id": "COMP-10",
      "severity": "minor",
      "location": "Council Obligations: CR-3; Decisions: The reading",
      "finding": "The cache key says the compaction settings value is compared 'by value' but does not define equality for the cloned nested settings object or its optional fields.",
      "rationale": "Because getSettings returns a fresh clone, reference equality cannot provide the promised cache hits; different structural comparisons can invalidate differently.",
      "concrete_case": "Two consecutive samples return equivalent but separately cloned model-override objects, potentially with differently ordered keys or omitted optional fields.",
      "recommendation": "Specify the intended structural equality or canonical key and the treatment of optional fields and object-key ordering."
    }
  ],
  "assumptions": [
    {
      "assumption": "The design document is the sole permitted source; referenced specs, research, rulings, and code were not inspected.",
      "status": "verified"
    },
    {
      "assumption": "A branch's contents can change only when its sessionId or leafId changes.",
      "status": "unverified"
    },
    {
      "assumption": "A registry refresh is reflected in the store's held model data without a model_select event.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Source code, referenced specifications, research, rulings, and existing tests were not read.",
    "Actual pi version compatibility, settings rejection behavior, and host branch/model guarantees were not independently verified.",
    "No live check or tests were run."
  ]
}