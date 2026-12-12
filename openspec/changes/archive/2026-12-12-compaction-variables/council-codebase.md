{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The proposal and both delta specs are grounded in real code: every current-state citation I sampled exists on disk as written (all five `session-data-store` spec line cites, `statusline`:1952/:1984/:5027, `reference-overlay`:209, `AGENTS.md`:53/:55, `docs/notices.md`:22/:24, `format.ts`:307/:953/:1050, `compact-count.ts`, `reference-variables.ts`:33, `variable.ts`'s `isBoolean`, `SettingsManager.inMemory`+`getCompactionSettings` in both 1.4.0 and 1.9.1, the loader alias, and `getSettings`' `assertActive` throw). It is not yet implementable without inventing test boundaries or deciding public behaviour in the coder's chair: the branch-local count has no seam (the harness aliases `getBranch()` to `getEntries()`, the exact thing the requirement forbids), the settings read has no seam (`pi` is a fake with only `on`/`registerCommand`/`events`, so the proposal's \"needs no fake\" is wrong about the object even though it is right about the resolver), the exactly-zero limit renders three different ways in three places and no scenario pins any of them, and `$compactions`' timed instant as specified shows the count for eight seconds at every session start. Settle those four in the design, and take one owner decision on the pi version floor before the design fixes the import. Everything else I found is minor and cheap.",
  "findings": [
    {
      "id": "C1",
      "severity": "blocking",
      "location": "openspec/changes/compaction-variables/specs/session-data-store/spec.md — \"The store holds the branch's compaction count\" and its \"A branch's compactions\" / \"A leaf move\" scenarios; tests/session-harness.ts:204-228, tests/session-harness.ts:89 and :211",
      "finding": "The delta's central distinction — the count comes \"from the host's branch walk and never from the session-wide entries\" — cannot be arranged with the existing end-to-end seam, because the harness's branch reader returns the session-wide entries. No artifact names the seam this requirement needs, so the coder must invent a test boundary.",
      "rationale": "`tests/session-harness.ts:228` is `getBranch: () => session.host.entries` and `:209`/`:227` feed the same `session.host.entries` to `getEntries`, so a branch walk and a session-wide walk are the same array in every harness test. `FakeSession.host` has no `branchEntries` field and `reads` (`:89`, `:211`) has no `branch` counter. Standard §3 forbids inventing a test boundary; this one is required before any scenario in that requirement can be red.",
      "concrete_case": "The scenario \"A branch's compactions — WHEN the current branch holds two `compaction` entries and the session holds a third on an abandoned branch\" cannot be set up: writing three entries into `sessionOptions.entries` gives `getBranch()` all three, so an implementation that (wrongly) counted `getEntries()` would pass the scenario, and the one that (rightly) counted `getBranch()` would fail it. The \"No subscription for the count\" scenario also has no cost counter to assert with, unlike `session.reads.entries`.",
      "recommendation": "Name the seam in the design and tasks: `SessionOptions.branchEntries?: SessionEntry[]` defaulting to `entries`, `getBranch: () => session.host.branchEntries ?? session.host.entries`, and `reads.branch`. Also add a `readBranch`-shaped store option to the tasks list, or state that the count rides the existing `readBranch` (feed:68) — the harness already exercises that reader only through `messageEnded`."
    },
    {
      "id": "C2",
      "severity": "major",
      "location": "openspec/changes/compaction-variables/proposal.md §Impact (\"Tests\") and michael-orientation.md T14; tests/session-harness.ts:141-153, tests/session-data-feed.test.ts:14-28, tests/session-data-store.test.ts:70/:137/:817 + row-renderer:549 + footer-setup:29 + instrument:432",
      "finding": "T14's \"`fakePi` has no `getSettings` and needs no fake, because the dev dependency's real resolver runs under `node --test`\" conflates the resolver (real) with the `pi` object (faked). Both fakes lack `getSettings`, so no test can supply a reserve, and every statusline scenario that shows a limit is unprovable as written.",
      "rationale": "`session-harness.ts:141-153` and `session-data-feed.test.ts:14-28` build `pi` with `on`, `registerCommand` and `events` only; the harness's `ctx` object is untyped against `ExtensionContext`, so a missing `getSettings` fails at runtime, not at `pnpm typecheck`. The store's options object is inline-typed, so a new required `readSettings` reader fails typecheck at all seven `createSessionDataStore(` sites — good — but no artifact lists them.",
      "concrete_case": "The statusline scenario \"The limit's own text — WHEN the host reports a 1,000,000-token window, pi resolves a 600,000-token reserve\" has nowhere to put the 600,000: `pi.getSettings` is undefined, so an implementation guarded by a try/catch reads unknown and the row renders nothing, failing the scenario for a reason the spec never mentioned. The same gap blocks \"Context measured against the limit\" and the store's \"The reserve in force\".",
      "recommendation": "Put it in the File Boundary: `tests/session-harness.ts` (add `SessionOptions.settings`, `getSettings: () => session.settings` on the fake `pi`, a `reads.settings` counter), `tests/session-data-feed.test.ts` (add `getSettings` to `fakePi`), and the seven `createSessionDataStore(` call sites (`session-data-feed.ts:52`, `session-data-store.test.ts:70/:137/:817`, `row-renderer.test.ts:549`, `footer-setup.test.ts:29`, `instrument.test.ts:432`). Correct the proposal's Impact sentence: the resolver is real, the `pi` object is not."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "specs/statusline/spec.md \"A reserve past the window\" vs specs/session-data-store/spec.md \"A reserve at or above the window\"; extensions/jefferson/components/variables/compact-count.ts:9, extensions/jefferson/format.ts:895-897, extensions/jefferson/format.ts:1048-1050, extensions/jefferson/components/instruments/instrument-binding.ts:556 and :597-598",
      "finding": "The exactly-zero limit (`reserveTokens === contextWindow`) is named only as \"zero or below\" in prose and has no scenario, yet it is the one value where the three consumers of the limit diverge: the variable writes `0`, `$calc(...)` writes `?`, and `$bar(...)` blanks the whole instrument. Standard §3 requires zero to be named explicitly.",
      "rationale": "`compactCount(0)` returns `\"0\"`, so a known limit of zero renders `0` and hands out `0`. A division by it yields `Infinity`, which `calculatedNumber` rejects (`format.ts:895-897`), so `$calc(contextTokens / compactionLimit * 100)` renders `?` while the instrument stays visible (its operands' texts are known). The bar's slot then hands `resolveFormat` no `bar` option (`instrument-binding.ts:556` → `:597-598`), and `format.ts:1048-1050` returns `{ text: \"\", expiries: [] }` — the whole row blanks, label included. Both `michael-orientation.md` S2's \"a reserve at or above the window gives 0 or a negative\" and the store requirement treat 0 as known; nothing pins what a user sees.",
      "concrete_case": "A user with a 200,000-token model and a global `reserveTokens: 200000` (pi then compacts at every check, per Chidi Q3) places `$bar(contextTokens / compactionLimit * 100)` beside their label: the entire cell disappears whenever context usage is known, with no indication why. The same user's `$compactionLimit` renders `0`, and their `$calc(...)` renders `?`. Three behaviours, one boundary, zero scenarios.",
      "recommendation": "Add one scenario per rendering under the statusline delta (the variable writes `0`; the `$calc` piece writes `?` and the instrument stays; the `$bar` piece's instrument renders nothing), and say in the store requirement that zero is known — so the design cannot choose to map 0 to unknown."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "specs/session-data-store/spec.md \"Settings pi refuses\"; michael-orientation.md S6; node_modules/@earendil-works/pi-coding-agent/dist/core/settings-manager.js:643-673",
      "finding": "The specs don't say which of pi's two resolvers the reading calls, and the two answer differently. `getCompactionSettings(model)` resolves and validates all three fields, so an invalid `keepRecentTokens` — a setting the limit does not use — makes the limit unknown; `getCompactionReserveTokens(model)` returns the reserve regardless.",
      "rationale": "`getCompactionSettings` calls `getCompactionEnabled`, `getCompactionReserveTokens` and `getCompactionKeepRecentTokens` in one object literal (`settings-manager.js:667-673` in 1.4.0). Each goes through `getCompactionTokenSetting` (`:643-659`), which throws on a non-safe-integer or negative value for that field. S6 prescribes `getCompactionSettings(model)`, but the refusal scenario enumerates only reserve-shaped faults (\"a reserve is −1, `\"x\"` or 1.5, or a `modelOverrides` entry is not an object\"), so the consequence of a bad `keepRecentTokens` is unstated either way.",
      "concrete_case": "`{\"compaction\": {\"reserveTokens\": 400000, \"keepRecentTokens\": 1.5}}` on a 1,000,000-token model: through `getCompactionSettings` the limit is unknown and the instrument blanks; through `getCompactionReserveTokens` the limit is 600,000 and the user sees `600k`. A coder reading the spec and a coder reading S6 write different products.",
      "recommendation": "Write the call into the store requirement (\"through pi's `getCompactionSettings(model)`, the call its own trigger makes\") and add one scenario for a bad `keepRecentTokens` reading unknown, so the choice is a settled contract rather than an implementation detail."
    },
    {
      "id": "C5",
      "severity": "major",
      "location": "specs/statusline/spec.md \"The compaction count is a variable\" and its \"A count timed\" scenario; extensions/jefferson/data/session-data-store.ts:239-241, extensions/jefferson/components/visuals/timed.ts:18-24, openspec/specs/session-data-store/spec.md:702 (\"A value present when the session starts\")",
      "finding": "The requirement says `$compactions`' \"last-change instant MUST be the count's, so `$timed(compactions, 8)` shows after each compaction\", but a count instant of the store's usual kind shows the count for eight seconds at every session start and again after any `/tree` move that lowers it — so the stated purpose holds only for one of the three cases the instant fires in.",
      "rationale": "`sample()` seeds every instant at `createdAt` (`session-data-store.ts:239-241`), and the living store spec deliberately blesses that (\"the seed is the value's first change\"). `timed()` (visuals/timed.ts) shows while `sampledAt < changedAt + seconds`, with no notion of what caused the change. A raised count and a lowered count are indistinguishable to it.",
      "concrete_case": "A session resumed with three compactions on its branch renders `3` in a `$timed(compactions, 8)` cell for the first eight seconds, then nothing, and no compaction happened. Navigating `/tree` from a branch with two compactions to one with one renders `1` for eight seconds — a count that went down, timed as if it had just arrived, which reads to a user as \"a compaction just happened\".",
      "recommendation": "Pin the instant in the delta. Either keep the store's change-stamp and add a \"A restored session's count is timed from the store's creation\" scenario (honest, one line, and the docs then say so), or make the variable's `changedAt` the newest `compaction` entry's timestamp on the branch (unknown when there is none), which makes \"shows after each compaction\" literally true and needs its own scenario for the `/tree` case. I would take the second; it costs one `getBranch()` read already in hand."
    },
    {
      "id": "C6",
      "severity": "major",
      "location": "proposal.md (\"**BREAKING:** none\") and §Impact (\"pi's settings\"); michael-orientation.md T3/T6; package.json:45-46; ARCHITECTURE.md:88; dist/core/extensions/loader.js:65-74 and :203-207/:354-356; dist/index.d.ts:22",
      "finding": "The change imports a new named value (`SettingsManager`) from a host package whose `peerDependencies` range is `*`, and nothing in the artifacts covers a running pi that does not export it. That failure is not \"the limit reads unknown\" — a missing named export is an ESM link error, so Jefferson does not load at all, which falsifies \"BREAKING: none\".",
      "rationale": "ARCHITECTURE.md:88 makes the `*` range a house rule, `loader.js:65-74` aliases the bare specifier to the running pi's own entry, and the export is only verified as far back as 1.4.0 (Chidi's own gap list says the introducing version was not found). The repo's existing runtime imports from the package (`startup.ts:7`, `copyToClipboard`) carry the same class of risk, so this is a new instance of a known risk, not a new kind — but it is the first one whose absence silently removes a datum rather than failing loudly at the same moment.",
      "concrete_case": "A user on pi 1.3.x places `$compactionLimit`. If `SettingsManager` is not a root export there, `extensions/jefferson.ts` fails to load and the whole footer disappears — a `BREAKING` change for a user who never asked for compaction data. If it is exported but `inMemory` behaves differently, the read throws and the cell silently blanks forever, with no message anywhere (see C7).",
      "recommendation": "One decision, recorded in the design: floor the peer range at the pi version verified to export the resolver, or reach it through `import * as piCodingAgent` plus a runtime guard where an absent resolver is simply a fifth unknown case. Either way the store delta's unknown list gains a line, so a coder knows what to do when the lookup misses."
    },
    {
      "id": "C7",
      "severity": "minor",
      "location": "extensions/jefferson/faults.ts:19-25, extensions/jefferson/startup.ts:171 and :203, ARCHITECTURE.md:68",
      "finding": "There is no seam from `data/` to the fault ledger today, so \"no warning from Jefferson\" is the only outcome the architecture can produce: a Jefferson-side failure (the resolver import, a stale-context throw from `pi.getSettings()`) is indistinguishable from an invalid setting and from \"automatic compaction off\".",
      "rationale": "The ledger is threaded into `referenceContent` (`startup.ts:171`) and the registry (`:203`) but never into `feedSessionData`/`createSessionDataStore`; `data/` may import no file outside itself (ARCHITECTURE.md:68), so recording a fault from the store needs a new option threaded from startup. Nothing in the proposal or deltas discusses this, yet the proposal's claim is written as policy (\"an invalid setting is pi's to report\").",
      "concrete_case": "The blanking has four causes — no context usage, compaction off, pi refusing a setting, a released store — plus a fifth (Jefferson's read threw) that is nobody's to report. A user with a blanked cell has no way to tell which, and the docs' remedy (\"place a window-based instrument beside it\") only addresses \"off\". On-call triage reduces to \"read the user's settings.json and guess\".",
      "recommendation": "Keep the no-warning rule for the four pi-owned causes, and settle the fifth explicitly: either thread a `record` option and emit one deduped fault (the ledger's dedupe by scope+kind already bounds it to one notice per session), or state in the design and in the docs pass that all five read as blank and give the user a four-row \"why is my compaction limit blank?\" list. Silence without that list is the one outcome I would not ship."
    },
    {
      "id": "C8",
      "severity": "minor",
      "location": "extensions/jefferson/data/session-data-store.ts:62-73 (INSTANT_NAMES), :239-241 (instant seed), :286-300 (the pull comparison block), :444-455 (turnEnded), :452-460 (the released sample literal); tests/jefferson.test.ts:820",
      "finding": "The places a new datum must actually land are not named anywhere in the artifacts: `INSTANT_NAMES` is the single list of instant names, the released `sample()` literal enumerates every reading, and `turnEnded`'s deep compare covers only `Scan` — so a count placed in `Scan` repaints at a turn boundary while the limit, read like `contextUsage`, does not repaint until the host draws again. The proposal's \"`Readings` literals in about ten files\" is the typecheck-visible half; these are the other half.",
      "rationale": "`INSTANT_NAMES` is exported and pinned (`jefferson.test.ts:820`), and `tests/session-data-store.test.ts:403-406` establishes the idiom (\"the five count names are instant names\") that a new test should follow. `turnEnded` compares `scanCache.datums` only, never `pulled.context`, which is why `contextTokens` changes do not repaint at `turn_end` today — the same will hold for the limit unless the design says otherwise.",
      "concrete_case": "A design that stamps `instants.compactionLimit` but forgets `INSTANT_NAMES` fails typecheck (good). A design that promises \"a `/settings` change repaints\" has no mechanism: `turnEnded` compares `Scan`, not the pulled context, so the toggle shows at the host's next draw — which S7 says correctly but the delta's freshness requirement leaves implicit (\"the next render's sample reads pi's live settings\").",
      "recommendation": "List the three sites by path in the File Boundary (`session-data-store.ts` INSTANT_NAMES, the `pulled` block, the released literal) and have the freshness requirement say plainly that the limit is refreshed on render only, never by a turn boundary or a push, so a scenario can be written without deciding that."
    },
    {
      "id": "C9",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md \"Freshness never exceeds the host's delivery\" (\"keyed on the session and leaf ids, which every append moves\") and \"The store holds the branch's compaction count\" (\"MUST move with every leaf move the host reports, `/tree` included\"); extensions/jefferson/data/session-data-feed.ts:90-99",
      "finding": "Both sentences assume an append; `/tree` moves the leaf with no append, and with no `$notice` placed the feed subscribes to nothing that would repaint — so \"the count reads `1` in the next render\" leans on a host redraw that no artifact states.",
      "rationale": "`session_tree` is subscribed only inside `openNotice` (feed:90-99), which opens only when a placed format names `$notice`. The store's own contract forbids requesting a repaint from a read, and the delta forbids a subscription for the count, so the only two possible repaint sources are the host's own draw after `/tree` and a later turn boundary.",
      "concrete_case": "A document places only `$compactions`. The user runs `/tree`, picks a branch with one compaction, and closes. If the host does not re-render the footer at that moment, the cell keeps showing `2` until the next `turn_end` — and a live check (O5) would report it as a bug in the count rather than in what repaints.",
      "recommendation": "Say which draw refreshes a leaf move with no append (\"the host's own redraw after `/tree`; nothing in this change requests one\") and mention the residual in the live-check steps, so a delayed update is diagnosed as expected rather than as a failed scenario."
    }
  ],
  "assumptions": [
    {
      "assumption": "Every current-state reference in the artifacts that I sampled exists on disk as cited: `openspec/specs/session-data-store/spec.md`:9/:40/:62/:83/:128; `statusline/spec.md`:1952/:1984/:5027; `reference-overlay/spec.md`:209; `AGENTS.md`:53/:55 (\"Four files… five hits… all four\", with exactly five `shortcut:` occurrences today and no test pinning the count); `docs/notices.md`:22/:24; `format.ts`:307/:953/:1050; `compact-count.ts`:9; `reference-variables.ts`:33; `variable.ts`'s `isBoolean`; `session-data-store.ts`:296/:444/:462/:62; `startup.ts`:7; `reference-modifiers.ts`'s `$calc(cost * 100)`.",
      "status": "verified"
    },
    {
      "assumption": "`SettingsManager.inMemory` and `getCompactionSettings(model)` are public in both the 1.4.0 dev dependency and pi 1.9.1 (`settings-manager.d.ts`:70/:130 and :70/:134), the resolution body throws on the values T4 lists (`settings-manager.js`:643-659), `shouldCompact` gates on truthiness with no clamp, and `inMemory` performs no file I/O.",
      "status": "verified"
    },
    {
      "assumption": "pi's extension loader aliases `@earendil-works/pi-coding-agent` to the running pi's own entry (`loader.js`:65-74), `pi.getSettings()` calls `assertActive` (`loader.js`:203-207, :354-356), and `copyToClipboard` is already imported as a runtime value — so reading the resolver through pi is both reachable and precedented.",
      "status": "verified"
    },
    {
      "assumption": "`data/` may import a runtime value from a host package (ARCHITECTURE.md:68 says it imports host packages, platform modules and its own files), so the resolver call and the copied arithmetic fit in a new `data/` file or the feed with no placement violation.",
      "status": "verified"
    },
    {
      "assumption": "The blanking consequences the deltas rely on hold in code: an unknown named variable blanks the instrument (format.ts's variable loop), an unknown `$calc` operand blanks it (`format.ts`:950-954), an unknown bar operand or a bar with no number blanks it (`format.ts`:1048-1050`, `instrument-binding.ts`:556/:597-598), and a `null` number is no number (`format.ts`:853-855).",
      "status": "verified"
    },
    {
      "assumption": "`$compactions` and `$compactionLimit` collide with no existing shared name or form: `compaction` appears only as a notice kind, a `NoticeKind` and an entry type, never as a variable or a form.",
      "status": "verified"
    },
    {
      "assumption": "That every pi version the `*` peer range admits exports `SettingsManager` from its root, or that its `inMemory`/`getCompactionSettings` behave as 1.4.0 does. Only 1.4.0, 1.9.1 and 1.10.0 were checked, by source diff, and Chidi could not find the version that introduced the export.",
      "status": "unverified"
    },
    {
      "assumption": "That closing `/settings` produces a footer render, and that closing `/tree` does when no `$notice` is placed. Michael's own note flags the first as read-from-source-only and O5 as the check; the second is unchecked by anyone.",
      "status": "unverified"
    },
    {
      "assumption": "That a new `Readings` member will be flagged by `pnpm typecheck` at every literal. This holds only if the design makes the new members required; the file already has one optional member (`readonly notice?: Notice`), so an optional choice would leave approx. ten literals silently unfilled and unknown at runtime.",
      "status": "unverified"
    },
    {
      "assumption": "The virtual-model case (a `modelOverrides` entry keyed on a virtual model while the window follows the physical model) behaves as Chidi reads it. Read from source by two lenses, run by neither, and no scenario covers it.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "What floors the read of pi's own resolver, given `peerDependencies: \"*\"`?",
      "options": [
        "Keep `*`, reach the resolver through a namespace import with a runtime guard, and treat an absent resolver as a fifth unknown case",
        "Narrow `peerDependencies` to the pi version verified to export it and document the floor",
        "Keep `*` and import `SettingsManager` by name as the design stands, accepting that a pi without it fails to load Jefferson"
      ],
      "recommended_option": "Keep `*`, reach the resolver through a namespace import with a runtime guard, and treat an absent resolver as a fifth unknown case",
      "why": "The `*` range is a documented house rule (ARCHITECTURE.md:88) and a guard costs one `if`; failing to load the whole extension for a user who never asked for compaction data contradicts the proposal's own \"BREAKING: none\", and narrowing the range is a release-policy change that is not this change's to make."
    },
    {
      "question": "Which instant should `$compactions` carry, given that `$timed(compactions, 8)` is the reason the name exists?",
      "options": [
        "The store's change-stamp, as every other reading is stamped — the count then shows for eight seconds at every session start and after a `/tree` move that lowers it",
        "The newest `compaction` entry's timestamp on the branch, unknown when there is none — the count shows only when a compaction actually landed",
        "Both: the store keeps its instant, and the variable reads the newest compaction's timestamp"
      ],
      "recommended_option": "The newest `compaction` entry's timestamp on the branch, unknown when there is none — the count shows only when a compaction actually landed",
      "why": "The requirement's stated purpose is \"shows after each compaction\", and the second option is the only one where that sentence is true; it also removes a startup flash and a `/tree` false positive that a live check would otherwise report. It needs one extra scenario for a branch whose newest compaction is hours old, and one for a branch with none."
    }
  ],
  "not_checked": [
    "I did not run `pnpm test`, `pnpm typecheck` or `openspec validate --all --strict`, so Michael's 1317-pass baseline and the deltas' strict-validation status are unverified by me.",
    "I did not inspect git state, so T1 (the uncommitted `format-arithmetic` archive) and the `.openspec.yaml` `base_commit` relationship to HEAD are unverified. The archive directory `openspec/changes/archive/2026-12-11-format-arithmetic/` does exist.",
    "I did not run anything inside a live pi session: no `/settings` toggle, no `/compact`, no `/tree` move, no overlay open.",
    "I did not unpack or diff pi 1.10.0; I relied on Chidi's report and checked only the installed 1.4.0 and 1.9.1.",
    "I did not examine pi releases older than 1.4.0, which is where C6's risk lives.",
    "I did not read the prior-art projects Chidi cites (ccstatusline, pi-cc-extensions, pi-context-stats and the rest).",
    "I did not review `docs/adr/` titles for an existing decision that would settle the peer-floor question, nor the archived `format-arithmetic` design for a precedent on where a host-package runtime value is imported.",
    "I did not verify whether `percentDrawn` normalises a negative bar number, so the `$bar` rendering of a negative limit (as opposed to a zero one) is unpinned by me as well as by the deltas."
  ]
}