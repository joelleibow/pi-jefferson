{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Go on to the design, but fix four spec gaps before the design is approved. (1) The session-data-store delta must say what the re-billing does with an assistant message that carries no usage. Copied as it is, pi's miss rule would make the store's read throw there. (2) The \"A derived figure's instant\" scenario gives `$uncachedTokens` the wrong instant, and `$cachedPercent`'s instant is never stated. (3) \"Freshness never exceeds the host's delivery\" is one more list of the scan's outputs that the delta leaves stale. Nothing states the `!command` lag or the cached price. (4) The message counts' text form is left to a pointer into a change document, and that pointer breaks when the change is archived. The cost of the change is fine: the scan is already O(n) once per leaf move, and the new work per assistant message is arithmetic plus a rare synchronous registry `find`. No question goes to Joel.",
  "findings": [
    {
      "id": "CR-1",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, ADDED \"The store holds the session's cache re-billing\"; extensions/jefferson/data/notice.ts:85-122; node_modules/@earendil-works/pi-coding-agent/dist/core/cache-stats.js:14-52; openspec/specs/session-data-store/spec.md:40-44, :757-761",
      "finding": "The re-billing must be \"the ones pi's rule names\". But pi's rule (`asPreviousRequest`/`detectMiss`) reads `message.usage.input` without a guard. The living store spec says an assistant message may carry no usage, and that the read does not throw then (\"A latest response carrying no usage\", :757-761; test `session-data-store.test.ts:255` asserts `doesNotThrow`). Today the unguarded copy runs only in `messageEnded`, and only while `$notice` is placed. Once it moves into the scan that `sample()` runs on every render, it runs for every user.",
      "rationale": "\"A read is synchronous and total\" (:40-44) forbids a read that throws. The scan now feeds the totals, the turn counts, the message counts and the re-billing together, so it becomes a single point of failure. One malformed entry would take every one of those datums down with it, not just the new figures.",
      "concrete_case": "The host entries hold `[assistantEntry(\"first\", usage), assistantEntry(\"second\")]`, the second with no `usage`, which is the fixture of the existing test. `scan` reaches the second entry, calls `asPreviousRequest(entry.message, …)`, and `undefined.input` throws a TypeError inside `sample()`. The footer render fails for a user who places none of the new variables.",
      "recommendation": "Add a scenario to the re-billing requirement: \"An assistant message carrying no usage → no miss is counted, it does not become the previous request, and the read does not throw.\" Have the design record this as a deliberate departure from pi's unguarded copy (pi's `/session` would throw on the same file), give it a test, and keep the guard in the one shared copy of pi's scan."
    },
    {
      "id": "CR-2",
      "severity": "major",
      "location": "specs/statusline/spec.md, ADDED \"The report's Input, Uncached and cached figures are variables\", scenario \"A derived figure's instant\"",
      "finding": "The scenario says that when the cache-read total changes and the input total does not, both `$promptTokens` and `$uncachedTokens` count from that change. But `$uncachedTokens` is input plus cache-write, so a change to cache-read alone leaves its value unchanged. `$cachedPercent`'s instant is not stated anywhere.",
      "rationale": "This contradicts the living \"A timed datum carries the instant its value last changed\" (a value read again unchanged keeps its instant) and orientation S10 (a derived figure counts from the latest of its own inputs). An implementer cannot satisfy both: `max(inputTokens, cacheWriteTokens)` fails this scenario, and `max` over all three resets a timer for an unchanged value.",
      "concrete_case": "A format places `$timed(uncachedTokens, 10)`. A `cache_warm` usage entry is appended that adds cache-read tokens with zero input and zero cache-write. Under the scenario as written, the uncached figure reappears for 10 seconds although its number did not move.",
      "recommendation": "Rewrite the scenario so `$promptTokens` counts from the cache-read change and `$uncachedTokens` keeps its instant. State that `$cachedPercent` counts from the latest of its three inputs, or from its own value change; the design picks which and pins it with a test."
    },
    {
      "id": "CR-3",
      "severity": "major",
      "location": "openspec/specs/session-data-store/spec.md:83-127 (\"Freshness never exceeds the host's delivery\", scenario \"A usage-derived datum at sample time\" :109-113); specs/session-data-store/spec.md (no MODIFIED entry for it); michael-orientation.md T6, T11",
      "finding": "The freshness requirement says \"For every datum it holds, the store MUST state how current that value is\". Its scenario lists \"the context usage, the token totals, the cost total or the latest response's usage\". This is the same kind of incomplete list as T11's three, and the delta leaves it untouched. Two kinds of staleness this change introduces are also stated nowhere a user can see them. (a) A `!command` appends a message with no event after it, so `$totalMessages` lags until the next render (T6). (b) A past miss's cache-read price is read from the registry when the scan runs, and is then cached under the leaf key until the next append.",
      "rationale": "After the archive, the message counts and the re-billing would be held datums with no freshness statement, which breaks a living MUST. Without the price statement, a re-billing figure that disagrees with pi's `/session` is an unexplained bug rather than documented behaviour.",
      "concrete_case": "(a) The user runs `!ls`. pi's `/session` reports Total 67, and the footer's `Msgs: $totalMessages` shows 66 until something repaints. (b) A missed message read no cache, and its model is missing from the registry when the scan runs, so it is priced at a rate of 0 (the full paid rate). The user then adds the model's price to `models.json`. pi's `/session` shows the lower figure at once, while `$rebilledCost` keeps the higher one until the next append moves the leaf.",
      "recommendation": "Add a MODIFIED \"Freshness never exceeds the host's delivery\" to the store delta. Its scenario should name \"every datum the entry scan yields\" (the same wording as T11), and it should gain two scenarios: an append no event announces (a `!command`) is read at the next render, and a past miss's price is the registry's at the scan that read it."
    },
    {
      "id": "CR-4",
      "severity": "major",
      "location": "specs/statusline/spec.md, ADDED \"The message counts are variables\" (\"The form of a count's text is left open in `michael-orientation.md` §5\")",
      "finding": "Two things a user can see are left undecided inside a normative requirement: whether `$totalMessages` writes `12345` or `12.3k`, and the same for the other four counts. The requirement points at a change-local orientation file to explain why. When the change is archived, that sentence lands in the living spec as a non-requirement, and the path moves under `openspec/changes/archive/…`, so the pointer breaks.",
      "rationale": "The spec states behaviour a user can observe (feature-spec-standard §1), and a count's text is exactly that. The scenarios (`Msgs: 7`, `0`) pass under both forms, so no test would catch which one ships. `$cacheMisses` is already fixed as a bare number, so the two counting families could end up with forms that differ for no recorded reason.",
      "concrete_case": "A session counted 12,345 messages, and the format is `Msgs: $totalMessages`. One implementation renders `Msgs: 12.3k` and another `Msgs: 12345`, and both satisfy the delta as written.",
      "recommendation": "Close this in the design. My lean is a compact count: it is Jefferson's footer convention, and `|group` gives pi's `12,345`. Replace the sentence with a MUST and a scenario at a value of 1,000 or more before the change is archived. Add a gate check that no living-spec text cites `michael-orientation.md`."
    },
    {
      "id": "CR-5",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, MODIFIED \"A pushed change that alters displayed data results in a repaint\" (\"comparing that whole result by value\")",
      "finding": "The requirement fixes a mechanism, comparing the whole scan result by value. The scan record may also hold state that is not a datum. If the design puts pi's `prev` or pi's per-miss `Map` (pi's `scan` returns `{prev, totals, misses}`) in that record so the notice can reuse it, a whole-record comparison either compares state no user sees, or compares a `Map` by reference and finds it different on every turn.",
      "rationale": "The same requirement says \"A change that alters no held datum MUST request none\". The mechanism wording can contradict that rule, and it puts design detail into the spec (feature-spec-standard §1).",
      "concrete_case": "The scan record carries a fresh `misses: Map` on every rescan. At `turn_end` the turn added nothing displayed, which is unlikely but possible after a leaf move from a label entry. The whole-record comparison sees a new `Map` instance, and a repaint is requested for no change.",
      "recommendation": "Word the requirement as \"any datum the entry scan yields differs from what the store last read, every one of them compared\", and leave the comparison method to the design. The design should keep non-datum scan state (`prev`) out of the record it compares, or compare only the datum fields."
    },
    {
      "id": "CR-6",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, ADDED re-billing body (\"stated once in 'A cache-miss notice is the miss pi's own notice names'\"); openspec/specs/session-data-store/spec.md:459-464, :416",
      "finding": "The \"one statement\" of the miss rule that the re-billing cites is a notice requirement. Its body includes the display gate and the five-minute TTL as part of \"the rule\" and requires holding a notice. The stop-reason skip the re-billing excludes is in yet another requirement (:416). A reader has to put the counting rule together by citing one requirement and subtracting parts of two.",
      "rationale": "T12 asked for one statement of the rule that both readers cite. What the delta gives is one statement of the notice, with the session total defined by exceptions to it. The next figure that needs the rule, such as the future `/session` overlay, would repeat the same subtraction.",
      "concrete_case": "A later change edits the notice requirement to add a gate, for example pi 1.7's `notices.cacheMisses` setting, writing it in the same sentence as the noise floor. The re-billing's exclusion list does not name the new gate, so it silently applies to `$cacheMisses` as well.",
      "recommendation": "In the store delta, split pi's miss rule (noise floor, resets, cache-warm predecessor, price and fallback) into its own requirement. Both the notice requirement and the re-billing should cite it, and the display gate and stop-reason skip should be stated only on the notice side. If the conductor declines, record in the design why subtracting from the notice requirement is acceptable."
    }
  ],
  "assumptions": [
    {
      "assumption": "The entry scan runs once per leaf move, at the next `sample()`, and is already O(total entries). The added work per assistant message is a walk over its content array, plus a synchronous `ModelRegistry.find` that runs only for a miss on a message that read no cache, so the cost per render does not change meaningfully.",
      "status": "verified"
    },
    {
      "assumption": "pi's own `scan` reads `message.usage` with no guard, so a usage-less assistant entry would also throw in pi's `/session`. Jefferson's living spec and tests tolerate such entries.",
      "status": "verified"
    },
    {
      "assumption": "`$uncachedTokens` is input plus cache-write and leaves out cache-read (pi `interactive-mode.js` 1.4.0 :5592-5598 via research-chidi Q2).",
      "status": "verified"
    },
    {
      "assumption": "The living freshness requirement's scenario at :109-113 lists the usage-derived datums by name, and the delta does not modify that requirement.",
      "status": "verified"
    },
    {
      "assumption": "`message_end` fires before the message is persisted in both 1.4.0 and 1.7.0, so the previous request in the cached scan, when the scan is current to the leaf, equals what the notice's own walk would find.",
      "status": "unverified"
    },
    {
      "assumption": "Every append the counts depend on, including the user message and `bashExecution`, moves the leaf id the scan is keyed on.",
      "status": "unverified"
    },
    {
      "assumption": "Every model a past message names is registered before the first scan of a resumed session (extension providers included). If one is not, its misses are priced at a cache-read rate of 0 until the next append.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Whether pi 1.4.0 or 1.7.0 dispatches the extension `turn_end` event on the failure path that appends an `EMPTY_USAGE` assistant message (I could not find pi-agent-core's `agent.js` under node_modules).",
    "Whether the host repaints the footer after a `!command` or a submitted prompt before the next `turn_end`.",
    "When extension-registered providers' models enter `ctx.modelRegistry`, compared with the first scan after `/resume`.",
    "Whether the footer render path catches an exception thrown from `store.sample()`, which decides how far CR-1's failure spreads.",
    "I ran no tests, typecheck or `openspec validate`. Michael's measured baseline and his scratch archive were taken as reported.",
    "The extension-source-layout spec, docs and ADR text that this change may make false (T9), beyond what the proposal lists."
  ]
}