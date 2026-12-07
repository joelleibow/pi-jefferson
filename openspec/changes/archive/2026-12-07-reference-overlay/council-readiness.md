{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The proposal and deltas are mostly sound and I found no blocking gaps. The migration story is safe: there is no persisted state, no new configuration key, and the contract keys are additive and optional, so downgrading to 0.22.0 is free and old providers keep working. Design must close these before tasks can be zero-decision. (1) The extension tab label is `taiknr` in one place and `$taiknr` in another. (2) The overlay's width, anchor and clipping are undecided, and the 'at least 72 columns' art scenario is false once the frame's four columns are counted. (3) The Number column has no formatting rule, and its one reading rule sits in a closure inside `resolveFormat`. (4) The highlight marker, key-hint strings, confirmation strings and edge-of-list behaviour are unstated, so tests cannot assert them. (5) 'Every terminal height' and 'narrow screen' have no thresholds. (6) Provider-supplied `group` and `meaning` strings are drawn raw. (7) The file boundary omits `instrument-binding.ts`, which hand-builds every provider variable and would silently drop the new keys. (8) Parts 2 and 3 cannot MODIFY requirements that exist only in part 1's unarchived delta. (9) The existing `tests/fake-theme.ts` cannot prove the theme and 256-colour scenarios, and the wordmark proof needs a committed fixture and independent expected values. Settle these in `design.md`, and add the missing scenarios listed below. Mark the frame's look, the 256-colour look, live feel, real clipboard and `/reload` with the overlay open as Joel's to observe.",
  "findings": [
    {
      "id": "RDY-01",
      "severity": "major",
      "location": "specs/statusline/spec.md, scenario 'An extension's table' vs specs/reference-overlay/spec.md, 'An extension's tab lists only what it published' and owner-rulings.md R7",
      "finding": "The extension tab's label is stated two incompatible ways. The statusline delta says taiknr's tab is 'headed `$taiknr`'. The reference-overlay delta and R7 say 'under the extension's registered name'. The living statusline spec also writes 'headed `$<name>`'.",
      "rationale": "A coder writing the tab-strip test must choose between the label `taiknr` and `$taiknr`. That is a design choice the zero-decision rule forbids leaving. R7 quotes Joel's wording 'Each extensions tab should be the name the provider used', which points at `taiknr`.",
      "concrete_case": "The scenario 'An extension that published one variable' says 'the tab opens with the sentence naming taiknr'. The statusline scenario asserts a heading `$taiknr`. One test cannot satisfy both.",
      "recommendation": "Settle the tab label once (recommended: the bare registered name, `taiknr`) and reword the statusline delta to match. Also state whether the tab shows a separate heading line above the sentence. Jefferson's own tab label ('Jefferson') should be stated in the same place."
    },
    {
      "id": "RDY-02",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'The overlay is drawn for laptop and monitor widths' and 'The header shows the approved wordmark'; handoff/dragon-lab.ts.txt",
      "finding": "The overlay's own width, anchor, margin and minimum width are specified nowhere, and the art scenario's threshold is wrong. The scenario says 'in a terminal at least 72 columns wide … every cell matching'. The frame costs 4 columns (border plus pad each side in the lab), so the art needs an overlay at least 76 columns wide, and the overlay is narrower than the terminal. Pi's default overlay width is min(80, available). The lab used `width: '80%', minWidth: 70, margin: 1`.",
      "rationale": "'Clips like any other line' is ambiguous inside a frame. The compositor cuts at the overlay width and drops the right border. The lab's `fit` truncates inside the border and keeps it. The proof also differs: a test calls `render(width)` with the overlay's width, not the terminal's.",
      "concrete_case": "A 90-column terminal with the lab's `80%` gives an overlay 72 columns wide and 68 inside the frame. The scenario 'at least 72 columns wide … every cell matching' then fails, with the art clipped by 4 columns. The same scenario also fails at 72 to 75 columns of overlay width.",
      "recommendation": "Decide `overlayOptions` (width, minWidth, anchor, margin, maxHeight or none) once, in one home. Restate both art scenarios in terms of the overlay's render width (art intact at width ≥ 76, clipped inside the frame below that). Name the clip rule (truncate each line to the inner width and keep the borders). Add boundary cases at widths 75, 76 and 0."
    },
    {
      "id": "RDY-03",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'The Number column shows the number a modifier reads'; extensions/jefferson/format.ts:675-685, extensions/jefferson/components/instruments/instrument-binding.ts:483-487",
      "finding": "Three gaps. (a) The spec does not say how a number is written. (b) The one rule for 'the number a modifier reads' is a closure (`numberOf`) inside `resolveFormat`, not an export. (c) 'A modifier or `$bar` reads' names two different readings. The modifier reads the raw finite number, and the bar's slot reads it through `percentDrawn` after treating a variable with no `number` member as 0.",
      "rationale": "Orientation §5 leaves 'how the Number column writes a number' open and leans toward the raw number. Raw JS numbers are noisy: `cachedPercent` is `(cacheRead/prompt)*100`, so it prints something like 93.17073170731707, and a float cost prints a long tail. The tail overflows the column and defeats the pad calculation. Re-implementing `isBoolean` and finite-number handling in the content builder invites drift from what modifiers actually receive.",
      "concrete_case": "`$cachedPercent` with totals input 100, cacheRead 1000, cacheWrite 0 gives a raw number 90.9090909090909. A test pinning 'the number a modifier receives' needs an exact string, and the spec does not give one. A provider Boolean `recallRunning` must be blank via `isBoolean()`, a rule the builder can only copy from `numberOf`.",
      "recommendation": "State in the spec: the Number column reads through one shared function (export it from `format.ts` and have `resolveFormat` use it). Pick the modifier's raw number, not the bar's normalised value. Fix the written form (for example `String(n)` with a stated precision cap) and avoid `Intl` (ICU/Node 22 vs 26). Add scenarios for 90.909… and 0.0973. Add boundary cases: `0`, negative, `-0`, `NaN`, `Infinity`, `1e21`, a composed variable (no number member), and a provider whose `number` throws (blank, plus one ledger fault)."
    },
    {
      "id": "RDY-04",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'A section is chosen by a letter key', 'Arrows or j and k move the highlight', 'Enter or c copies', 'The keys and the highlighted line stay in view'",
      "finding": "Nothing observable is specified for the highlight, the key hints, the copy confirmation or the edges of the list. Unstated: how a highlighted line differs from the others (SGR, marker, or both); the exact hint strings; the confirmation wording; which row is highlighted on open and after `tab`/`shift+tab`; what `k` does on the first variable and `j` on the last (stop or wrap); whether a keypress no section handles clears the confirmation; and the behaviour when a tab's table has one row.",
      "rationale": "Standard §3 requires each scenario to name a test asserting observable output. 'The keys it offers include the one that closes the overlay and `v`' cannot be asserted without the strings. 'The highlight returns to the line it came from' needs a marker to assert on. Without edge rules the coder invents them.",
      "concrete_case": "Moving the highlight with `j` from the last variable of Jefferson's tab: wrap to the first, stay, or move into the next section's heading? Pressing the unbound letter `x` after a copy: does 'until the next key' end?",
      "recommendation": "Add to the spec or design: the highlight's rendering (a theme token and a non-colour marker so it survives a 256-colour or monochrome theme), the literal hint and confirmation strings, 'opens with the first variable row highlighted and resets on tab change', stop-at-ends (or wrap) stated once, and 'any key clears the confirmation'. Add scenarios for first-row `k`, last-row `j`, `shift+tab` from Jefferson (wraps to the last extension or stays), and capital letters (`V`, `J`, `C` are ignored because `matchesKey('j')` is false for `J`)."
    },
    {
      "id": "RDY-05",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'The keys and the highlighted line stay in view' and 'Each tab is one table with one column header'",
      "finding": "The height and narrow-width rules have no thresholds. 'At every terminal height' is unachievable: the frame (2 rows) plus the wordmark (6) plus the tab strip, column header and hints already need about 12 rows. The spec does not say what yields in a shorter terminal, or what stays pinned while the table scrolls (the column header? the wordmark? the tab strip?). 'Too narrow for all four columns' has no width rule, and neither has a terminal too narrow for `Variable`, `Shows` and `Number`.",
      "rationale": "'The overlay is never told its height' (research §1); it budgets from `tui.terminal.rows`, so the budget formula is a public design decision with one home. Without it, the coder chooses what is dropped and the tests assert whatever was chosen.",
      "concrete_case": "A 10-row tmux pane: 10 rows minus 2 frame and 6 art leaves 2 rows for tab strip, column header, hints and table, so 'hints visible and highlight in view' cannot hold unless the header is dropped. At 80 columns, with `$turnCacheReadTokens` at 20 columns plus Shows plus Number, the Meaning column's start threshold decides whether Meaning shows at all.",
      "recommendation": "Design must state: the pinned regions, the row budget formula and where `tui.terminal.rows` is read once, the rule for a terminal too short for the header (for example the wordmark collapses first, hints are the last to go), and the numeric rule for Meaning's drop (for example a minimum Meaning width). Add scenarios at the boundary: rows exactly at the minimum, one below it, `terminal.rows` undefined or 0, width at the minimum for three columns. Give column truncation a stated rule (`truncateToWidth` by columns, a reset before every pad, a wide-character case, a combining-character case)."
    },
    {
      "id": "RDY-06",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md; extensions/jefferson/registration-listener.ts:145-165 (`variableMemberFault`) and :258-270",
      "finding": "The `group` and `meaning` values are provider-supplied strings drawn into the terminal, and the spec requires only 'a string'. The vet that will accept them only tests `typeof`. Empty, whitespace-only, multi-line, over-long and escape-bearing strings are not addressed. Orientation §5 lists 'empty or whitespace group or meaning' as open, with a recommendation that is not in the spec. The same holds for a partly grouped extension (some variables with a `group`, some without).",
      "rationale": "The names a provider supplies (extension, variable and form names) are runtime-vetted spellable. Shows text is collapsed (`collapse`). The two new strings would be the one provider text reaching the terminal unfiltered. A newline in `meaning` adds lines to a table that the height budget counts as one line per variable. An ESC byte injects styling or an OSC sequence into the overlay's lines. An empty `group: \"\"` is a string, so it vets, and a heading row with no text is drawn.",
      "concrete_case": "taiknr declares `meaning: \"saved\\n$99 left\"`. The table renders 2 lines for one variable and the scroll maths is off by one. Another declares `group: \"\\u001b]52;c;…\"`. A third declares `group: \"\"` on one variable and `group: \"Savings\"` on the next, and the spec does not say whether the first has a heading or sits under none.",
      "recommendation": "State one rule in the spec: collapse control characters to spaces and trim as Shows does (reuse `collapse`), treat an empty or whitespace-only result as absent, and order a partly grouped set as 'ungrouped first with no heading, then each group in order of first appearance' (the orientation's recommendation). Add scenarios for each and a boundary case for a very long `meaning` (truncate by columns) and one containing a wide character."
    },
    {
      "id": "RDY-07",
      "severity": "major",
      "location": "proposal.md 'Impact — Changed'; extensions/jefferson/components/instruments/instrument-binding.ts:238-300 (`adaptProvidedVariables`)",
      "finding": "The Impact list names `instrument-contract.ts` and `registration-listener.ts` for the two keys but omits `components/instruments/instrument-binding.ts`. `adaptProvidedVariables` builds each provider's `InternalVariable` by hand, in both the composed and text branches, and carries only `text`, `forms`, `foreground`, `isBoolean`, `booleanValue` and `number`. A `group` or `meaning` that passes the vet is silently dropped there. The orientation says the `satisfies Record<keyof VariableDeclaration, …>` check 'forces' the copy, but that guards only `VARIABLE_COPY`. It does not guard the adapter or the hand-listed members in `variableMemberFault`.",
      "rationale": "Standard §2 requires every touched file by exact path. Three places must change for one feature: the copy table (type-forced), the vet's member list (a hand list), and the adapter (nothing forces it). Two of the three can be forgotten with a green typecheck.",
      "concrete_case": "The scenario 'A declared group and meaning' passes through `VARIABLE_COPY` and the vet, then `adaptProvidedVariables` produces a variable with no `group`, and taiknr's tab shows no `Savings` heading. Only a behavioural test catches it.",
      "recommendation": "Add `components/instruments/instrument-binding.ts` to the Modify list, and list the three touch points explicitly. Require a test for both the text branch and the composed branch that starts at `jefferson:registration` and ends at the builder's output, so a dropped key fails it."
    },
    {
      "id": "RDY-08",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md ('A section is chosen by a letter key', 'Each tab is one table…'); specs/extension-source-layout/spec.md (MODIFIED 'The source tree has the ruled homes'); owner-rulings.md R17",
      "finding": "Parts 2 and 3 are stacked changes that will MODIFY requirements this change only ADDs. Until part 1 is archived into `openspec/specs/`, those requirements do not exist in the living specs, so a MODIFIED delta in part 2 or 3 has no target and fails validation. All three changes would also replace the full text of 'The source tree has the ruled homes' (each adds files under `components/reference/`), so merges 3→2→1 conflict. Two requirement texts are time-bound and become false when part 2 lands on the same branch: 'A section this change does not implement MUST have no key' and the Variables-only wording of 'Each tab is one table…'.",
      "rationale": "R17 requires three branches and one release. The mechanism by which each change's deltas survive that merge order is not stated anywhere in the proposal.",
      "concrete_case": "Part 2 (`reference-instruments-and-rows`) writes `## MODIFIED Requirements: A section is chosen by a letter key` to add `i` and `r`. On branch 2 the living spec lacks that requirement, because part 1 has not archived, so `openspec validate` rejects it. Alternatively part 1 is archived first and part 2's MODIFIED then conflicts with part 3's on merge.",
      "recommendation": "Settle in `design.md`, before tasks: parts 2 and 3 use ADDED requirements (or MODIFY only requirements already in the living specs), and a single change owns the 'ruled homes' edit (add `components/reference/` plus the files all three parts need once). Reword the 'section this change does not implement' requirement so it is not false after part 2 (for example 'a letter with no section does nothing'). State the archive order for the three changes."
    },
    {
      "id": "RDY-09",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md ('The header shows the approved wordmark', 'The middle stop', 'The frame's edges') and specs/extension-source-layout/spec.md ('The approved wordmark ships as a source module'); handoff/",
      "finding": "The wordmark proofs have no stated oracle. 'Every cell matching the approved grid in character and colour' needs expected data in the test tree. The only copy is `openspec/changes/reference-overlay/handoff/wordmark-half.json`, which moves on archive, and the spec does not say a fixture is committed under `tests/`. 'Its colour is the one the stops give it' is a tautology if the test computes the expected colour from the same exported stops and stop positions the module uses. The module's export names are not decided yet, yet the pin test asserts them.",
      "rationale": "Standard §3 says to show how a check will be shown catching a mistake. A test comparing the module with itself, or reading a path that no longer exists, catches nothing. Orientation measured 0 mismatches across 222 coloured cells, so an independent fixture is cheap.",
      "concrete_case": "The `STOP_AT` position 0.41 is changed to 0.5 in the module. A test that computes expected colours from the module's own constants still passes. A test comparing column 29 to a literal from the approved JSON fails, as it should.",
      "recommendation": "Require a committed fixture (the approved JSON's characters and literal hex per column, or a golden render) under `tests/`. State that the test compares to literals, not to the module's constants, and show the mutation it must catch (shift the middle stop, change one glyph, drop a row). Name the module's exports and its path in `design.md`. Keep the art cells padded to 72 (the JSON rows are trimmed to 28, 70, 72, 72, 72 and 5, so the renderer pads; add a boundary case for that)."
    },
    {
      "id": "RDY-10",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md ('The frame and the art follow the running theme', 'A terminal in 256 colours'); tests/fake-theme.ts:6-30",
      "finding": "The existing `fakeTheme` cannot prove the theme scenarios. Its `style` hard-codes `\"truecolor\"` for every `Color`. Its `getFgAnsi` throws for any token outside a short list (no `muted`, `dim`, `borderMuted`, `selectedBg` beyond one background, and so on). It has no `colors` and no `getColorMode`. The 256-colour scenario needs pi's real `Theme` constructed with mode `256color`, and a hint or highlight style drawn with `theme.fg('muted'…)` will throw under the fake.",
      "rationale": "The spec requires colours 'through the running theme's style'. Tests must use something whose output changes with the mode, or the scenario proves nothing. Standard §3 forbids a test-only branch in production code.",
      "concrete_case": "Rendering the overlay with `fakeTheme()` throws 'Unknown theme color: muted' the first time the hint line is drawn. Rendering with a fake whose `style` ignores the mode makes the 256-colour test pass while the frame emits `38;2;…`.",
      "recommendation": "Add a task-level fixture decision: tests build a real `Theme` (exported from the package root) in both truecolor and 256color modes, with all 49 foreground and 7 background tokens. State the helper's path. Add an assertion that a 256-colour render contains no `38;2;` bytes and that a truecolor one contains the three stops' exact SGR."
    },
    {
      "id": "RDY-11",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'Enter or c copies the highlighted line's name' and 'Escape closes the overlay'",
      "finding": "The copy is awaited, so its confirmation or failure arrives after the keypress's own render. The overlay must therefore call `tui.requestRender()` itself afterwards. 'After closing, the overlay MUST request no further frames of its own' has no scenario for a copy still in flight when escape is pressed, and 'no timer, no subscription' does not mention this request. A second `enter` while a copy is pending, and a clipboard that throws a non-`Error` (a string or `undefined`), are also unaddressed.",
      "rationale": "A late `requestRender` after `done()` on a closed overlay re-renders pi for nothing, or paints a stale confirmation. Standard §3 asks for boundary cases (empty, malformed).",
      "concrete_case": "`enter`, then escape before the clipboard promise settles, then the rejection arrives and the handler calls `tui.requestRender()` for a closed overlay.",
      "recommendation": "Add scenarios: copy resolved after close (no frame requested, nothing thrown), copy rejected with a non-Error (a generic message shown), a second copy while one is pending. State that the only `requestRender` call is the one after an awaited copy, guarded by a closed flag, and that `dispose()` is idempotent (1.7.0 disposes on `/reload` and session switch)."
    },
    {
      "id": "RDY-12",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'Tab and shift-tab cycle…' and 'The values update while the overlay is open'",
      "finding": "The spec does not say whether the tab list is read at open or on every frame. Values are live, but `registry.variableSets()` is a separate read. A provider registering while the overlay is open, or `clearProvided()` at `session_shutdown` while a 1.4.0 overlay stays open, leaves the selected-tab index pointing at a removed tab. The old report picked Jefferson by position (`index === 1` logic), not by name.",
      "rationale": "Live values and a live tab list must agree, or the table and its tab strip disagree for a frame. Without a rule the coder decides.",
      "concrete_case": "A provider's `jefferson:registration` arrives mid-overlay. If tabs are fixed at open, its variables are invisible until reopening. If tabs are live and the selected extension's set is cleared, the index overruns.",
      "recommendation": "State: the tab list is rebuilt from the registry every frame, the selection is held by source name (not index) and falls back to Jefferson if that name has gone. Pick Jefferson by `OWN_EXTENSION`, not by array position. Add a scenario for a registration arriving while open and one for the selected extension disappearing."
    },
    {
      "id": "RDY-13",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md ('The overlay leaves the store's readings alone', 'The reference shows no figure…'); extensions/jefferson/data/session-data-store.ts:281-375",
      "finding": "Several scenarios are proved only by absence, and the spec does not state the seam each test uses. 'No line of it appears in the transcript' needs a fake `ctx` with `notify`, `custom` and send spies. 'Leaves the store's readings alone' needs the overlay handed only `sample`, never the store, so `expireAt` and `rendered` are unreachable. 'No timer or subscription' needs injectable timers or spies. 'No cost per model anywhere' is a negative. `sample()` is also stateful (it stamps `instants` and compares against `pulled`), and the overlay becomes a second sampler per frame beside the footer.",
      "rationale": "Standard §3 says never to add test-only hooks to production code and to say how a check is shown catching a mistake. The existing command tests pass `ctx = { ui: { notify } }` with no `custom` and no `mode`, so they must be rewritten.",
      "concrete_case": "A change makes the overlay call `store.rendered()`. A test only checking the footer text still passes, but a test whose fake store spies on `expireAt` and `rendered` fails.",
      "recommendation": "State in the design that the overlay factory receives `sample: () => Readings` and the injected `copy`, and nothing else. Name the fake `ctx` shape for the command tests. For 'no cost per model', assert that the rendered text of every variable name containing `cost` is only `$cost`, `$rebilledCost` and their forms, not a general absence. Add a scenario that the footer's next render after an overlay sample shows the same value and timing as it would without the overlay."
    },
    {
      "id": "RDY-14",
      "severity": "minor",
      "location": "proposal.md 'Impact'; specs/extension-source-layout/spec.md (MODIFIED 'The source tree has the ruled homes' and ADDED 'The reference's content builder')",
      "finding": "Wording drift in the MODIFIED requirement, and exact paths are left open. The delta changes 'the published contract' to 'the contract', 'one file per instrument' to 'one each', and 'one file per datum group' to 'one datum group', which edits the living requirement's meaning beyond the one directory being added. The content builder's file name, the view's file names, the art module's path, and the home of the view's plain-data row type are not named. The type must live in `components/reference/` (own directory), since the view may import nothing else. The proposal says the report's file and pin entry retirement 'follows', but neither delta has a scenario for it.",
      "rationale": "Standard §2 requires exact repository-relative paths marked Create, Modify or Delete. A MODIFIED requirement replaces the living text whole, so any unintended rewording is a silent spec change. The pin test is a full-coverage check (`tests/jefferson.test.ts:310-392`), so each new `.ts` file needs a pin line.",
      "concrete_case": "The living requirement's three scenarios are kept verbatim, but the sentence 'MUST sit directly under `extensions/jefferson/`' now says 'the contract' where the living spec says 'the published contract'. A reviewer diffing the archived spec cannot tell whether that was meant.",
      "recommendation": "Copy the living requirement text verbatim and add only the fourth directory and the new scenario. List each created file by path in `design.md` (builder, view, art module, row type) with its pin entry. Add a scenario or a note that `variables-report.ts` and `tests/variables-report.test.ts` are deleted and the pin has no entry for them. State the imports for each file."
    },
    {
      "id": "RDY-15",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md ('Jefferson's variables are gathered under eight headings') and owner-rulings.md R6",
      "finding": "The heading list is written as a comma-separated prose list ('Cost, Workspace, Status', 'Tokens, this session, Tokens, last turn'), so 'Tokens, this session' and 'Tokens, last turn' read as four items or two. The scenario 'headings appear in that order, each once' also depends on the first-appearance order of the shipped registration, which I verified: Model, Context, Messages, Tokens (session first), Cost, Workspace, Status. The 'one-line meaning' has no mechanical check (no newline, non-empty, length).",
      "rationale": "A pin test needs the exact eight strings, and one wrong comma gives 9 or 10 headings. The meanings are drafted 'from what exists', so tests should catch an empty or multi-line one.",
      "concrete_case": "A coder reads the list as 'Tokens', 'this session', 'Tokens', 'last turn' and writes four headings, or splits a heading in the pin test.",
      "recommendation": "Write the eight headings as quoted strings (for example \"Tokens, this session\"). Add a scenario that each of the 33 variables has a non-empty, single-line `meaning` and exactly one of the eight headings, and that the member counts are 3, 3, 5, 8, 5, 4, 3 and 2 (total 33). Keep each heading string defined in one place."
    }
  ],
  "assumptions": [
    {
      "assumption": "The shipped registration order gives the eight headings in the spec's order by first appearance (`shipped.ts` spread order plus `tokens.ts`'s session-then-turn order) and the member counts total 33.",
      "status": "verified"
    },
    {
      "assumption": "`/jefferson` already separates TUI from other modes through the store's existence (`startup.ts:143`, `if (ctx.mode !== \"tui\") return;`), so RPC, JSON and print reach the no-footer `notify` branch without a mode check.",
      "status": "verified"
    },
    {
      "assumption": "`VARIABLE_COPY` is type-forced against `keyof VariableDeclaration`, but `variableMemberFault`'s member list and `adaptProvidedVariables`'s hand-built `InternalVariable` are not forced.",
      "status": "verified"
    },
    {
      "assumption": "The fault ledger dedupes by scope and kind, so calling provider `text`, `forms` and `number` every frame cannot flood warnings, though an overlay-only call can surface a new fault once.",
      "status": "verified"
    },
    {
      "assumption": "`parseColor`, `foregroundAnsi`, `matchesKey`, `truncateToWidth`, `visibleWidth` are exported from pi-tui and `Theme` and `copyToClipboard` from the pi-coding-agent root in the pinned 1.4.0.",
      "status": "verified"
    },
    {
      "assumption": "`tests/fake-theme.ts` cannot stand in for the theme scenarios (hard-coded truecolor, throws on unlisted tokens, no `colors`).",
      "status": "verified"
    },
    {
      "assumption": "The approved wordmark's colours are reproducible with Math.round at STOP_AT 0, 0.41, 1 and x/71 (orientation reports 0 mismatches in 222 cells).",
      "status": "unverified"
    },
    {
      "assumption": "A Theme can be constructed in 256color mode in tests with all 56 tokens without reaching into private pi files.",
      "status": "unverified"
    },
    {
      "assumption": "pi 1.4.0 does not dispose an overlay on `/reload`, so a stale overlay may outlive its store and registry state.",
      "status": "unverified"
    },
    {
      "assumption": "Overlay rendering does not throw out of `render()` when a provider function misbehaves, because the adapter guards provider calls and Jefferson's own variables are pure.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "How does the Number column write a number: the raw number as the modifier receives it, or capped to a fixed precision?",
      "options": [
        "Raw `String(number)` with a stated precision cap (for example 6 significant digits), no `Intl`",
        "Raw `String(number)` with no cap, and the column clips",
        "Format through the default of `formatNumber` with the configured locale"
      ],
      "recommended_option": "Raw `String(number)` with a stated precision cap (for example 6 significant digits), no `Intl`",
      "why": "Orientation leaves this open and recommends raw with no `Intl`. Uncapped floats such as 93.17073170731707 make the column and the pinned strings noisy. A cap keeps pins identical on Node 22 and 26 and still shows what modifiers receive. This is a design-level call for Janet, not Joel, unless he wants a say in how the table looks."
    },
    {
      "question": "What is the overlay's width: the lab's `80%` with `minWidth: 70` (art clips below 76), or a minimum width that guarantees the 72-column wordmark plus the frame (76)?",
      "options": [
        "`width: \"80%\"`, `minWidth: 76`, art clips inside the frame below that",
        "`width: \"80%\"`, `minWidth: 70` as in the lab, art clips inside the frame",
        "Fixed width 80, clamped to the terminal"
      ],
      "recommended_option": "`width: \"80%\"`, `minWidth: 76`, art clips inside the frame below that",
      "why": "Joel approved the lab's overlay look but the lab's `minWidth: 70` clips the approved art. A 76-column minimum keeps it whole on laptop and monitor widths (R4) and the clip rule below it stays as the spec says."
    }
  ],
  "not_checked": [
    "The full text of the 23 archived `owner-rulings.md` files; I relied on the orientation's summary of them.",
    "The design's own decisions (there is no `design.md` or `tasks.md` yet), so no task-level readiness (test names, task order, Markdown-doc exclusion from `tasks.md`) could be checked.",
    "Whether this repository has any logging convention that the standard's entry, decision and outcome fields apply to (`grep` shows none in the paths I read).",
    "`docs/instruments.md`, `docs/extension-authors.md`, `README.md` and `ARCHITECTURE.md` line numbers cited in the orientation.",
    "`.github/workflows/ci.yml` pin lines 91-108 and the full export-pin test body.",
    "`openspec validate` behaviour for a MODIFIED requirement whose target exists only in an unarchived sibling change (RDY-08 states it from the OpenSpec convention, not from running it).",
    "Pi 1.7.0's minified bundle, and any live behaviour of an overlay across `/reload`.",
    "`Theme`'s constructor token requirements (RDY-10 assumes a real `Theme` can be built in tests).",
    "The reading of the 33 existing variables' `number` members beyond `tokens.ts`; the cost, context and rebilling files were not read in full."
  ]
}