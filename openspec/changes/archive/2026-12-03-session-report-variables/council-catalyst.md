{
  "mode": "review",
  "lens": "council-catalyst",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Keep the single entry scan and the eleven additive variables. Before design sign-off, distinguish the shared miss calculation from notice policy, define the lifetime of the rate reader, and correct the derived-token timestamp scenario.",
  "findings": [
    {
      "id": "CAT-01",
      "severity": "major",
      "location": "proposal.md — What Changes and Impact; specs/session-data-store/spec.md — The store holds the session's cache re-billing",
      "finding": "The proposal says the notice and the session figures read one scan, then leaves open whether the notice walks the entries itself. It does not distinguish sharing the miss calculation from sharing the traversal or the notice's final selection.",
      "rationale": "There is no need to choose between duplicating pi's rule and changing what the notice shows. One append-order scan can evaluate the ungated miss rule once, accumulate the report figures, and apply notice-specific response eligibility and display policy separately.",
      "concrete_case": "If the last raw miss is on an aborted response, it must contribute to `$cacheMisses` but cannot become the notice. Caching just that raw miss does not tell the notice which response it is allowed to consider; reusing only the selected notice would instead omit misses from the report.",
      "recommendation": "Specify whether the guarantee is one physical traversal or one implementation of the rule. Prefer one cached scan with separate report aggregates and the minimal notice candidate needed by the existing policy; preserve the notice's response scope and one-slot behavior. This adds a small result contract and couples the two consumers to the scan's lifecycle, but does not require retaining every miss or adding a subscription."
    },
    {
      "id": "CAT-02",
      "severity": "major",
      "location": "proposal.md — Impact (The store and the feed); specs/session-data-store/spec.md — Expensive derivations are bounded and invalidated by name",
      "finding": "The leaf-keyed scan now depends on cache-read prices as well as session entries, but the contract does not say whether that rate reader is stable for the lifetime of a cached result.",
      "rationale": "The same-key reuse guarantee is sound only if every input to the cached result is stable. A second entry traversal is unnecessary if pricing alone can change.",
      "concrete_case": "If a past miss's historical provider/model rate is unavailable at the first render and becomes available before the next, with neither session nor leaf ID moving, the cached dollars cannot both stay unchanged and reflect the newly available rate. The delta does not establish whether this transition is possible.",
      "recommendation": "Declare a stable rate snapshot and missing-rate behavior if those match pi. Otherwise split cached entry facts from price-dependent derivation, name the rate invalidation, and preserve append-order arithmetic. A snapshot has simpler lifecycle management but cannot reflect later rate changes; the split preserves freshness at the cost of retained miss facts and an extra cache lifecycle."
    },
    {
      "id": "CAT-03",
      "severity": "minor",
      "location": "specs/statusline/spec.md — The report's Input, Uncached and cached figures are variables / A derived figure's instant",
      "finding": "The instant scenario treats a cache-read update as a dependency of `$uncachedTokens`, although its formula only adds input and cache-write.",
      "rationale": "The formula can drive both the arithmetic and the timestamp without adding store data. Advancing the timestamp on an unrelated input makes the value look freshly observed when none of its inputs changed.",
      "concrete_case": "For a cache-read-only update at t2 with input and cache-write still observed at t1, `$promptTokens` advances to t2 while `$uncachedTokens` should keep its t1 instant.",
      "recommendation": "Test the two instants separately and derive each from the latest observation of the inputs its formula actually uses. That requires per-input instant metadata rather than treating the whole scan as one instant, but no new session datum."
    }
  ],
  "assumptions": [
    {
      "assumption": "The supplied proposal identifies session-data-store and statusline as the only modified capabilities.",
      "status": "verified"
    },
    {
      "assumption": "The shared rate reader may change for a fixed provider/model within one session; the supplied artifacts neither establish nor rule out that behavior.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Host source, existing implementation, baseline specs, referenced research and owner rulings, and runtime behavior were not inspected, per the requested artifact boundary.",
    "The read tool cannot enumerate directories; the two delta files named by the proposal were read, and directory completeness was inferred from its capability list."
  ]
}