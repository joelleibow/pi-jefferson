{
  "mode": "review",
  "lens": "council-comprehension",
  "paraphrase_proposes": "The design adds eleven session-report variables by extending the cached session readings and registering new variable groups, while deriving three token figures from existing totals. It moves the cache-miss calculation into a shared module used by both the store and the notice, and supplies both with a shared cache-read price lookup. It preserves the existing notice behavior, subscriptions, defaults, and provider contract, then schedules documentation and archival work after implementation.",
  "paraphrase_existing": "According to the document, pi's session report calculates its figures from all session entries, including entries on other branches, and the extension must reproduce those calculations because pi does not export them. Jefferson already caches session usage and the latest response usage by session and leaf, while its notice independently scans fresh entries and contains a copy of pi's cache-miss rule. The notice is active only when a placed instrument can reference it; the store refreshes its cached derivation during rendering.",
  "recommendation": "Revise the design to make the variable and accounting contracts understandable on their own, reconcile the traversal description, and clarify the live-check gate.",
  "findings": [
    {
      "id": "C1",
      "severity": "major",
      "location": "D4, D8–D9; Module & File Placement",
      "finding": "The design does not name all eleven user-facing variables or map the five message-count readings to their variable names.",
      "rationale": "A reader cannot enumerate the promised public API or tell which configuration names to register from this document alone. Internal instant names such as messageUser are not stated to be the public variable names.",
      "concrete_case": "An implementer registers the five fields in messageCounts and needs to know the exact spelling of the user, assistant, tool-call and tool-result variables; the document gives only $totalMessages explicitly.",
      "recommendation": "Add a table listing all eleven exact variable names, their source reading or formula, and their corresponding instant where applicable."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "D1–D4; Risks / Trade-offs",
      "finding": "The message-count and cache-rebilling calculations are named but not defined: the document does not explain what counts as each message or tool call, what qualifies as a miss, or how the noise floor, resets and cache-warm predecessor affect the result.",
      "rationale": "These are project-specific behaviors central to the change; naming pi's scan and listing its ingredients does not let a reader understand or independently implement the contract. Referring to other artifacts does not explain those behaviors in this design.",
      "concrete_case": "For a session containing an assistant response with multiple tool-call blocks followed by a compaction and a cache-read drop, a reader cannot determine the five counts or whether the drop is a counted miss.",
      "recommendation": "Summarize the classification and miss-detection rules, including reset and predecessor behavior, with at least one illustrative example and a precise pointer to the authoritative detailed contract."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "D4, D7–D8, D12",
      "finding": "The design says the three new token figures are arithmetic over totals but does not give their formulas or explain how $promptTokens differs from the existing $inputTokens.",
      "rationale": "These names overlap conceptually, and the document specifically promises to preserve the old meaning. Without formulas, readers cannot tell which totals participate or verify the percentage and zero-denominator behavior.",
      "concrete_case": "Given nonzero input, cache-read and cache-write token totals, a reader cannot compute $promptTokens, $uncachedTokens or $cachedPercent, or explain their relationship to $inputTokens.",
      "recommendation": "State each formula and the existing $inputTokens meaning using the actual total-field names, and specify the displayed unknown value when the prompt total is zero."
    },
    {
      "id": "C4",
      "severity": "minor",
      "location": "Goals 1; D2; Risks / Trade-offs: The scan's cost grows",
      "finding": "The design calls for figures from 'the one entry scan' and describes 'the walk' as running once per render, but D2 specifies two distinct full walks inside one cached derivation, plus a fresh notice walk at message_end.",
      "rationale": "The inconsistent terminology obscures the actual traversal count and can lead implementers or reviewers to expect a single pass or misjudge the cost.",
      "concrete_case": "When reviewing a render that invalidates the cache, a reader may expect one session-entry traversal from Goal 1 even though D2 requires the store walk and the cache-stats walk.",
      "recommendation": "Describe one cached derivation containing two walks, distinguish it from the notice's fresh walk, and use consistent traversal terminology throughout."
    },
    {
      "id": "C5",
      "severity": "major",
      "location": "Migration Plan: Post-merge hand-off; Joel's live check",
      "finding": "The live-check gate is contradictory: 'Nothing is done until' Joel watches the change, but the next sentence says that if the check waits for a merged installation, only the archive waits and no other step does.",
      "rationale": "The hand-off already places the docs pass after merge, so readers cannot tell whether documentation, merge, or other steps may proceed while the live check is pending.",
      "concrete_case": "The change is merged but Joel cannot inspect it until the merged version is installed; the docs owner cannot determine whether to start the post-merge docs pass or wait for his check.",
      "recommendation": "List the exact steps gated by the live check and the steps allowed to proceed while it is pending; replace the blanket 'Nothing is done' wording with that explicit ordering."
    }
  ],
  "assumptions": [
    {
      "assumption": "The comprehension review is limited to the design document, even where it cites other artifacts for details.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "The cited specs, research, rulings, source files and tests were not opened; their detailed contracts and consistency with the design were not verified.",
    "No implementation, commands or live operational check were run."
  ]
}