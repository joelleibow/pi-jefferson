{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Fix two things in the specs before design starts. First, the reworded store requirement contradicts the home-directory and provider-field requirements (F1). Second, the new turn reading must say how current it is and that it comes from the same keyed entry scan as the totals (F2). The approach itself holds up. It reads the last assistant entry from the scan the totals already run, so it needs no new subscription and costs nothing extra in memory or scan time. It also matches the latest owner ruling, R5. On pi 1.4.0 the all-zero failure path does reach the extension's turn_end. The design pass can take the four minor items: the unknown-to-zeros repaint, the wording that implies the turn and session figures count the same things, the column header and body sentence lost from the number table, and an assistant message with no usage.",
  "findings": [
    {
      "id": "CRIT-1",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, MODIFIED \"The store holds the data its instruments display\" (body and scenario \"The datums the shipped instruments display\")",
      "finding": "The new wording says a datum enters the store when a shared variable names it, and that the store holds no datum no variable names. This contradicts two living requirements. Today the store holds the home directory only because `$path` is built from it, and no variable names it (see `components/variables/path.ts:16-34` and \"The home directory is held beside the working directory\"). It also holds provider fields, which are not in Jefferson's shared set (ADR 0023:19; \"A declared provider field is store data\"). The title still says \"its instruments display\" while the rule now counts variables.",
      "rationale": "Once archived, the living store spec would contradict itself. A reviewer or implementer who follows the new scenario word for word must either drop `home` or call provider fields out of spec. Both are wrong. The old rule (\"enters when an instrument displays it or derives from it\") covered both; the rewrite dropped the derivation clause from the entry rule.",
      "concrete_case": "A reader checks the new scenario against the store. `readings.home` is held, but no shared variable named `home` exists, so the line \"the store holds no datum that no variable names\" is violated. A taiknr field such as `$taiknr.saved` is store data, but it is not a shared variable, so it is violated too.",
      "recommendation": "Reword the entry rule: a datum enters when a shared variable names it or a shared variable's text or form is built from it, and a provider's declared field enters under \"A declared provider field is store data\". Change the scenario to match: \"no datum that neither a shared variable nor a declared provider field needs\". Consider renaming the requirement so its title counts variables rather than shipped instruments."
    },
    {
      "id": "CRIT-2",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, ADDED \"The store holds the latest response's usage\"; living \"Freshness never exceeds the host's delivery\" (spec.md:76-119) and \"Expensive derivations are bounded and invalidated by name\" (spec.md:121-156)",
      "finding": "The ADDED requirement says what the latest response is, but not how current the reading is or where it comes from. The living Freshness requirement demands this for every datum the store holds. Its sample-time scenario lists only the context usage, the token totals and the cost total. Nothing in the specs ties the turn reading to the entry scan keyed on (sessionId, leafId). Michael's orientation settles this (S5, and trap T9), but the deltas never record it.",
      "rationale": "Several mechanisms meet the ADDED scenarios. One takes the reading from the always-subscribed `turn_end` payload and re-seeds from entries only on a session replacement, which also meets the re-seed scenario. That mechanism diverges from the totals. Reading the entries is what makes the turn figure use the same usage the session totals read (R3).",
      "concrete_case": "pi 1.4.0 skips extension `turn_end` handlers when it cannot resolve the persisted assistant entry id; it raises an error instead (`agent-session.js:491-500`). A reading pushed from `turn_end` then keeps showing the previous response. The entry-scan totals, which do include the new response, still move at the next render, so `$totalTokens` updates while `$turnTotalTokens` stays stale.",
      "recommendation": "In the ADDED requirement, say the latest response's usage is read at render-sample time from the session's entries, under the entry scan's session-and-leaf key, and never from an event payload. Add it to the sample-time scenario of \"Freshness never exceeds the host's delivery\" through a MODIFIED delta, or have the ADDED requirement cite that requirement, so the freshness statement has one home."
    },
    {
      "id": "CRIT-3",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, MODIFIED \"A pushed change that alters displayed data results in a repaint\", scenario \"A turn boundary alters only the latest response's usage\"; extensions/jefferson/data/session-data-store.ts:292-301",
      "finding": "The new scenario covers a turn reading that changes from earlier counts to zeros. It does not cover one that changes from unknown to zeros. Today's comparison skips the repaint unless both the previous and current readings exist (`previous !== undefined && current !== undefined`). For the totals, a missing previous value means the store never sampled them. For the turn reading, unknown is a real held value, so copying that guard loses a repaint.",
      "rationale": "Under the store's \"Unknown is a distinguished value\" rule, changing from unknown to a value is a change and must repaint. The scenario's wording, \"the latest response's counts are not what the store last read\", does not clearly include unknown.",
      "concrete_case": "A new session's first prompt fails, for example on a network error. pi's run-failure handler appends an assistant message with all-zero usage (`pi-agent-core/dist/agent.js:10-17`, `366-384`). The totals stay 0/0/0/0, which is known and unchanged. The turn reading goes from unknown to four zeros. A comparison copied from the totals' guard asks for no repaint, so a row placing `$turnTotalTokens` stays blank until some unrelated repaint.",
      "recommendation": "Add a scenario: a turn boundary whose response turns an unknown latest-response usage into four zeros, with the totals unchanged, requests a repaint. The design then has to tell \"never sampled\" apart from \"sampled as unknown\" in the comparison."
    },
    {
      "id": "CRIT-4",
      "severity": "minor",
      "location": "specs/statusline/spec.md, ADDED \"Five turn versions of the token totals\" (body)",
      "finding": "\"For the latest turn, what the five session token totals show for the session\" implies the turn figures count the same sources as the session totals. Under R5 they do not. \"Latest turn\" also brings back the ambiguity Michael's trap T2 warns about: between turn N+1's start and its response, the latest turn is N+1, but the figure shows turn N's response.",
      "rationale": "The statusline requirement is the one a format author reads. The citation to the store requirement fixes the meaning only for a reader who follows it, and the first sentence states the wrong meaning.",
      "concrete_case": "During a council turn, a user places `$totalTokens · $turnTotalTokens` and reads the requirement as parity. The session total jumps about 3M from subagent tool results while the turn figure shows about 60k (R5). The spec's own first sentence makes that look like a bug.",
      "recommendation": "Word it as: \"for the latest response (session-data-store's 'The store holds the latest response's usage'), the same four counts the session totals add, and their sum\". Add one clause saying it leaves out what the session totals add from tool results, usage entries, compactions and branch summaries, or cite where that is stated. Use \"latest response\" or \"most recent turn\", never \"latest turn\" or \"current turn\"."
    },
    {
      "id": "CRIT-5",
      "severity": "minor",
      "location": "proposal.md, What Changes, bullet \"A turn counts the main model's response alone\"",
      "finding": "\"The turn figure and the session total differ by what the session's tools spend\" is wrong. A session total sums every turn plus cache-warm `usage` entries, compactions and branch summaries (`scanTotals`, session-data-store.ts:75-93). The turn figure is one response.",
      "rationale": "The standard requires calibrated claims. This sentence will be copied into the docs pass and the variables tables, and a user would then believe the difference measures tool spend.",
      "concrete_case": "Take a session with ten turns, one compaction and no tool usage. By this sentence `$totalTokens` equals `$turnTotalTokens`, but it is roughly ten times larger plus the compaction.",
      "recommendation": "Rewrite it as: \"The session totals also count tool-reported usage, cache warms, compactions and branch summaries; a turn counts none of them.\" State the difference in one place and point to it from elsewhere."
    },
    {
      "id": "CRIT-6",
      "severity": "minor",
      "location": "specs/statusline/spec.md, MODIFIED \"One table lists the variables and which carry a number\"",
      "finding": "The MODIFIED copy changes things the proposal does not mention. The column header goes from \"Carries a number\" to \"Number\". The body shrinks from \"The table's number column MUST be the one home for which names carry a number\" to \"The number column MUST be the one home.\", which no longer says what it is the home of. The new title makes the table the home of the name list (\"Jefferson's variables are the bare names\" now cites it for that), but the body never says so.",
      "rationale": "One fact, one home. With this text, the home of which names carry a number, and the home of the name list, is stated only by the title.",
      "concrete_case": "A later change adds a variable that carries no number and edits only the body. The body gives it no rule for the name list, so the reader cannot tell whether the table must list it.",
      "recommendation": "Keep the \"Carries a number\" header. Body: \"The table MUST be the one home of Jefferson's variable names, and its number column the one home of which carry a number.\""
    },
    {
      "id": "CRIT-7",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, ADDED \"The store holds the latest response's usage\"",
      "finding": "Nothing says what the reading is when the last assistant entry has no `usage`, or a count that isn't a finite number. Session files are JSONL read from disk on resume, so this is a trust boundary. The totals scan already guards a missing `usage` (`if (usage === undefined) continue`, session-data-store.ts:85). The turn reading has no stated rule.",
      "rationale": "Bad input should fail loudly or read as unknown. Without a rule, a design could fall back to an earlier response (a stale value), read zero, or produce NaN text from `compactCount`.",
      "concrete_case": "A session last written by an older pi, or edited by hand, is resumed. Its last assistant entry has no `usage` field. A naive `usage.input` throws inside `sample()`, which breaks \"A read is synchronous and total\". A defensive fallback to the previous assistant shows a stale figure, which \"Unknown is a distinguished value\" forbids.",
      "recommendation": "Add one sentence and a scenario: when the latest assistant message carries no usage, or any of its four counts is not a finite number, the latest response's usage reads unknown. The store does not fall back to an earlier response, and the read does not throw."
    }
  ],
  "assumptions": [
    {
      "assumption": "On pi 1.4.0, the all-zero failure path still reaches Jefferson's `turn_end` handler. Agent-core's own `turn_end`, sent outside `finishTurn`, is routed to `_dispatchTurnEndBoundary` (agent-session.js:914-917), as long as the assistant entry was persisted.",
      "status": "verified"
    },
    {
      "assumption": "The turn reading costs nothing in scan time or memory if it is folded into the existing `scanTotals` pass under the same (sessionId, leafId) key: one O(n) pass on each append, as today.",
      "status": "verified"
    },
    {
      "assumption": "pi's TUI repaints the footer while a long tool call runs, so the turn figure appears when the response is persisted rather than only at `turn_end`.",
      "status": "unverified"
    },
    {
      "assumption": "Every assistant message entry pi persists carries a `usage` of four finite counts. The type says so, but older session files might not.",
      "status": "unverified"
    },
    {
      "assumption": "The 2026-11-30 ruling that any instrument may name any variable amends the 11-03 rule that the store holds only data a shipped instrument displays. Michael inferred this (T5); Joel has not ruled on it explicitly.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Whether pi 1.7.0 also sends the extension `turn_end` on the run-failure path. I read only 1.4.0's agent-session.js.",
    "Live behavior: whether the footer repaints between the assistant message being persisted and `turn_end` during long subagent tool calls.",
    "Whether pi migrates or validates old session entries that lack assistant `usage` on resume.",
    "Whether the test fixture inventory in Michael's trap T10 is complete, and how `INSTANT_NAMES` ordering affects `tests/configuration.test.ts`.",
    "Whether `getEntries()` copies the array on each call. This doesn't matter if the reading is folded into the existing scan."
  ]
}