{
  "assumptions": [
    {
      "assumption": "The current name lexer is `^[A-Za-z0-9_]+` at format.ts:76 and :97, so `$model.v2` parses as `model` plus the text `.v2` today (michael-orientation T7).",
      "status": "verified"
    },
    {
      "assumption": "`drawBar` clamps the filled column count, not the percentage, and a NaN percentage yields `\"\"` for both the filled and the unfilled part (bar.ts:23-26).",
      "status": "verified"
    },
    {
      "assumption": "`stateAt` counts `null` and `undefined` as 0 and places a negative or NaN reading above every threshold, i.e. at the top level (thresholds.ts:72-74).",
      "status": "verified"
    },
    {
      "assumption": "The notice feed is gated on a cell named `jefferson.default.notice` (configuration.ts:648), passed as `noticeSeconds` to the feed (startup.ts:141-145), and the store refuses to stamp or show a notice without it (session-data-store.ts:134).",
      "status": "verified"
    },
    {
      "assumption": "The store never hides an expired notice; the only expiry is `declaration.shownUntil` applied at instrument-binding.ts:452-454, for a declaration that declares it.",
      "status": "verified"
    },
    {
      "assumption": "A document's own definition can only be answered by `source.resolve`, which both the row path (configuration.ts:563) and the instruments block (:410) use, and an unresolved non-provided name in the block is skipped silently (:408-417).",
      "status": "verified"
    },
    {
      "assumption": "`format.ts` and `components/` may import only the *types* of `data/`, and `data/` imports no file outside itself (ARCHITECTURE.md:59-69).",
      "status": "verified"
    },
    {
      "assumption": "`tests/jefferson.test.ts:232-296` pins each shipped file's exact runtime exports and fails on any shipped file the pin does not cover, and :316 checks the import direction by reading the files.",
      "status": "verified"
    },
    {
      "assumption": "The published contract has `variables` required on `ContractDeclaration` and no registration-level `variables` (instrument-contract.ts:34-56), the sample provider registers as `extension: \"sample-provider\"` (provider.mts:26), and the registration vet refuses a whole registration at its first fault (registration-listener.ts:133-181).",
      "status": "verified"
    },
    {
      "assumption": "`/jefferson` reports only the installed row count (startup.ts:102-119) and the fault ledger clears both its told set and its queue at `session_shutdown` (faults.ts:68-73).",
      "status": "verified"
    },
    {
      "assumption": "The baseline `pnpm typecheck` clean and `pnpm test` 648 of 648 at `76fb548`, and that the only untracked files are the two research reports (proposal.md, michael-orientation.md).",
      "status": "unverified"
    },
    {
      "assumption": "taiknr's current registration (per-instrument `variables`, a bare `$bar`, a `bar` member) matches michael-orientation T2 and so will be refused.",
      "status": "unverified"
    },
    {
      "assumption": "Joel's `~/.pi/agent/pi-jefferson.json` uses the retired names and a bare `$bar`, so it rejects whole on first start (T1).",
      "status": "unverified"
    }
  ],
  "findings": [
    {
      "concrete_case": "A coder places `data/variables.ts` exporting `{ model: r => r.model, ... }` and imports it from `components/instruments/model.ts`. `format.ts` cannot legally import that value, and `model.ts` importing `data/` breaks ARCHITECTURE.md:65 — jefferson.test.ts:316 goes red. Alternatively `components/instruments/variables.ts` works for the instrument files and is invisible to `format.ts`, which is only acceptable if format.ts never needs the table as a value — a fact the delta never states, so an implementer who moves `$bar`'s numeric lookup into `format.ts` will try to import it and fail.",
      "finding": "The Impact names `extensions/jefferson/data/` and `components/instruments/` as the homes for \"the variable declarations now beside the data they read\", but the documented import direction forbids a runtime variable table being read from either place by the files that need it. `format.ts` imports \"the types of `components/instruments/` and `data/`\" only, and `components/` files import \"the types of `data/`\" only, so a runtime table in `data/` cannot be imported by any instrument file and one in `components/instruments/` cannot be imported by `format.ts`. The only compliant shapes are (a) the table lives in `components/instruments/` and each instrument's declaration holds a reference to that one object while `format.ts` keeps reading `declaration.variables`, or (b) the table is passed into `parseFormat`/`resolveFormat` as a parameter whose type alone lives in `data/`. Neither is stated, and the delta's \"An instrument's own variables\" scenario (\"no instrument's declaration carries a variable\") does not distinguish a declaration that spreads the shared table from one that declares its own.",
      "id": "CB-01",
      "location": "proposal.md \"## Impact\" first bullet; ARCHITECTURE.md:59-69 (import direction); extensions/jefferson/format.ts:14-20, 49-58; tests/jefferson.test.ts:232-296",
      "rationale": "This is the change's central placement decision (O1) and the impact bullet points at a home the rules close. It also decides whether the delta's source-inspection scenario is writable as a test: `jefferson.test.ts:232-296` pins each shipped file's exact runtime exports and fails on any uncovered shipped file, and :316 checks the import direction by reading the files, so a wrong placement is a red suite rather than a review comment — but only if the design names the placement in advance. Under (a) the scenario needs referential equality (`declaration.variables` is the one shared object), because a spread passes a source grep and fails the intent.",
      "recommendation": "State the home and the read path in the design's Module & File Placement before any task: name the one file, who imports it (instrument declaration files only), how `format.ts` reaches the set (through the declaration it already receives, or as an argument), and that each shipped declaration holds the one shared object by reference. Add the new file and the changed export lists to the Impact's tests bullet, and word the delta's inspection scenario as \"every shipped declaration's `variables` is the shared set itself\".",
      "severity": "major"
    },
    {
      "concrete_case": "An implementer writes the regex from the requirement sentence. Joel's document defines `llm` as `$model via|dim $taiknr.tokensWithheld`. The parser reads variable `taiknr.t` (no extension named `taiknr.t`), refuses the instrument, and the row renders `blank` — while the delta's \"Another provider's variable\" scenario, which expects the withheld count, fails only after the design has been built on the wrong grammar.",
      "finding": "Read literally, the grammar sentence makes a dotted name one character long: \"letters, digits and underscores, optionally followed by one `.` and then a letter or digit\". That reading gives `$taiknr.tokensWithheld` the name `taiknr.t` and the text `okensWithheld`, which contradicts the delta's own acceptance scenario and the card's format. The sentence needs to say the part after the dot is itself a run starting with a letter or digit.",
      "id": "CB-02",
      "location": "specs/statusline/spec.md — ADDED \"A variable's name carries at most one namespace\", first sentence; extensions/jefferson/format.ts:76, :97",
      "rationale": "The name grammar is the change's foundation and it is implemented in two places today (`format.ts:76` for `$`, `:97` for `|`), soon to be three with `$bar(...)`. Two conformant-looking regexes follow from the two readings — `/^[A-Za-z0-9_]+(\\.[A-Za-z0-9])?/` and `/^[A-Za-z0-9_]+(\\.[A-Za-z0-9_]+)?/` — and the scenario set cannot tell them apart for the case that matters: `$model.v2` under the short reading is namespace `model`, variable `v`, which is still unknown and still refuses, so the \"A dot and a name after it\" scenario passes on a wrong lexer. Only the card's `$taiknr.tokensWithheld` fails, and it lives in a different requirement.",
      "recommendation": "Reword to: \"A variable's name MUST be one run of letters, digits and underscores, then optionally one `.` and a second run of letters, digits and underscores that starts with a letter or digit; a dot joins the name only when a letter or digit follows it.\" Name the regex once in the design and have both lexer sites (and `$bar`'s argument) read it, with a test that `$taiknr.tokensWithheld` parses as one name.",
      "severity": "major"
    },
    {
      "concrete_case": "(a) A document defines `llm` with `$bar(contextPercent)` and a future numeric reading answers NaN (a computed percentage over a zero window). Expected under the delta: the whole track unfilled in `dim`, and the threshold at 0 in force. Actual on today's drawing plus a naive clamp: the bar's columns are empty strings, the row shows only its text with a silent gap, and `stateAt` picks the top level. (b) A provider declares `variables: { pct: () => undefined }` beside a numeric reading that answers `43.2`; `$bar(pct)` is blank under \"the variable is unknown\" and full under \"the number is known\", and nothing in the delta picks one.",
      "finding": "The delta needs three states where the code has two, and says neither what decides \"known\" nor what a non-finite number becomes. Today `undefined` from the bar's reading blanks the instrument (`format.ts:305-306`) and `null` draws an empty track; `drawBar` then computes `Math.max(0, Math.min(barWidth, Math.floor(NaN)))` for a non-finite value, which is NaN, so both `\"█\".repeat(NaN)` and `\"░\".repeat(barWidth - NaN)` are `\"\"` — the bar vanishes instead of drawing a dim track. Meanwhile `stateAt` treats NaN as above every threshold (top level) while the drawing treats it as nothing, so the two readers disagree exactly where the delta says they must agree.",
      "id": "CB-03",
      "location": "specs/statusline/spec.md — ADDED \"A bar of a value that is no number draws empty\", \"A bar's number is what its thresholds watch\", \"Only a variable the format names can blank an instrument\" (\"A known variable that carries no number\"); extensions/jefferson/format.ts:305-306, components/visuals/bar.ts:23-26, thresholds.ts:72-74",
      "rationale": "The requirement list gives outcomes (unknown blanks; known-but-numberless draws empty; out of range clamps) but not the sentinel contract that produces them, and the one phrase that would settle it — \"clamped to 0 to 100 once\" — does not cover NaN, which `Math.min`/`Math.max` propagate rather than clamp. The same gap runs the other way for known-ness: `$bar(model)` must draw an empty track although `model` has no number, so \"known\" cannot be the numeric reading; the delta never says it is the variable's text. That choice is visible in production: it decides whether `$bar(model)` costs one resolver call or two, and whether a provider's text resolver runs for a format that draws only its bar.",
      "recommendation": "Write the number's contract into one requirement: a variable is unknown when its own text resolver answers `undefined` (that blanks any format naming it, `$bar` included); a known variable whose number is `null`, missing, or not finite draws its whole track unfilled in `dim`; the number is normalised once, in one exported function that both `drawBar` and `stateAt` call, so NaN becomes 0 before either reads it. Add two tests: `$bar(model)` draws exactly `barWidth` dim columns, and a NaN reading draws the same track with the state at 0 in force.",
      "severity": "major"
    },
    {
      "concrete_case": "A cache-miss notice arrives at t with `seconds: 10`. A document defines `llm` with the format `$notice` and places it in row 2 while row 1 places `notice`. At t+10 the expiry repaint fires: row 1 renders nothing, and row 2 still renders `Cache miss: 125k tokens re-billed`. It keeps rendering it at t+3600, through later renders and theme changes, until some other notice replaces the slot or the session ends — with no warning, because nothing faulted.",
      "finding": "The notice's visible time does not follow `$notice` into another instrument. The store deliberately never hides an expired notice (\"The store never hides the datum\", session-data-store.ts:115-117); the hide is `timed(text, declaration.shownUntil(readings), readings.sampledAt)` at instrument-binding.ts:452-454 and it runs only for a declaration that declares `shownUntil`. The delta keeps that member on the `notice` instrument and adds a custom instrument that names `$notice`, so the custom row shows the last notice with no expiry at all. Its \"one visible time and one expiry\" claim is written only for two spellings of the notice instrument, not for a format that names the variable.",
      "id": "CB-04",
      "location": "specs/statusline/spec.md — MODIFIED \"The notice instrument\" and ADDED \"A variable is shared, and any instrument may name it\" scenario \"A custom instrument naming the notice\"; extensions/jefferson/components/instruments/notice.ts:38-41, components/instruments/instrument-binding.ts:452-454, data/session-data-store.ts:115-117",
      "rationale": "This is the delta's own shared-variable promise failing on its most stateful variable: everything else a format can name is a pure reading of the sample, and `$notice` is the one datum with a deadline. The consequence is stale data that looks live — the worst failure mode for this lens — and it appears precisely in the card's acceptance direction (a user's own instrument). O4 asks about `formats`, `seconds` and the feed gate but not about the expiry half of the gate.",
      "recommendation": "Put the visible time on the variable, not on the instrument: `$notice` resolves to `undefined` once `readings.sampledAt` is at or past the notice's instant, so every format naming it hides together and `shownUntil` leaves the declaration. Add a scenario: a custom instrument naming `$notice` renders nothing at and after the instant, and one render shows both cells agreeing. If the design keeps the instant on the declaration instead, it must say that every instrument whose format names `$notice` is timed at bind — which needs the parse before the bind and is the second-order case of CB-08's option ordering.",
      "severity": "major"
    },
    {
      "concrete_case": "A document carries `{\"instruments\": {\"llm\": {\"label\": \"\", \"format\": \"$notice\"}}, \"rows\": [[{\"instrument\": \"llm\"}]]}`. No cell is named `jefferson.default.notice`, so `noticeSeconds` is `undefined`; `message_end`, `session_compact` and `session_tree` are never subscribed; `$notice` resolves `undefined` forever and the row renders blank. The user sees an empty row and no warning — indistinguishable from \"there is no notice right now\".",
      "finding": "The notice feed is gated on a row placing the instrument named `notice`, and that gate is computed from cell names at read time (configuration.ts:648: `row.cells.some(cell => cell.name === source.noticeGate.name)`). A document whose only notice consumer is a custom or provided instrument naming `$notice` therefore gets `noticeSeconds === undefined`, the feed never subscribes (session-data-feed.ts:76), the store refuses to stamp or show a notice (session-data-store.ts:134), and `$notice` is permanently unknown — silently. The Impact lists none of `startup.ts`, `data/session-data-feed.ts` or `data/session-data-store.ts`, so the plan would not reach the files that carry the gate.",
      "id": "CB-05",
      "location": "proposal.md \"## Impact\" source bullet; extensions/jefferson/configuration.ts:648-651, startup.ts:141-145, data/session-data-feed.ts:76, data/session-data-store.ts:134; specs/statusline/spec.md ADDED \"A document defines a custom instrument\" scenario \"A custom instrument naming the notice\"",
      "rationale": "The delta requires the custom-instrument case to work (\"A custom instrument naming the notice ... that row shows the notice\") but the gate it inherits is name-based rather than format-based, and the new rule is only computable after every placed instrument's segments are parsed — thresholds' own formats included. A provided instrument that registers after the read makes it worse: its format can name `$notice` with no way to reopen a subscription that was never taken.",
      "recommendation": "Gate on what the placed formats name rather than on a cell's name, computed after the whole document is bound, and state what happens when a provided instrument registering mid-session names `$notice` (either keep one subscription whenever any format could name a composed variable, or re-open the feed from the registration's repaint). Add the three files to the Impact's source list; if `seconds` moves off the `notice` instrument (O4), say where the store's visible time comes from when that instrument is not placed.",
      "severity": "major"
    },
    {
      "concrete_case": "taiknr's `savings` declares `bar: () => \"50\"` (a string from a config file). Under the requirement the row renders blank with one warning; under the scenario it renders its label and text with an empty track and one warning. A test written from the scenario and an implementation written from the requirement disagree on the first render, and the fault ledger's once-per-scope-and-kind rule means the choice also decides whether the user files a bug about a blank row or about a bar that never fills.",
      "finding": "The delta's requirement and its own scenario disagree about a provider's non-finite numeric reading. The requirement says \"a resolver, a form or a number a bar draws blanks it, label included\"; the scenario says the entry \"draws an empty track, and the fault is reported once\". The living spec is consistent with itself (requirement \"a `bar` blanks it\", scenario \"the entry renders nothing\"), so the contradiction is introduced by this delta's rewrite of the scenario, and the code today matches the requirement: `adaptProvidedDeclaration`'s fault path returns `undefined` for `bar`, and `resolveFormat` blanks on `undefined`.",
      "id": "CB-06",
      "location": "specs/instrument-registration/spec.md — MODIFIED \"Provider code costs one entry and no more\", requirement sentence versus Scenario \"A bar that returns text\" (delta lines 143 and 170-172)",
      "rationale": "The two outcomes are distinguishable in every render and one of them contradicts the rule this same requirement exists to state — that provider code costs one entry and no more. An implementer following the scenario must make a non-finite reading into \"known with no number\" (the `null` path) instead of a fault, which changes whether the fault is recorded at all and therefore whether the user is ever told their provider's number is wrong. Since this requirement is the sole delta for the provider boundary and it is being rewritten anyway (the wrapping rule becomes \"any instrument whose format names a provider's variable\"), the contradiction will be resolved by whoever writes the parser, not by the spec.",
      "recommendation": "Pick the requirement's behaviour — a value outside the declared type is a fault and blanks the entry, label included — and restore the scenario's old THEN (\"the entry renders nothing, and the fault is reported once\"). Keep \"draws an empty track\" for the case that deserves it: a *valid* `null` from a provider's bar, which is not a fault.",
      "severity": "major"
    },
    {
      "concrete_case": "A document carries `{\"instruments\": {\"llm\": {\"label\": \"\", \"format\": \"$model via|dim $provider\"}}, \"rows\": [[{\"instrument\": \"llm\"}]]}`. If the definitions map is not consulted inside `normalizeDocument`, the block entry is skipped silently (the format is accepted-looking but never applied), and the row's cell records `llm` in `unknownNames`, renders `blank`, and warns `row 1: \"llm\" is not a known instrument` after startup — a warning that blames the user's row for a document that defines it.",
      "finding": "A document's own definition has exactly one place it can be answered — `source.resolve(normalized)`, the single lookup both the row path and the `instruments` block use — and the delta never says so. If definitions are resolved anywhere else (for example by wrapping `resolve` at the composition root), a definition's settings are silently ignored: `readInstruments` finds no declaration, sees a non-provided name, and `continue`s with no warning and no held value (configuration.ts:408-417).",
      "id": "CB-07",
      "location": "specs/statusline/spec.md — ADDED \"A document defines a custom instrument\" and MODIFIED \"A bare name means the default instrument of that name\"; extensions/jefferson/configuration.ts:44-60, :408-417, :555-566, startup.ts:134, tests/configuration-source.ts:23-24",
      "rationale": "T11/O9 frame this as \"resolve the read's own definitions before the registry\", which sounds like a lookup order but is really a placement question: the definitions must live inside the read, or `refused` and `unknownNames` cannot agree with them, and a definition would outlive the document that made it. `ConfigurationSource.resolve` is supplied by the composition root and is also supplied by the test helper, so both would need the definitions map if the answer is \"wrap resolve\". `Cell.name` is what the notice gate keys on and what `reading.refused` is checked against, so where a definition's `name` comes from (`llm` or `jefferson.default.llm`) decides two other mechanisms.",
      "recommendation": "State in the design that `normalizeDocument` builds the read's definitions first, that both the row path and the instruments block consult them before `source.resolve`, that they are dropped when the read ends (never entering the registry), and what `Cell.name` and the normalized name of a definition are. Add the positive scenario: a definition placed in a row and configured in the block resolves to one instrument with one configuration, and neither path warns.",
      "severity": "major"
    },
    {
      "concrete_case": "A document defines `llm` as `$model.v2` and `cost` as `$taiknr.saved`; `model` and `taiknr` both never register. `unknownNames` can hold at most `row 3: \"llm\"`-style entries, so the namespace half of the warning has nowhere to live; if the design pushes both through `faults.record` under one kind with scope `jefferson.default.llm`, the second fault is silently dropped, and if it reuses `scope: name` for the namespace, a document naming two unregistered namespaces in one instrument reports one of them.",
      "finding": "This change adds at least five new refusals and one changed fault surface, and none of them has a stated `kind`, channel or dedupe rule. The three live channels are not interchangeable: `Configuration.warning` is one string for a whole-document rejection delivered at `session_start`; `unknownNames` carries only `{written, normalized, row}` and `acceptedWarning` prints one fixed sentence; the fault ledger dedupes by `scope`+`kind` for the session and is closed at shutdown. The delta needs a warning that names an instrument *and a namespace* — which has no row and no `UnknownName` field — and a refusal of a custom definition, which today has no holder in `reading.refused` and no sentence.",
      "id": "CB-08",
      "location": "specs/statusline/spec.md (refusal sentences in \"A bare name means...\", \"$bar names the variable it draws\", \"A bar's number is what its thresholds watch\", \"A document defines a custom instrument\", \"A variable's name carries at most one namespace\"); specs/instrument-registration/spec.md \"A registration carries one declaration per instrument\"; extensions/jefferson/configuration.ts:85-92, :555-566, :686-688, startup.ts:59-71, :102-119, faults.ts:16-35, :52-57",
      "rationale": "The implementation-readiness standard's §5 asks for exactly this at a boundary, and this repo already has the precedent: bar-thresholds' design carries a \"Fault kinds and sentences\" table because `kind` is the dedupe key and `part` is the user's sentence. Without it, two different namespace faults on one instrument collapse to one notice, and a refusal found while a provider registers can only ever reach the ledger, never `Configuration.warning`. The delta's \"A dot and a name after it\" scenario (\"one warning naming it and the namespace arrives once startup has completed\") is unimplementable on the current `UnknownName` shape, which is a concrete code change the design must schedule.",
      "recommendation": "Have the design carry a fault table for every new refusal — scope, `kind`, `part`, which channel delivers it, and whether it dedupes — and extend `UnknownName` (or add a second post-startup list) for the namespace sentence. Name who records a refused custom definition (`reading.refused` under its normalized name) so its rows render `blank` without an unknown-name warning, as the delta's \"A dot and a name after it\" scenario requires.",
      "severity": "major"
    },
    {
      "concrete_case": "The docs pass follows the list, updates README, notices.md and the author guide, and ships `docs/instruments.md` still saying the thinking instrument takes `$level`. A user copies `{\"thinking\": {\"format\": \"$level|capitalize\"}}` from the table, the whole document is refused, and the placeholder row appears — the documented behaviour and the shipped behaviour disagree on the first thing the docs are for.",
      "finding": "The Impact's Docs list omits the page that is nothing but the variable table (`docs/instruments.md:11-17` lists `$level`, `$tokens/$window/$percent`, `$input/$output/$cacheRead/$cacheWrite`, `$name`), the examples that will now be refused (`docs/configuration.md:126-148` uses `$percent $bar` and thresholds), `docs/formats.md:100`/`:122`, and ADR 0021:28, which quotes `$level` in its decision prose. The Tests bullet names a \"bar suite\" and a \"provider suite\" that do not exist as files — bar assertions live in `format.test.ts:701-709`, `width-plan.test.ts` and `row-renderer.test.ts`, provider assertions in `registration.test.ts` — and it omits the two helpers this change edits: `tests/configuration-source.ts` hard-codes `noticeGate: NOTICE_GATE`, and `tests/shipped-instrument.ts` resolves only `jefferson.default.<bare>` and so cannot find a document's own definition.",
      "id": "CB-09",
      "location": "proposal.md \"## Impact\" — \"Docs\" and \"Tests\" bullets; docs/instruments.md:11-17, docs/configuration.md:126-148, docs/formats.md:100 and :122, docs/adr/0021 (line 28); tests/ (no bar.test.ts, no provider.test.ts), tests/configuration-source.ts:31, tests/shipped-instrument.ts:6-8",
      "rationale": "Docs never block this feature, but the docs pass is handed the proposal's list, and `docs/instruments.md` is the page a user reads to learn a variable's name — leaving it out guarantees the most-read page describes nine names that now reject the document. On the test side the missing helper matters more than the missing suite names: both helpers encode current-state assumptions the change breaks (a name-keyed notice gate, and a shipped-only lookup), and a coder who never opens them gets a green suite that no longer exercises the feature.",
      "recommendation": "Add `docs/instruments.md`, `docs/formats.md`, `docs/configuration.md` and ADR 0021 to the Docs list, and replace the suite names with the real files plus `tests/configuration-source.ts` and `tests/shipped-instrument.ts`. If the notice gate or the definition lookup moves, say in the same bullet which helper follows it.",
      "severity": "minor"
    }
  ],
  "lens": "council-codebase",
  "mode": "council",
  "not_checked": [
    "The baseline claim (`pnpm typecheck` clean, `pnpm test` 648 of 648 at `76fb548`): I have no shell in this pass and verified nothing by execution.",
    "Branch state and PR #26: whether `bar-thresholds` is unmerged and whether `custom-instruments` sits on top of it.",
    "taiknr's repository and its Jefferson declaration (T2, T3), and Joel's `~/.pi/agent/pi-jefferson.json` (T1) — both outside this workspace.",
    "The living specs in full: I read the requirement headings of `openspec/specs/statusline/spec.md` and the specific ranges cited (107, 317, 371-387, 552-556, 1831-1870, and instrument-registration:163), not the whole files.",
    "The `docs/` bodies in full: I grepped for the retired names and read the ranges cited, not the pages end to end.",
    "The pi host's own behaviour at the pin (theme token set, `resources_discover` ordering, `ContextUsage` nullability) — taken from the repo's comments and Chidi's report, not resampled.",
    "Whether the delta specs' scenario counts are complete against the capability requirements — a different lens's job."
  ],
  "owner_questions": [
    {
      "options": [
        "The variable carries the instant: `$notice` resolves to nothing once the render's instant is at or past it, and `shownUntil` leaves the instrument declaration",
        "Each instrument whose format names `$notice` is timed when it binds, and the declaration keeps the instant",
        "Leave the instant on the notice instrument and accept that a custom instrument naming `$notice` keeps showing the last notice until another replaces it"
      ],
      "question": "Does `$notice`'s visible time move onto the variable, so every instrument that names it expires at the same instant?",
      "recommended_option": "The variable carries the instant: `$notice` resolves to nothing once the render's instant is at or past it, and `shownUntil` leaves the instrument declaration",
      "why": "The store never hides an expired notice, so option three shows stale text forever with no warning — the failure mode you would least like to debug in your own footer. Option one keeps one home for one datum and needs no per-instrument rule; option two spreads the gate across every declaration that happens to name the variable."
    },
    {
      "options": [
        "A follow-up card owns it, and this change's design records the paths that need it",
        "Grow the report now: the document path it chose, the names it refused, and the names still unknown",
        "Neither, and accept the transcript warning as the only signal"
      ],
      "question": "Should `/jefferson` grow a summary of what the document refused, or does a follow-up card own it?",
      "recommended_option": "A follow-up card owns it, and this change's design records the paths that need it",
      "why": "Today the only signal is one transient `notify` that is deduped per session and dropped at shutdown, and this change adds at least five ways to end up with a correct-looking footer showing the wrong thing. The report is cheap — the read's `path`, `warning` and `unknownNames` are already retained at startup — but growing it is scope you did not ask for, so recording it as a card keeps this change honest without pretending the gap does not exist."
    }
  ],
  "paraphrase_existing": "",
  "paraphrase_proposes": "",
  "recommendation": "Send this to design, not back to the proposal. Every current-state citation I opened lands where it claims: format.ts:76 and :97 take a bare `[A-Za-z0-9_]+` name, the `$bar` second-bar and modifier refusals sit at format.ts:88 and :128, the option check really does run before the parse (configuration.ts:451 vs :455), `isProvidedName` really is the only thing wrapping a provided instrument (configuration.ts:640-642), `stateAt` really counts `null` as 0 and a negative as below every threshold (thresholds.ts:72-74), `drawBar` really clamps columns and not percent (bar.ts:23), Jefferson's own payload really answers before any read (registration-listener.ts:376), the unknown-name sentence really is `row N: \"X\" is not a known instrument` (configuration.ts:687), the sample provider really is `sample-provider` (provider.mts:26), and the living requirement at instrument-registration spec.md:163 exists as quoted. Two current-state claims in michael-orientation.md are wrong in a way that matters: the `then`-getter check is at instrument-binding.ts:152-157, not :105-107, and `drawBar` does not \"draw 0 columns\" for NaN — it draws no track at all, because `repeat(NaN)` is `\"\"`. The real defects are in what the deltas leave unstated: where the shared variable set can physically live under the documented import rules, what distinguishes unknown from known-but-numberless for `$bar`, the notice's two independent gates (the feed and the expiry), a provider `bar` scenario that contradicts its own requirement, a resolution seam that silently swallows a document's own instrument's settings, and five new refusals with no fault kind, no channel and no durable surface. None of them blocks the proposal; each becomes a decision a coder would otherwise make alone, and four of them produce a footer that looks fine while showing the wrong thing."
}