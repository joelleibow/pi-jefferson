{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Two normative defects must be fixed before the design: the `$promptTokens` scenario asserts text `1,282,049` while its own requirement MUSTs a compact count (`1.3M` under live `compactCount`), and the empty-session output of `$promptTokens`/`$uncachedTokens` is unpinned and grammatically ambiguous. The rest of the delta's current-state claims all check out against the tree (scan at `session-data-store.ts:105-131`, notice gates at `notice.ts:144/147`, the rate lookup at `session-data-feed.ts:86-91`, `/jefferson` reading the shared set dynamically, eight `Readings` literals, six `createDataStore` sites, `registration.test.ts:3121-3140`, `configuration.test.ts:2244/2258`, the docs counts). The remaining majors are decisions the design must state, not errors of fact: the price read's answer and guard on the render path, the re-billing's dependence on the model registry, a fourth store requirement that actually states the ungated miss rule, \"one copy of the rule\" not turning every `message_end` into a totals scan, the extension-source-layout delta that the new `compactCount` importer forces, and two missing lines in the proposal's docs-count list.",
  "findings": [
    {
      "id": "CB-1",
      "severity": "blocking",
      "location": "openspec/changes/session-report-variables/specs/statusline/spec.md:45-54",
      "finding": "The requirement MUSTs \"The two totals MUST be compact counts\", and its own scenario two lines later says \"`$promptTokens` shows 1,282,049\". Under the live formatter (`extensions/jefferson/components/variables/compact-count.ts:7-13`) 1,282,049 renders `1.3M`, so the scenario's expected text cannot come from any implementation of the MUST. The living precedent sides with the MUST: \"The tokens instrument\" requires a compact count and its scenario asks for the figure \"formatted compactly\", never the raw number (`openspec/specs/statusline/spec.md:421-428`).",
      "rationale": "A behavioural test written from the scenario fails against the requirement, so the coder must choose one of two public outputs. That is exactly the zero-decision rule the implementation-readiness standard forbids, and it is in the artifact the tests will be written from.",
      "concrete_case": "Totals 78 input / 1,194,559 cache-read / 87,412 cache-write, instrument format `Input: $promptTokens`: the MUST renders `Input: 1.3M`; the scenario's THEN expects 1,282,049. One of the two fails, and no third scenario disambiguates.",
      "recommendation": "Rewrite the THEN to `1.3M` (pi's Input got the new name and keeps `|group` for pi's exact `1,282,049`), and keep `$inputTokens` showing `78` as it does today."
    },
    {
      "id": "CB-2",
      "severity": "major",
      "location": "openspec/changes/session-report-variables/specs/statusline/spec.md:45-47, :65-68",
      "finding": "The trailing clause \"unknown while the prompt total is 0\" hangs off a sentence with three subjects (the two totals, the percentage), and no scenario in the delta states what `$promptTokens` and `$uncachedTokens` render in a session with no usage. The counts requirement pins its empty case (`0`) and the re-billing requirement pins its (`$0.000 0 0`); this one pins only `$cachedPercent`.",
      "rationale": "Under ADR 0020 one unknown variable blanks the whole instrument, label included (`extensions/jefferson/format.ts:638`), so the two readings of the clause differ by a visibly empty row. S8 of the orientation settles the intent (a sum reads 0) but the normative text does not, and no scenario would catch either reading.",
      "concrete_case": "Fresh session, format `Input: $promptTokens $cachedPercent` on a row with a label: reading the clause as covering the totals renders nothing at all, label included; reading it as the percentage's alone renders `Input: 0`. Both satisfy every scenario in the delta.",
      "recommendation": "Scope the clause explicitly to the percentage and add a scenario: fresh session, `label: \"\"`, format `$promptTokens $uncachedTokens` renders `0 0`, as `Tokens: 0` does (`openspec/specs/statusline/spec.md:441-444`)."
    },
    {
      "id": "CB-3",
      "severity": "major",
      "location": "openspec/changes/session-report-variables/specs/session-data-store/spec.md:46-52 citing openspec/specs/session-data-store/spec.md:459-464",
      "finding": "The figures requirement says \"The misses MUST be the ones pi's rule names, stated once in 'A cache-miss notice is the miss pi's own notice names' and cited rather than restated. That rule's display gate and the notice's stop-reason skip MUST NOT reach these figures.\" The cited requirement's own MUST is \"hold a cache-miss notice for the turns pi's transcript notice would flag and for no others\", and it requires \"pi's noise floor, its display gate, its five-minute TTL …, its resets …, and its price fallback … MUST all apply\". So the one home named for \"the misses\" states the gated notice set, and the TTL in it has no bearing on a count.",
      "rationale": "T12's remedy (cite one statement, do not restate) cannot be carried out against a requirement whose subject is the notice. The design must either add a MODIFIED requirement that states the miss rule's inputs once, or the rule ends up with two homes — which T1/T12 forbid.",
      "concrete_case": "A turn that misses 25,000 tokens at $0.02: above the noise floor (`notice.ts:31`), below the display gate (`notice.ts:147`). The cited requirement says no notice is held (living scenario \"A miss under the display gate\"); the figures requirement says the miss counts. A coder who reuses `missNotice` (`data/notice.ts:143-153`) gets 0 misses and fails \"A miss the notice never showed\".",
      "recommendation": "Add a fourth MODIFIED requirement to the session-data-store delta that states the scan's inputs once (noise floor, compaction/branch-summary resets, cache-warm predecessor, price fallback) and names the display gate and stop-reason skip as the notice's own additions; have both the notice requirement and the figures requirement cite it. The proposal's S13 delta list does not carry this fourth modification."
    },
    {
      "id": "CB-4",
      "severity": "major",
      "location": "openspec/changes/session-report-variables/specs/session-data-store/spec.md:46-75; extensions/jefferson/data/session-data-feed.ts:86-91; extensions/jefferson/data/session-data-store.ts:105-131; openspec/specs/session-data-store/spec.md:40-43",
      "finding": "Today the only cache-read price lookup runs on `message_end` (`session-data-feed.ts:86-91`), once per message, and answers `(find(...)?.cost.cacheRead ?? 0) / 1_000_000` — 0 for a model the registry does not know. Moving a lookup inside the entry scan puts a foreign call on the read path (`sample()` → `scan()`), where \"A read is synchronous and total\" says a read MUST NOT throw, and nothing in the delta states the answer for a model the registry does not know. `data/` may not import `faults.ts` (\"Imports between the homes run one way\": `data/` MUST import no source file outside itself), so a swallowed failure has no observable at all.",
      "rationale": "Standard §5 requires the explicit error behaviour at a boundary the change introduces, and this is a new adapter on the hottest path in the extension. The live `?? 0` and pi's `models.getModel(...)?.cost.cacheRead / 1e6` already answer the unknown-model case; the spec does not, so a coder may instead blank the instrument or skip the miss and still satisfy every scenario except \"A past miss's own price\", which is gated on the model being known.",
      "concrete_case": "A session resumed after its provider was dropped from `models.json`, holding a cache-write-only miss: the lookup answers undefined, the read answers 0, and the re-billed dollars become `missedTokens × paidPerToken` (pi does the same, so this is the parity answer). If `getModel` throws instead, the throw escapes `sample()` inside the footer's render and blanks the entire footer, which `:40-43` forbids.",
      "recommendation": "The design states: unknown provider/model → 0, citing pi and the live `?? 0`; the call is guarded so a throw answers 0 rather than escaping a read (the existing precedent is `homeDirectory()` at `session-data-feed.ts:19-26`); and it says whether anything observes the failure, since `data/` cannot reach the fault ledger."
    },
    {
      "id": "CB-5",
      "severity": "major",
      "location": "openspec/changes/session-report-variables/specs/session-data-store/spec.md:46-52 and :76-100; extensions/jefferson/data/session-data-store.ts:219-221",
      "finding": "`readPerToken` falls back to the model registry only when the missed message read nothing from cache (`notice.ts:133`; pi `cache-stats.js:32-34`), so `$rebilledCost` is a function of `models.json` as well as the session file. The scan is cached on `(sessionId, leafId)` and recomputed only when an append moves the leaf, and the MODIFIED derivation requirement keeps that key and names no other cause. A price change alone never moves the figures, while pi recomputes its report on every `/session`.",
      "rationale": "The derivation requirement says a value is \"recomputed only on one of its named invalidations, each named for its cause\"; the re-billing's price cause is unnamed, so the design would either violate that requirement or leave the dependence unstated. Either way it is a zero-decision gap that shows up as a user-visible mismatch.",
      "concrete_case": "A user edits `models.json` (or a provider registers late on restore) between two appends. pi's `/session` shows the new re-billed dollars; the footer shows the old ones until the next message moves the leaf, with no way to tell that from a bug.",
      "recommendation": "State the registry as a named input of the re-billing derivation and the currency it claims (as current as the scan's leaf), or add the registry to the derivation's named causes; S9's advice (`$timed(rebilledCost, 10)`) does not help, because a stale value is not a change."
    },
    {
      "id": "CB-6",
      "severity": "major",
      "location": "proposal.md, \"Impact → Docs, in the docs pass after Michael approves\"",
      "finding": "The proposal lists the live counts that go false as `docs/instruments.md` (\"twenty-two\", \"Fourteen… the other eight\"), `docs/extension-authors.md:212` and `extensions/jefferson/shipped.ts:31-33`. `docs/formats.md:24` (\"lists the twenty-two names it provides\") and `docs/formats.md:35` (\"Twenty-two variables are Jefferson's … Fourteen of them also carry a number … the other eight show text alone\") carry both counts and are not listed.",
      "rationale": "The docs pass will follow this list, and nothing in CI reads the docs prose, so two false statements ship. Standard §2 treats an incomplete current-state enumeration the same as a wrong one.",
      "concrete_case": "The docs pass adds eleven rows to `docs/instruments.md` and removes its counts; the release then documents twenty-two variables in `formats.md` beside a table of thirty-three.",
      "recommendation": "Add `docs/formats.md:24` and `:35` to the docs-pass list and apply the proposal's own remedy (remove each count, do not update it) in all five places."
    },
    {
      "id": "CB-7",
      "severity": "major",
      "location": "proposal.md \"What Changes\" (the cache-miss rule keeps one copy) and michael-orientation.md S5/T1; extensions/jefferson/data/session-data-store.ts:328-333; delta specs/session-data-store/spec.md:76-100",
      "finding": "`message_end` needs only the previous request, and it fires before the message is persisted. If the one shared scan is what the notice calls, every completed message runs a full session walk plus one registry read per past miss to build a totals object nobody reads — derived at a moment that is not a render, while the derivation requirement says a derived value is \"derived at most once per render … and recomputed only on one of its named invalidations\".",
      "rationale": "\"One copy of the rule\" is settled and right; \"one walk that computes everything\" is neither required by it nor free. Read literally, the remedy puts an unbounded per-message cost on the render path and a derivation outside the render, which the store spec's own words forbid.",
      "concrete_case": "A 400-entry session with 40 past misses: every `message_end` performs 40 registry lookups whose totals are discarded, and the next render scans again to produce the value that is actually read.",
      "recommendation": "Keep one home for the rule's parts (the reset/cache-warm normalisation, noise floor, price fallback) and let the notice walk for `prev` only, or state in the requirements that the notice consumes the previous request and that the totals stay a render-time derivation."
    },
    {
      "id": "CB-8",
      "severity": "major",
      "location": "openspec/changes/session-report-variables/specs/statusline/spec.md:76-81; openspec/specs/extension-source-layout/spec.md:529; extensions/jefferson/components/variables/compact-count.ts:1; proposal.md \"Impact → openspec/specs/extension-source-layout/spec.md\"",
      "finding": "The re-billing requirement MUSTs that the tokens are \"a compact count\", and `$rebilledTokens` cannot read the token totals, so its datum-group file must import `compact-count.ts` — a third datum group. That makes both \"`components/variables/` MUST hold … the count formatter two of them share\" (`extension-source-layout` :528-529) and the formatter's own header (\"The one number formatter two datum groups share\") false. The proposal defers this to the design on the ground that it is open, but the condition is already met by the delta under review.",
      "rationale": "This is the exact class the standard calls a false current-state reference left live: `openspec validate --strict` cannot see source imports, so a false MUST in a living spec passes every gate. If the message counts also use the compact form, four datum files import it.",
      "concrete_case": "After archive, `openspec/specs/extension-source-layout/spec.md:529` reads \"the count formatter two of them share\" while `context.ts`, `tokens.ts` and the new re-billing group import it.",
      "recommendation": "Write the layout delta in this change (drop \"two of them share\"; name the formatter's role as the one shared count formatter) and fix `compact-count.ts:1` in the same change, or forbid a third importer by keeping the re-billed tokens' text in `tokens.ts`."
    },
    {
      "id": "CB-9",
      "severity": "minor",
      "location": "openspec/specs/session-data-store/spec.md:109-115 (not modified by the delta)",
      "finding": "T11 counts three places whose enumeration of the scan's outputs the new datums make incomplete. \"Freshness never exceeds the host's delivery\" holds a fourth: \"a render reads the context usage, the token totals, the cost total or the latest response's usage\". The delta leaves that requirement untouched, so after the change no requirement names the two new groups as sample-time reads.",
      "rationale": "The orientation's stated remedy (name the scan's output once) is applied to three places; the fourth keeps a hand list the next change must reopen, and the freshness of `$cacheMisses` is then true only by inference.",
      "concrete_case": "A reader asking how current `$cacheMisses` is finds it only from the ADDED requirement's \"under the same key\", not from the requirement that states freshness for every datum.",
      "recommendation": "Extend the same wording — \"every datum the entry scan yields\" — to that scenario, or add the two groups to its WHEN."
    },
    {
      "id": "CB-10",
      "severity": "minor",
      "location": "openspec/changes/session-report-variables/specs/statusline/spec.md:10-18",
      "finding": "\"The form of a count's text is left open in `michael-orientation.md` §5\" makes a dated consult the home of a normative output, while the sibling requirement fixes `$cacheMisses` as \"a bare number\" and `$rebilledTokens` as a compact count. The only scenario touching the text is `$totalMessages|group`, which proves the number and never the text.",
      "rationale": "A requirement may not defer an observable to a non-normative document; the design would then be inventing a public output that no scenario tests, which the standard's §1 and §3 both refuse.",
      "concrete_case": "A session with 12,345 messages: `Msgs: $totalMessages` renders `Msgs: 12k` under `compactCount` and `Msgs: 12345` under a bare integer, and neither reading fails any scenario in the delta.",
      "recommendation": "State it in the requirement: a bare integer for the five counts (pi's report prints `67`, `27 calls`), compact for token figures, `|group` for pi's exact form — which also makes `$cacheMisses` the same rule rather than a special case."
    },
    {
      "id": "CB-11",
      "severity": "minor",
      "location": "tests/session-data-store.test.ts:153-157; tests/instrument.test.ts:48-58",
      "finding": "The proposal's test impact (eight `Readings` literals, six `createSessionDataStore` sites) implies but does not name two places a new `Readings` field must be added twice: `Object.keys(sample)` is asserted against a literal list of thirteen names, and `unreadable()` builds its unknown sample from the keys of one hand-written `unknown` literal, so its coverage grows only if that literal is edited.",
      "rationale": "Both are hand lists that a new datum silently escapes; the first fails loudly, the second passes while no longer proving the new field's unknown case.",
      "concrete_case": "Adding `messageCounts` to `Readings` leaves `assert.deepEqual(Object.keys(sample), [...])` failing with an extra key, and `unreadable()` still covers only the fields `unknown` lists.",
      "recommendation": "Compare against `Object.keys(seed)` in both, so a field cannot be added without its key order and its unknown case following."
    }
  ],
  "assumptions": [
    {
      "assumption": "pi 1.4.0 is the version pinned in this checkout",
      "status": "verified"
    },
    {
      "assumption": "`$inputTokens` currently means the input category alone (`totals.input`), so option A keeps its meaning",
      "status": "verified"
    },
    {
      "assumption": "The entry scan is keyed on `(sessionId, leafId)`, and `turnEnded` compares only the five totals and the latest response",
      "status": "verified"
    },
    {
      "assumption": "`/jefferson` enumerates the shared set at runtime, so the eleven names appear with no code change and no name list exists in production code outside `tokens.ts` and `INSTANT_NAMES`",
      "status": "verified"
    },
    {
      "assumption": "Eight test files build `Readings` by hand and `createSessionDataStore` has six call sites (the feed plus five tests)",
      "status": "verified"
    },
    {
      "assumption": "The notice's stop-reason skip is at `notice.ts:144`, its display gate at `:147`, and the per-message rate lookup at `session-data-feed.ts:86-91`",
      "status": "verified"
    },
    {
      "assumption": "The docs counts \"twenty-two\"/\"Fourteen… the other eight\" appear in `docs/formats.md:24,35` as well as the three places the proposal lists",
      "status": "verified"
    },
    {
      "assumption": "`compactCount` currently has exactly two importers, `context.ts` and `tokens.ts`",
      "status": "verified"
    },
    {
      "assumption": "pi counts a tool call as a `toolCall` content block and its total counts every `type: \"message\"` entry whatever its role",
      "status": "unverified"
    },
    {
      "assumption": "`ctx.modelRegistry.find` can throw",
      "status": "unverified"
    },
    {
      "assumption": "`bashExecution` is a member of the message role union, so the \"role no count names\" scenario has a typed fixture without a cast",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "What text should `$promptTokens` and `$uncachedTokens` render — a compact count or pi's exact figure?",
      "options": [
        "Compact count, matching `$totalTokens` (`1.3M`); `|group` gives pi's `1,282,049`",
        "Bare integer, matching pi's report exactly (`1282049`; `|group` → `1,282,049`)"
      ],
      "recommended_option": "Compact count, matching `$totalTokens` (`1.3M`); `|group` gives pi's `1,282,049`",
      "why": "The tokens instrument already requires compact counts for every token variable and its fresh-session scenario prints `Tokens: 0`; a bare integer would make these two the only token variables that are not compact, and 1,282,049 does not fit a footer row beside `Input:`."
    },
    {
      "question": "What text should the five message counts and `$cacheMisses` render?",
      "options": [
        "A bare integer (`67`, `27`), as pi's report prints them; `|group` localises",
        "A compact count like the token figures (`1.2k` past a thousand)"
      ],
      "recommended_option": "A bare integer (`67`, `27`), as pi's report prints them; `|group` localises",
      "why": "A count of messages is small and exact in practice, pi's report prints it exactly, the delta already fixes `$cacheMisses` as a bare number, and one rule for all six counts removes the open question rather than deferring it to the orientation document."
    }
  ],
  "not_checked": [
    "pi 1.7.0's `cache-stats.js`, `agent-session.js` and `interactive-mode.js` (only the install path `/Users/joelleibow/.pi/agent/install/releases/1.7.0` was confirmed present; no diff run against 1.4.0)",
    "Whether pi dispatches the extension `turn_end` event on its failure path",
    "Whether `ctx.modelRegistry.find` can throw in practice, and whether a registry can be incomplete when the first scan runs",
    "The `pnpm typecheck` / `pnpm test` baseline and any run of `openspec validate`",
    "taiknr (relied on `research-eleanor.md` Q7)",
    "Whether any test or CI check reads the docs prose, so a stale `docs/formats.md` would pass the suite",
    "The design's datum-group placement, which decides whether a second shared formatter file appears and whether `compact-count.ts` gains a third importer",
    "Whether the RENAMED-plus-MODIFIED combination in the statusline delta archives cleanly (taken from `michael-ruling-variable-table.md`, which reports validating it)"
  ]
}