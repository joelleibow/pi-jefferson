{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Not ready yet: one blocking problem and three major ones need fixing before design. (1) Fix the `enabled: \"no\"` scenario, which contradicts pi's truthiness test. (2) Decide what a bar shows when the limit is zero or negative, and pin that in scenarios. A negative limit currently draws an empty bar that never reaches a threshold colour, exactly when pi compacts at every check. (3) Make the limit, which is recomputed on every render, fit the living rule that a derived value is recomputed only on a named invalidation: either key it or amend the rule. (4) Narrow the catch-all so wiring bugs and an older pi do not quietly read as unknown, and give `fakePi` a `getSettings` so the feed path is tested. The two minor problems are an unreachable `/settings`-changes-the-reserve scenario and an overstated `$timed(compactions, 8)` claim. The rest holds against the source: pi's resolver can be reached, the per-render cost is small, the count rides the existing (sessionId, leafId) scan and no new subscription is needed.",
  "findings": [
    {
      "id": "CR-1",
      "severity": "blocking",
      "location": "specs/session-data-store/spec.md, Requirement \"The reserve is the one pi resolves\", Scenario \"A value pi accepts\"",
      "finding": "The scenario says `compaction.enabled: \"no\"` makes the limit read unknown \"because pi tests the value by truthiness\". Under a truthiness test that value means compaction is ON. `\"no\"` is a non-empty string, so `!settings.enabled` is false, and pi carries on and compacts.",
      "rationale": "pi's gate is `if (!settings.enabled) return false` (`compaction.js`:173-177; `agent-session.js`:2539-2541 in 1.9.1), and `getCompactionEnabled` returns the raw value (`settings-manager.js`:664-666, research-chidi Q1). This is the divergence trap T5 warns about, but the scenario pins it the wrong way round. An implementer who satisfies it has to write something other than pi's truthiness test.",
      "concrete_case": "settings.json holds `{\"compaction\":{\"enabled\":\"no\"}}` with a 200k window and the default 16384 reserve. pi compacts above 183,616 tokens and its own footer still shows `(auto)`. Jefferson, following the scenario, blanks every instrument that names `$compactionLimit`, so the user sees no limit while pi is in fact compacting at 184k.",
      "recommendation": "Rewrite the scenario with a falsy value pi accepts, such as `enabled: 0` or `\"\"` reading unknown. Add a second scenario where a truthy non-boolean such as `\"no\"` reads as known (window − reserve), which pins the truthiness copy both ways."
    },
    {
      "id": "CR-2",
      "severity": "major",
      "location": "proposal.md \"What Changes\" bullet 2; specs/statusline/spec.md Scenario \"A reserve past the window\"; specs/session-data-store/spec.md Scenario \"A reserve at or above the window\"",
      "finding": "A limit that is not clamped wrecks the R2 bar in exactly the condition the proposal keeps the limit unclamped for. A negative limit gives a negative calculation, which `percentDrawn` clamps to 0: an empty bar with no threshold state. A limit of exactly 0 divides by zero, so `$calc` writes `?` and the bar draws empty. The specs pin only `$calc` → `-25`. They pin nothing for the bar, for the limit-0 case, or for how `$compactionLimit` itself writes a negative (O2 asked for that scenario).",
      "rationale": "`bar.ts`:22-25 clamps to 0-100 and treats a non-number as 0. `format.ts`:906 turns a non-finite result into no number. `compactCount(-400000)` returns `\"-400000\"` (T7, `compact-count.ts`:8). pi compacts at every check once the limit is ≤ 0 (research-chidi Q3). The R2 motivation is a bar whose 70/90 thresholds warn before compaction (plan-context, \"Why a percentage is not enough\"), and in this case the warning reads as safest exactly when pi is busiest. Prior art (pi-cc-extensions, jaedync status-plus) handles a limit ≤ 0 explicitly. The proposal does not weigh that choice against the bar outcome.",
      "concrete_case": "A global `reserveTokens: 600000` and a switch to a 200k model, with 100k tokens in use. `$bar(contextTokens / compactionLimit * 100)` draws an empty track with no warning colour while pi compacts on every check. Set the reserve to exactly 200000 and `$calc(contextTokens / compactionLimit * 100)` writes `?`, the bar is empty and `$compactionLimit` writes `0`.",
      "recommendation": "Have the design weigh three options against this bar case and record the trade-off: (a) keep the limit unclamped and document that a bar is empty at a limit ≤ 0, (b) read unknown at ≤ 0 so the instrument blanks, (c) another published shape. Then add statusline scenarios for the bar at a negative limit, for a limit of exactly 0, and for `$compactionLimit`'s own text when it is negative, which closes O2."
    },
    {
      "id": "CR-3",
      "severity": "major",
      "location": "specs/session-data-store/spec.md MODIFIED \"Freshness never exceeds the host's delivery\"; living openspec/specs/session-data-store/spec.md:128-150 \"Expensive derivations are bounded and invalidated by name\"",
      "finding": "The limit is a value Jefferson derives (pi's resolver over `pi.getSettings()`, then window − reserve) from a synchronous host read, and the proposal recomputes it on every render sample. The living requirement says such a value is \"recomputed only on one of the store's named invalidations\", and its scenario \"A render with no invalidation\" says \"no derived value is recomputed\". The delta modifies Freshness but leaves this requirement as it stands, so the two specs contradict each other.",
      "rationale": "Context usage is pi's own figure, read raw. The limit is computed. `SettingsManager.inMemory` (settings-manager.js:251-256 in 1.9.1) performs a second `structuredClone`, `migrateSettings`, `JSON.stringify`, `JSON.parse`, another migrate and a deep merge of the whole settings object. That work runs per render for every user, whether or not a format names the limit (`sample()` computes every datum, `session-data-store.ts`). Michael measured 20 µs, so the cost is small; the contradiction in the spec is the real problem.",
      "concrete_case": "A streaming response triggers many footer renders with no settings change, no model change and no window change. The living scenario \"A render with no invalidation → no derived value is recomputed\" fails, because the limit is re-derived on each of those renders. A test written from the living spec would flag the implementation.",
      "recommendation": "Pick one. (a) Key the derivation on the raw `compaction` subtree (serialised), the model key and the window, and name that invalidation in the delta. Hand `SettingsManager.inMemory({ compaction })` only the subtree, since `migrateSettings` touches no compaction key. (b) Add a MODIFIED delta to \"Expensive derivations are bounded…\" that names the limit as re-read per sample, and say why no event can invalidate it (no settings event exists, research-chidi Q2)."
    },
    {
      "id": "CR-4",
      "severity": "major",
      "location": "proposal.md \"Impact\" → Tests (\"`fakePi` has no `getSettings` and needs no fake\"); proposal.md bullets on the four unknown cases; specs/session-data-store/spec.md \"Settings pi refuses\"",
      "finding": "T4/T6 call for catching the resolver's throw. Done as a catch-all, it turns every failure into a silent unknown: a wiring mistake, a missing `pi.getSettings` in tests, or an older pi whose `SettingsManager` lacks `inMemory`. The proposal also says `fakePi` needs no fake. The resolver needs none, but the feed's reader calls `pi.getSettings()`, which `fakePi` lacks (`tests/session-data-feed.test.ts`:14-28). As written, every feed test therefore reads unknown and none could catch a broken reader.",
      "rationale": "feature-spec-standard §4 says nothing may swallow failures that lose data. Jefferson's peer range is `*` (research-chidi \"Versions examined\"), so the code cannot assume `SettingsManager.inMemory` exists in every pi a user runs. The unknown limit then blanks the instrument, label included (T8). That leaves four different causes with one indistinguishable symptom and no signal to the operator.",
      "concrete_case": "The design wires `ctx.getSettings?.()` (not on ExtensionContext), or a user runs a pi build without `SettingsManager.inMemory`. A TypeError is caught, `$compactionLimit` is unknown on every render and the instrument never appears. Every unit test still passes, because no feed test asserts a known limit.",
      "recommendation": "Catch only around the call to pi's resolver, and treat pi's validation throw as the one expected failure. Give `fakePi` a `getSettings` and add a feed test asserting a known limit end to end. State the lowest pi version the read relies on, or feature-check `SettingsManager.inMemory` once at feed creation, and say what an operator sees when it is missing."
    },
    {
      "id": "CR-5",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md MODIFIED Freshness, Scenario \"A compaction setting changes with no append\"; proposal.md Refresh bullet",
      "finding": "The scenario's WHEN says `/settings` can \"change the reserve\". pi's `/settings` offers only an Auto-compact toggle, and the only compaction setter is `setCompactionEnabled`. No in-session path changes the reserve.",
      "rationale": "`settings-selector.js`:291-294 and :654-655 (1.9.1) expose only `autocompact`. A grep finds `setCompactionEnabled` (`settings-manager.js`:667) and no setter for `reserveTokens`. Changing the reserve takes a hand edit plus `/reload`, which the next scenario already covers.",
      "concrete_case": "The O5 live check, or a test derived from this scenario, tries to change the reserve through `/settings`. No such control exists, so the WHEN cannot be produced and the scenario stays unverified.",
      "recommendation": "Narrow the WHEN to `/settings` toggling automatic compaction. Leave reserve changes to the hand-edit and `/reload` scenario, and add a model switch between differing overrides if a change of reserve within the session needs pinning."
    },
    {
      "id": "CR-6",
      "severity": "minor",
      "location": "proposal.md bullet on `$compactions` (\"`$timed(compactions, 8)` then shows after each compaction, so a last-compaction time needs no name\"); specs/statusline/spec.md \"The compaction count is a variable\"",
      "finding": "`$timed(compactions, 8)` also shows for 8 seconds at every store creation (new session, resume, fork, reload) and after every `/tree` move that changes the count, including a move to a branch with fewer compactions. \"Shows after each compaction\" overstates it, and the decision not to publish a last-compaction time rests on that claim.",
      "rationale": "The store stamps every instant at creation and stamps each pulled reading on the first sample (`session-data-store.ts`, `createdAt` and the `previous === undefined` branches). The living scenario \"A value present when the session starts\" (session-data-store spec :728-733) pins this. S3 makes the count move on every leaf move.",
      "concrete_case": "`/resume` a session with 3 compactions: the piece shows `3` for 8 s with no compaction. `/tree` to a branch with one compaction: it shows `1` for 8 s. A fresh session shows `0` for 8 s.",
      "recommendation": "Restate the claim as \"shows when the count changes, and at session start\", and add a scenario for the seed case. Weigh briefly whether that weaker signal still justifies dropping a last-compaction time, or record it as accepted."
    }
  ],
  "assumptions": [
    {
      "assumption": "`SettingsManager.inMemory(pi.getSettings()).getCompactionSettings(model)` matches the live manager in 1.4.0 and 1.9.1 and costs about 20 µs per call",
      "status": "unverified"
    },
    {
      "assumption": "`/settings` exposes only the Auto-compact toggle, and `setCompactionEnabled` is the only compaction setter (settings-selector.js:291-294, :654-655; settings-manager.js:667)",
      "status": "verified"
    },
    {
      "assumption": "`save()` re-merges in memory and never re-reads the file, so a hand edit stays invisible until `/reload` even after a `/settings` toggle (settings-manager.js:487-488)",
      "status": "verified"
    },
    {
      "assumption": "pi's gate is truthiness on the raw `enabled` value (agent-session.js:2539-2541; compaction.js:173-177)",
      "status": "verified"
    },
    {
      "assumption": "A bar clamps negatives to 0 and draws 0 for no number; a non-finite calculation writes `?` (bar.ts:22-25; format.ts:906, :1003-1006)",
      "status": "verified"
    },
    {
      "assumption": "The store already receives `readBranch` (`session-data-feed.ts`; `session-data-store.ts` options), so the branch count needs no new reader seam",
      "status": "verified"
    },
    {
      "assumption": "All instants are stamped at store creation and at the first sample, so a timed piece shows at session start (session-data-store.ts; living spec :728-733)",
      "status": "verified"
    },
    {
      "assumption": "An invalid compaction setting surfaces as pi's own error at the next prompt, because `_prepareRun` calls `_checkCompaction`, which calls the throwing resolver (agent-session.js:1583, :2539); how pi displays that error was not traced",
      "status": "unverified"
    },
    {
      "assumption": "A footer render follows the `/settings` selector closing, so the toggle shows without a new append",
      "status": "unverified"
    },
    {
      "assumption": "`migrateSettings` touches no `compaction` key, so handing `inMemory` only the compaction subtree resolves identically (settings-manager.js:281-311)",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "When the reserve is at or above the window (limit ≤ 0, so pi compacts at every check), what should a `$bar(contextTokens / compactionLimit * 100)` instrument show?",
      "options": [
        "Keep the limit unclamped: `$calc` writes a negative or `?`, the bar draws empty, and the docs say so",
        "Read the limit as unknown at ≤ 0, so the instrument blanks as it does with compaction off",
        "Have the design propose another published shape, such as a separate signal that pi will compact at every check"
      ],
      "recommended_option": "Keep the limit unclamped: `$calc` writes a negative or `?`, the bar draws empty, and the docs say so",
      "why": "It stays faithful to pi's arithmetic (S2) and invents no number. The cost is an empty bar in a rare misconfiguration, which the docs can name. The design can settle this under R6 without Joel unless it prefers option 2."
    }
  ],
  "not_checked": [
    "The virtual-model case (override keyed on the virtual model, window from the routed physical model) was not run, only read in source (T10)",
    "Whether `SettingsManager.inMemory` and `getSettings` exist in pi releases before 1.4.0",
    "The live-session render timing after `/settings` closes and after `/tree` navigation",
    "Whether `formatNumber` writes a negative with a hyphen-minus or U+2212 under non-default locales (affects the `-25` scenario)",
    "Archived ADR texts beyond titles; tests/jefferson.test.ts and tests/reference-content.test.ts pins were not reopened"
  ]
}