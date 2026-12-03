{
  "mode": "council",
  "lens": "council-comprehension",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Clarify the new variables’ formatting, update timing, and re-billing fallback before design.",
  "findings": [
    {
      "id": "COM-1",
      "severity": "major",
      "location": "specs/statusline/spec.md — The report's Input, Uncached and cached figures are variables; A derived figure's instant",
      "finding": "The instant scenario says a cache-read change updates both `$promptTokens` and `$uncachedTokens`, but the stated `$uncachedTokens` formula does not include cache-read.",
      "rationale": "An implementer cannot tell whether the uncached value's timestamp should advance for a component it does not use, or whether its formula is wrong.",
      "concrete_case": "Cache-read rises while input and cache-write remain unchanged: `$promptTokens` rises but `$uncachedTokens` remains numerically unchanged.",
      "recommendation": "Specify which component instants each variable uses and correct the scenario to distinguish the prompt and uncached figures."
    },
    {
      "id": "COM-2",
      "severity": "major",
      "location": "specs/session-data-store/spec.md — The store holds the session's cache re-billing; A past miss's own price",
      "finding": "The re-billing contract specifies a cache-read price only when a missed message's provider and model are known; it does not say what the figures should show when the historical model or its price cannot be resolved.",
      "rationale": "Operators need to know whether a partial dollar total, zero, or an unknown value is shown, and implementers cannot produce consistent results without the fallback.",
      "concrete_case": "An older missed assistant message names a provider/model that is no longer in the available model catalog.",
      "recommendation": "Define the fallback for an unavailable historical price, including whether token and miss counts remain available and whether the dollar total is partial or unknown."
    },
    {
      "id": "COM-3",
      "severity": "major",
      "location": "specs/session-data-store/spec.md — The store holds the session's cache re-billing",
      "finding": "The new requirement delegates miss identification to a named notice requirement without identifying its capability or restating the parts needed to understand session re-billing; it also does not explain the dollar calculation.",
      "rationale": "The supplied proposal and delta do not let a reader determine which entries count, what the noise floor means, or how a priced miss becomes a dollar amount, especially when a message has some cache reads.",
      "concrete_case": "A reader encounters a partially cached assistant message and needs to predict `$rebilledTokens`, `$rebilledCost`, and `$cacheMisses` from its usage and model price.",
      "recommendation": "Give a precise cross-reference to the normative miss and price calculation, and explain how its outputs feed the session figures; include a worked partial-cache example."
    },
    {
      "id": "COM-4",
      "severity": "minor",
      "location": "specs/statusline/spec.md — The report's Input, Uncached and cached figures are variables; pi's Input beside Jefferson's input count",
      "finding": "The requirement calls `$promptTokens` a compact count, but the scenario says it shows `1,282,049` without distinguishing the raw number from its rendered text.",
      "rationale": "The example appears to require grouped full-precision output even though the required default format is compact, making configuration results hard to predict.",
      "concrete_case": "A format contains `$promptTokens` with a raw value of 1,282,049.",
      "recommendation": "State the exact compact rendering separately from the unrounded numeric value, and use a numeric modifier explicitly if the example intends grouped output."
    }
  ],
  "assumptions": [
    {
      "assumption": "The two capability paths read are all delta spec files under the requested specs directory.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Directory enumeration was unavailable; the session-data-store and statusline spec paths were inferred from the proposal, so additional files under specs/ could not be ruled out.",
    "Existing base specifications and implementation were not read, as instructed."
  ]
}