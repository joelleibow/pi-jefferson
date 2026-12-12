{
  "mode": "review",
  "lens": "council-catalyst",
  "paraphrase_proposes": "Add `$compactionLimit` and `$compactions` under the existing Context heading without changing defaults, providers, or subscriptions. Sample the selected model’s unclamped window-minus-reserve limit using pi’s live settings and resolver, and derive the count from the current branch using session and leaf IDs. Expose both as numbers for existing formatting functions.",
  "paraphrase_existing": "The proposal describes Jefferson as already sampling context usage on render and keying its entry scan by session and leaf, but exposing neither the compaction limit nor the branch’s compaction count. A named unknown variable already blanks its instrument, and existing arithmetic can divide by a published variable but cannot express the missing parenthesized denominator itself.",
  "recommendation": "Revise the timing and settings scenarios before approval. Keep the native resolver, unclamped limit, and subscription-free sampling, and clarify that reading the cached count on a render does not require walking the branch again.",
  "findings": [
    {
      "id": "CAT-1",
      "severity": "major",
      "location": "specs/statusline/spec.md — The compaction count is a variable; specs/session-data-store/spec.md — Freshness never exceeds the host’s delivery",
      "finding": "The spec promises `$timed(compactions, 8)` after each compaction, but the declared input is a sampled branch count, not a stream of compaction events.",
      "rationale": "A change in the sampled number is neither necessary nor sufficient to identify a new compaction. A branch move can change the number without a compaction, and multiple appends before a render collapse into a single observed change.",
      "concrete_case": "The last render saw count `1` on branch A. Before the next render, the host moves to an uncompacted branch B and appends its first compaction. The next sample still reads `1`, so a timer keyed to the count has no change to observe.",
      "recommendation": "Separate the count from event notification: say that `$timed(compactions, 8)` follows the existing timer semantics for observed count changes. Add scenarios for a branch move that changes the count and an equal-count sample that does not restart the timer. This preserves the no-subscription design, with the explicit trade-off that it is not an alert for each compaction. If per-event alerts are required, specify them separately against host event delivery and repaint behavior."
    },
    {
      "id": "CAT-2",
      "severity": "major",
      "location": "specs/session-data-store/spec.md — The reserve is the one pi resolves / A value pi accepts",
      "finding": "The acceptance scenario expects an unknown limit for `compaction.enabled: \"no\"` while saying pi tests the value by truthiness.",
      "rationale": "The nonempty string `\"no\"` is truthy in JavaScript. If pi accepts it without normalization, an unknown result conflicts with native parity; if pi normalizes or rejects it first, truthiness of the raw setting is not the reason.",
      "concrete_case": "With valid usage, a 200,000-token window, and a resolved 50,000-token reserve, an accepted raw `\"no\"` stays truthy and yields `150000` under the stated rule; the scenario instead requires unknown.",
      "recommendation": "Verify this fixture against pi’s actual check and make the outcome and explanation match. If it is accepted unchanged, require a known limit; if it is normalized or rejected, name that step. Keep the scenario anchored to pi’s behavior rather than introducing Jefferson-side coercion."
    },
    {
      "id": "CAT-3",
      "severity": "minor",
      "location": "proposal.md — Impact / The store and the feed; specs/session-data-store/spec.md — Freshness never exceeds the host’s delivery",
      "finding": "The proposal can be read as requiring a branch walk on every render, while the delta keys the count on session and leaf IDs.",
      "rationale": "The limit needs live input on each sample; the branch count can stay current by checking the host’s session and leaf IDs on each sample and recomputing only when the key changes. Sharing the sampling point does not require sharing the recomputation cadence.",
      "concrete_case": "On a long branch, repeated renders without an append or a leaf move still need fresh context usage and settings. Walking the whole branch on every one of those renders adds work without producing a fresher count.",
      "recommendation": "State explicitly that each render reads the count but only a key change recomputes it. Reuse the existing walk only if it traverses the current branch, not session-wide entries. The cache adds invalidation state and depends on the host’s session/leaf identity contract; cover appends and `/tree` moves in tests."
    }
  ],
  "assumptions": [
    {
      "assumption": "The delta defines `$timed(compactions, 8)` in terms of the count’s last change and adds no compaction subscription.",
      "status": "verified"
    },
    {
      "assumption": "Pi 1.4.0 accepts `compaction.enabled: \"no\"` and passes it unchanged into the trigger’s truthiness check.",
      "status": "unverified"
    },
    {
      "assumption": "The host changes its reported leaf ID for every append relevant to the branch count and exposes the new leaf on a subsequent render.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Only the proposal and the two delta files for the capabilities named in it were read. The read tool cannot enumerate the specs directory, so no independent check for additional files was possible.",
    "Pi source and runtime behavior, the current Jefferson timer implementation, inherited specs, and referenced research and owner rulings were outside the authorized artifacts."
  ]
}