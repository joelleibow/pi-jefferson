{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The approach holds up and should go ahead to design. Nothing here blocks it, but the design has to close six gaps:\n\n1. **Short terminals.** Below about 12 rows the frame, the 6-row wordmark and the key hints use every row, so \"hints and highlight visible at every height\" cannot be met. Set which part gives way first.\n2. **Column widths and the overlay's own width.** Base column widths on fixed facts, not live values, so Meaning does not drop and return as values change. Fix the overlay's own width too: pi's default of 80 columns would hide Meaning on every screen.\n3. **The Number column.** Choose a rounding rule that does not use `Intl`. Raw values print floating-point noise such as `0.30000000000000004`.\n4. **Provider text.** Collapse the control characters in a provider's `group` and `meaning` before drawing, as `Shows` already does.\n5. **The command's lifetime.** Do not tie the `/jefferson` command to the overlay's promise; in pi 1.7.0 that promise never settles after `/reload` or a session switch. Guard copies still in flight after close.\n6. **Changes while open.** Say what happens when the list of sources changes while the overlay is open, and which tab and highlight each section remembers. Parts 2 and 3 build on this.\n\nThe smaller findings are wording drift between the specs and are cheap to fix now.",
  "findings": [
    {
      "id": "CR-1",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'The keys and the highlighted line stay in view' vs 'The header shows the approved wordmark'",
      "finding": "At short terminal heights the spec asks for more than it can deliver. The fixed rows (2 for the frame, 6 for the wordmark, 1 for the column header, 1 for the hints, plus the extension sentence and a tab label) leave no row for the highlight. The spec still requires the hints and the highlighted line to be visible 'at every terminal height' while the 6-row wordmark always shows.",
      "rationale": "Chidi §1: an overlay is told only its width, and anything past `maxHeight` or the bottom of the screen is cut off. Michael's trap 11 makes the overlay plan its own rows. R4 sets only the target widths (laptop and monitor) and says nothing about height. With no rule for which part gives way, the implementer must guess, and the scenario 'A short terminal' cannot pass.",
      "concrete_case": "A horizontal tmux split leaves 11 rows (12 with an extension's sentence). Frame, wordmark, column header, hints and sentence fill all 11. The highlight has nowhere to go, so either the hints are cut off (pi's slice drops the bottom lines) or the highlighted row is never drawn.",
      "recommendation": "Set a priority order for when height runs short, for example: hints, then the highlighted row, then the column header, then the wordmark, which gives way first, all of it or from the top. Alternatively, make 'every height' apply only above a stated minimum and say what is drawn below it. Then add a scenario at a height below the art's six rows."
    },
    {
      "id": "CR-2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Each tab is one table with one column header' (narrow-screen scenario); proposal 'What Changes'",
      "finding": "The spec never states the overlay's own width or a terminal width at which all four columns must show. pi's default overlay width is `min(80, availWidth)`. Inside 80 columns, after the frame and padding (the lab uses an inner width of width − 4), Variable, Shows and Number already fill the space whenever Shows holds a path. So 'Meaning drops first on a narrow screen' turns into 'Meaning never shows', even on a monitor.",
      "rationale": "Chidi §1, resolveOverlayLayout: the width defaults to min(80, avail). The lab used width '80%' with minWidth 70 (handoff/dragon-lab.ts.txt:148). R6 shows Meaning as a real column on laptop and monitor screens. No scenario pins a width at which Meaning appears, so a design that leaves the default width passes every scenario and still hides Meaning.",
      "concrete_case": "A monitor terminal is 200 columns wide and the overlay is left at its default 80. On Jefferson's tab, `$path|absolute` shows `/Users/joelleibow/Projects/pi-jefferson` (39 columns). Variable (16) + Shows (39) + Number (~10) + gaps already exceed the 76-column interior, so Meaning is dropped on every frame.",
      "recommendation": "State the overlay's width in the design, as a share of the terminal with a minimum that fits the 72-column art plus the frame. Add a scenario: at a stated laptop width (for example 120 columns) all four columns show. Also state what gives way after Meaning, for example Shows truncates with `…` while Variable never truncates, because a copied name must be readable."
    },
    {
      "id": "CR-3",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Each tab is one table…' and 'The values update while the overlay is open'",
      "finding": "Values update every frame, so column widths measured from the values move with them. A one-character change in a live value can shift every column, or push Meaning across the drop threshold so it disappears and reappears while the user reads.",
      "rationale": "The spec requires one sample per frame (R13) and that Meaning drops when the width is short. variables-report.ts today sizes columns from its content (`Math.max(...name.length)`), and a builder that copies that pattern into a live table gets this behaviour. Nothing in the spec ties column widths to fixed facts.",
      "concrete_case": "The overlay is open at a width where the four columns fit exactly. `$totalTokens` goes from 99999 to 100000 mid-stream, so Number grows by one column. Meaning drops on that frame and returns when another value shrinks, and the highlighted row's Meaning flickers.",
      "recommendation": "Size Variable and Meaning from fixed facts (names, forms, meanings) and give Shows and Number fixed widths or caps. Base the drop decision on the terminal's width and those fixed facts, never on live values. Add a scenario: a value changing length does not change which columns show."
    },
    {
      "id": "CR-4",
      "severity": "major",
      "location": "proposal.md open questions ('how the Number column writes a number'); michael-orientation.md §5 Open; specs/reference-overlay/spec.md 'The Number column shows the number a modifier reads'",
      "finding": "The recommended 'raw number, no Intl' shows floating-point noise for Jefferson's dollar and percent variables, and the noise also widens the column (see CR-3).",
      "rationale": "Live code: `cost` reads `totals?.cost` (components/variables/cost.ts:10) and `rebilledCost` reads `rebilling?.cost` (rebilling.ts:13). Both are sums of floats. `contextPercent` (context.ts:23) and `cachedPercent` (tokens.ts:110) are fractions. Writing the raw number prints the full double. The requirement to avoid `Intl`, so pinned strings match on Node 22 and Node 26 (AGENTS.md), is valid, but rounding needs no `Intl`.",
      "concrete_case": "Two messages cost $0.1 and $0.2. `$cost`'s Number column shows `0.30000000000000004`: 19 columns for a value whose Shows text is `$0.30`. A contextPercent of 45.678912345 takes 12 columns.",
      "recommendation": "Settle the open question with a rule that does not use `Intl`: integers as they are; other values rounded to a fixed number of significant digits, with trailing zeros removed. Pin it with a test that includes a 0.1 + 0.2 case. State in the spec that the column shows what a modifier receives, rounded for display only."
    },
    {
      "id": "CR-5",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md — 'A variable declaration may carry a group and a meaning'; proposal open questions",
      "finding": "The spec checks only that `group` and `meaning` are strings. It says nothing about how a provider's string containing newlines, ESC or OSC sequences is shown. The proposal's open questions cover only an *empty* group or meaning; control characters appear only in Michael's recommendation. This is text from another extension crossing a trust boundary and going straight to the terminal.",
      "rationale": "variables-report.ts collapses a provider's Shows text (`collapse(text).trim()`) because provider text 'arrives as it posted it'. The new keys are drawn as heading rows and Meaning cells. pi's compositor slices by visible width but does not strip OSC sequences (Chidi §7), so an embedded OSC 52 or a cursor-moving CSI reaches the terminal. A `\\n` inside a meaning breaks the one-row-per-variable layout and the highlight's row count.",
      "concrete_case": "A provider declares `meaning: \"saved\\x1b]52;c;ZXZpbA==\\x07\"` or `group: \"Savings\\nMore\"`. The first writes the provider's text to the user's clipboard each frame the cell draws. The second splits a heading over two lines, so the scroll and highlight row counts no longer match what is on screen.",
      "recommendation": "Add one observable requirement: a group or meaning shows on one line, with control characters (ESC, newlines and the rest) collapsed as Shows does today, and no escape sequence from a provider reaches the terminal. In the same rule, treat an empty or whitespace-only value as absent. Do the collapse in the content builder, at the trust edge, so the view only ever receives plain text."
    },
    {
      "id": "CR-6",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Escape closes the overlay' (After closing); 'Enter or c copies…'",
      "finding": "Two parts of the overlay's lifetime are unspecified, and both have a concrete failure.\n- **The promise.** pi 1.7.0 removes an extension's overlays on `/reload` and on a session switch, but deliberately leaves `custom()`'s promise pending. If the `/jefferson` handler awaits that promise, the handler and everything it holds (registry, `liveSample` slot, view state) never settle, and one is left behind each time.\n- **Copies in flight.** A copy still running at close resolves afterwards and can request a frame or set a confirmation on a component that has been disposed, which breaks 'requests no further frames of its own'.",
      "rationale": "pi 1.7.0 interactive-mode.js:2075-2078: 'Reload and session switches replace every extension without calling done(): remove their overlays … but leave the promises pending'. agent-session.js:1802 awaits `command.handler`, and `prompt()` awaits that. Chidi §4: `copyToClipboard` is async (native helper, then `pbcopy`), so it completes after the key press.",
      "concrete_case": "(a) The user opens `/jefferson` and the overlay is removed by `/reload` (1.7.0). The handler's `await ctx.ui.custom(...)` never resolves, and the old session's `prompt()` call stays pending for good. (b) The user presses `c` then escape within the `pbcopy` delay. The copy's `.then` sets the confirmation and calls `tui.requestRender()` after `dispose()`. (c) The user presses `c` on `$model`, `j`, then `c` on `$provider`. The two `pbcopy` processes can finish in either order, so the clipboard may hold `$model` while the confirmation says the copy succeeded.",
      "recommendation": "In the design: open the overlay without awaiting its promise, or show that an await cannot hold anything past a reload. Make `dispose()` idempotent, and have it set a closed flag that every async continuation checks. Run copies one after another, and confirm by naming the text copied. Add a scenario: a copy resolving after close changes nothing."
    },
    {
      "id": "CR-7",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'Tab and shift-tab cycle a section's sources'; 'A section is chosen by a letter key'",
      "finding": "The spec does not say:\n- whether the list of sources is read once at open or on every frame;\n- what happens to the current tab when that list changes;\n- where the highlight starts, and whether it wraps at either end;\n- whether a section remembers its tab and highlight when you leave it and come back.\n\nParts 2 and 3 add sections and tabs on top of this shell, so these gaps become their contract.",
      "rationale": "`registry.variableSets()` changes during a session: a provider can register after the overlay opens, and `registry.clearProvided()` runs on `session_shutdown` (startup.ts:101-107). R17 stacks two more changes on this one. If those choices are left to the part 1 implementer, parts 2 and 3 either inherit them silently or contradict them.",
      "concrete_case": "The user is on taiknr's tab (index 1) when the providers are cleared, through a 1.4.0 session switch that leaves the overlay up or through a footer release. If the list is read each frame, index 1 no longer exists, and the view either throws or shows an empty tab. If the list was read at open, a provider that registers after the overlay opens never gets a tab.",
      "recommendation": "Choose and state the following:\n- The list of sources is read on every frame.\n- The current tab follows its source by name; if that source disappears, the view falls back to Jefferson's tab.\n- The highlight starts on the first variable and stops at both ends instead of wrapping.\n- Each section keeps its tab and highlight while the overlay stays open.\n\nAdd a scenario in which an extension registers while the overlay is open."
    },
    {
      "id": "CR-8",
      "severity": "minor",
      "location": "specs/statusline/spec.md 'An extension's table' vs specs/reference-overlay/spec.md 'An extension's tab lists only what it published'",
      "finding": "The two specs disagree on the extension tab's label: statusline says the tab is 'headed `$taiknr`', reference-overlay says it is 'under the extension's registered name' (`taiknr`, as R7 has it). Several scenarios also appear in both capabilities: Jefferson's table on its own, and an extension's `contextTokens` row.",
      "rationale": "Feature-spec-standard §1 says to state each rule once and point to it from elsewhere. R7 rules that the tab carries 'the name the provider used'. Two specs that differ on the label give the implementer two strings to choose from.",
      "concrete_case": "An implementer follows statusline and labels the tab `$taiknr`. The reference-overlay scenario, read literally as R7's 'taiknr', then fails, or the label drifts between parts 1 and 2.",
      "recommendation": "Keep the tab's content and label only in reference-overlay, and settle on `taiknr`, which is the registered name in R7. Change statusline's scenarios to point there and to assert only the mode split, the no-footer message and that arguments change nothing."
    },
    {
      "id": "CR-9",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'The header shows the approved wordmark' (The header's art) vs 'The frame and the art follow the running theme'",
      "finding": "Two scenarios contradict each other. 'The header's art' asks that every cell match the approved grid 'in character and colour'. 'A terminal in 256 colours' asks that the art render in the 256-colour codes. A 256-colour cell cannot carry the approved 24-bit colour.",
      "rationale": "Michael's trap 8: `foregroundAnsi(parseColor('#fd3064'), '256color')` gives `38;5;203`, not `38;2;253;48;100`. The first scenario does not name a colour mode.",
      "concrete_case": "A test of 'The header's art' runs with pi's Theme in 256-colour mode and compares each cell's SGR with the JSON's hex values. It fails, although the overlay does exactly what the second requirement asks.",
      "recommendation": "Make the art scenario apply in truecolour mode, or say each cell's colour is 'the approved colour as the theme's colour mode renders it'."
    },
    {
      "id": "CR-10",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'The overlay is drawn for laptop and monitor widths' (A terminal narrower than the wordmark)",
      "finding": "The spec says the art's lines 'clip at the terminal's width'. If the clipping is left to pi's compositor, the right frame edge is cut off on the six art rows but drawn on every other row, so the frame comes out ragged.",
      "rationale": "Chidi §7: `compositeOverlays` and `compositeTuiLine` slice any line wider than the overlay with `sliceByColumn`. The lab clipped its content inside the frame with `fit()`/`truncateToWidth` (dragon-lab.ts.txt:48-50) and kept both edges.",
      "concrete_case": "On a 70-column terminal each art row is 1 + 72 + 1 = 74 columns and is sliced to 70, so it loses its right `│`. The table rows, sized by the view, keep theirs, and the right edge has a 6-row gap.",
      "recommendation": "Specify that the art clips *inside* the frame, so both edges stay on every row at every width."
    },
    {
      "id": "CR-11",
      "severity": "minor",
      "location": "specs/extension-source-layout/spec.md — MODIFIED 'The source tree has the ruled homes'",
      "finding": "The modified requirement rewrites wording it was not asked to change. Two of those rewrites change meaning, and one is a small wording drift:\n- `components/instruments/` goes from 'one file per instrument' to 'one each'.\n- `components/variables/` goes from 'one file per datum group' to 'one datum group'.\n- 'the published contract' becomes 'the contract'.",
      "rationale": "A MODIFIED delta replaces the requirement in the living spec when the change is archived (openspec/specs/extension-source-layout/spec.md:330-337). Wording drift of this kind silently loosens a ruled layout rule ('council.md') that this change does not mean to alter.",
      "concrete_case": "After the change is archived, 'components/variables/ (variable.ts, one datum group, shared formatters)' reads as one datum group in total. A later reviewer applying it literally would flag the 12 existing datum-group files.",
      "recommendation": "Copy the living requirement word for word and add only `components/reference/` and what it holds."
    },
    {
      "id": "CR-12",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'The overlay leaves the store's readings alone' ('MUST keep no line cache')",
      "finding": "Read literally, 'no line cache' also forbids precomputing the art and frame lines, which never change with the values. An implementer would then rebuild about 430 art cells and 2×W frame cells through `parseColor` + `theme.style` on every frame. During streaming that is up to 60 frames a second.",
      "rationale": "R13's concern is stale *values*. The OpenRouter overlay cached all its lines by width (plan-context.md). The art's styled cells depend only on the theme's colour mode, and the frame only on the width and the theme.",
      "concrete_case": "With the overlay open on a 150-column terminal mid-stream, every frame (16 ms throttle, Chidi §1) restyles 432 art cells and 300 frame cells. That is CPU work which changes nothing on screen and competes with the transcript's own rendering.",
      "recommendation": "Narrow the rule to: no cache of any line that shows a value. Allow the art and frame to be precomputed, keyed on the width and the theme (including its colour mode)."
    },
    {
      "id": "CR-13",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'The frame is drawn in the wordmark's gradient'",
      "finding": "The spec defines the corners only as 'the ones the approved lab drew'. The lab is a file in `handoff/`, outside the living specs, which the proposal itself says may move after archive.",
      "rationale": "Feature-spec-standard §1: behaviour a user can observe belongs in the spec. The lab draws `╭ ╮ ╰ ╯` coloured by their position along the edge gradient (dragon-lab.ts.txt:127-131).",
      "concrete_case": "After archive, a maintainer changes the frame. The living spec names no corner characters and no corner colours, so a switch to `┌┐└┘`, or to corners in a single stop, breaks no requirement.",
      "recommendation": "State the corners in the spec: rounded `╭╮╰╯`. The top-left and bottom-left corners take the first stop; the top-right and bottom-right take the last, which is what the positional gradient gives at each end."
    },
    {
      "id": "CR-14",
      "severity": "minor",
      "location": "specs/instrument-registration/spec.md — 'A group or meaning of the wrong type refuses the registration'",
      "finding": "There are two problems:\n- **Compatibility.** A provider that today sends its own non-string `group` key is accepted, because `copyThrough` ignores keys the contract does not name. Under this change its whole registration is refused, and every instrument it provides goes blank, over a display-only key.\n- **Wording.** The spec says 'no row MUST render that instrument', but the refusal covers every instrument in the registration.",
      "rationale": "registration-listener.ts:104-110 states that a member the contract does not name is not read, and line 209 says 'the first fault refuses the whole registration'. Treating the new keys the same way follows the existing rule, but no alternative was weighed. A tolerant option, dropping the bad key with one warning, also exists.",
      "concrete_case": "A provider posts `variables: { saved: { text, group: 3 } }` to group its own rows. Before this change it registers and its instruments render. After it, the registration is refused and its footer instruments go blank.",
      "recommendation": "Keep refusal if consistency is the deciding argument (R8: 'vetted like every other member'), but have the design weigh the alternative of dropping the key with a warning, and state why it lost. Reword the spec to 'none of that registration's instruments renders'."
    }
  ],
  "assumptions": [
    {
      "assumption": "The `/jefferson` text report is reachable only in TUI mode: outside it no store is installed and the command sends the no-footer line.",
      "status": "verified"
    },
    {
      "assumption": "`store.sample()` has side effects: it stamps change instants for pulled readings. An overlay that samples within the same frame, after the footer's sample, does not disturb those instants or the expiry commit, because `expireAt` and `rendered()` are not called.",
      "status": "verified"
    },
    {
      "assumption": "In each frame pi renders the footer, in the base layer, before it composites the overlay, so the footer's `sample()` and `rendered()` run first.",
      "status": "unverified"
    },
    {
      "assumption": "pi 1.7.0 leaves `custom()`'s promise pending when `/reload` or a session switch removes an extension overlay.",
      "status": "verified"
    },
    {
      "assumption": "With the overlay focused, escape and shift+tab do not reach pi's editor handlers, such as interrupt and thinking-level cycling, because the editor is not focused.",
      "status": "unverified"
    },
    {
      "assumption": "Number modifiers already treat a Boolean, null and a non-finite value as no number, so 'blank Number' matches what a modifier receives.",
      "status": "verified"
    },
    {
      "assumption": "`parseColor` and the `theme.style` overload that takes a Color are public in pi 1.4.0. `@earendil-works/pi-tui` is already a peer dependency that runtime code imports.",
      "status": "verified"
    },
    {
      "assumption": "Jefferson's registration order (shipped.ts:38-49) matches the order of the eight headings, so 'each heading appears at its first member' and the fixed heading order agree.",
      "status": "verified"
    },
    {
      "assumption": "Calling `ctx.getContextUsage()` a second time per frame, once for the overlay's sample, costs little.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "When the terminal is too short for the frame, the 6-row wordmark, the column header, the hints and at least one table row, what gives way?",
      "options": [
        "The wordmark gives way first (all six rows go or clip from the top); hints and the highlighted row always stay",
        "The wordmark always shows; below a stated minimum height the overlay drops the table and shows only hints",
        "'Every height' is limited to a minimum (for example 16 rows) and nothing smaller is designed for, in line with R4"
      ],
      "recommended_option": "The wordmark gives way first (all six rows go or clip from the top); hints and the highlighted row always stay",
      "why": "R4 targets laptop and monitor screens but a laptop with a split pane is common, and R9's keyboard use needs the hints and the highlight. The conductor can settle this under R4 ('Phone isn't essential') without stopping for Joel. Joel's live check would show the result."
    }
  ],
  "not_checked": [
    "pi's app-level keybinding path in interactive-mode.js beyond the editor's `onEscape`: whether any global handler sees shift+tab, escape or ctrl+c while an extension overlay is focused",
    "How expensive `ctx.getContextUsage()` is, and so the real cost of a second sample per frame",
    "pi 1.4.0's own behaviour on `/reload` with an extension overlay open (Chidi did not test it)",
    "taiknr's and the OpenRouter console's real registration payloads for existing keys named `group` or `meaning`",
    "The full test pin in tests/jefferson.test.ts:310-392 and the CI tarball pin in .github/workflows/ci.yml",
    "Whether `docs/instruments.md`'s table can be generated from the code's meanings instead of copied by hand"
  ]
}