{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The change is a pure presentation change, so migration and rollback risk is low: nothing is persisted, the overlay holds only in-memory view state, and the four parts ship as one PR. Nothing in the specs rules out a clean build. The risks are in readiness, not data. (1) The specs commit to the footer-layout reuse that Prototype P1 was meant to prove, and no P1 result is on file. (2) Eight scenarios defer their numbers to a design that does not exist yet. (3) Several decisions are still open and a coder would have to invent them: the light-theme classification, Rows' behaviour at the body floor, the wrapped-text height cap, the extension group colour rule, and the pointer target for undrawn or empty placements. (4) The footer's byte-identity and the new store-reading guarantee have no scenario that proves them. (5) One unmodified part-2 scenario is made false by this change. Fix these before design.md and tasks.md are drafted. Every scenario that names a design-chosen width or height needs an integer, a one-column-either-side test and a task that proves it. Order the tasks so the Rows work waits on P1, and have the last task group re-run every scenario's proof.",
  "findings": [
    {
      "id": "RDY-1",
      "severity": "blocking",
      "location": "reference-look/specs/reference-overlay/spec.md, `Rows draws each placed instrument live in the footer picture`; proposal.md §Impact 'subject to Prototype P1'; michael-orientation.md §6 Prototype P1",
      "finding": "The spec states the outcome of Prototype P1 as fact (\"MUST draw each row with the footer's own row layout\"), but the proposal calls it 'subject to P1' and no P1 result is in the change directory. The orientation said P1 must be built before the council meets.",
      "rationale": "If P1 answers no, this requirement and its scenarios (a bar laid out within the row, clipping inside the picture, `drawn` with zero `expireAt`) are wrong. The Rows seam, the pointer and underline precision (whole row versus per-placement span) and the Rows tasks all depend on the answer. The coder would have to choose between a second layout path and whole-row precision, and Michael has said he will block the second without a stated reason.",
      "concrete_case": "Today `components/row/row-renderer.ts` cells call `cell.holder.current.render(current, width, theme)` (line 49), and the binding forwards expiries to `expireAt` (`instrument-binding.ts:620`). `drawn(readings, width, theme)` (`instrument-binding.ts:47`) returns `{text, format}` but there is no per-cell span, no `align` on `Placement` (`configuration.ts:127-133`), and no cell-text parameter on `createFooter`. A task that writes 'render the picture through createFooter' cannot be written until P1 says how.",
      "recommendation": "Record P1's five outputs in the change (zero `expireAt` calls on the picture path, `sliceByColumn(line, start, width)` equals each cell's draw at renders of 76, 100 and 140, the plum band over a `bg` instrument, per-frame cost, existing suite green). Write the Rows requirements after that, with both outcomes noted in design. Mark every Rows task as depending on P1."
    },
    {
      "id": "RDY-2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, `Rows draws each placed instrument live`, `A Rows placement carries the format`; proposal.md 'Not this change'",
      "finding": "Nothing in the spec proves the footer's own output is unchanged. 'The footer's rendered output stays byte-identical' is a not-this-change line and a P1 criterion, but no scenario states it. Nothing proves that the picture's row equals the real footer's row at the same width, yet the caption says 'just as it sits under the editor'.",
      "rationale": "The implementation will add a cell-text parameter and a span record to the footer's tree (`row-renderer.ts`), so a regression there would show up in the footer, not the overlay. Without a scenario the plan cannot name the failing test. Any automated check also has to be shown catching a mistake: a mutation that changes the footer path must turn it red.",
      "concrete_case": "A coder adds a `read` parameter to `cellView` and forgets to default it. The footer then calls `drawn` and stops arming the store, so a timed piece never expires, and no scenario in this delta turns red. Or a picture drawn at inner width 98 lays out differently from the footer at terminal width 140, so 'just as it sits' is false, and the spec does not say which width governs.",
      "recommendation": "Add scenarios under the Rows picture requirement: (a) the footer's rendered lines at widths 76, 100 and 140 are identical before and after Rows draws; (b) a captured `expireAt` is called zero times while Rows draws and still called by the footer's own path; (c) a picture row equals the footer's row at the width the design names. Decide in design whether the picture lays out at the overlay's inner width, or at the terminal width and is then clipped. T7 measured picture lines running 3 columns past the inner width until it reaches 117."
    },
    {
      "id": "RDY-3",
      "severity": "major",
      "location": "reference-instruments-and-rows/specs/reference-overlay/spec.md `The overlay leaves the store's readings alone` (not modified by reference-look)",
      "finding": "Part 2's requirement 'The overlay leaves the store's readings alone' is unmodified by this change. Its scenario 'A timed piece Rows shows' still says 'because Rows never asks an instrument to render'. That clause is false once the picture runs the footer's layout tree through each holder.",
      "rationale": "This change modifies the unarchived requirement elsewhere, so archiving 1→4 leaves a living spec that contradicts the Rows picture requirement. The picture needs a scenario that proves a showing `$timed` piece costs the store nothing.",
      "concrete_case": "A row places an instrument with a showing `$timed(notice, 8)` and the user opens Rows. The picture draws the piece in colour, but the unmodified scenario's reason says nothing renders. A test asserting 'hands the store no instant to expire' passes only if the picture path is built with a zero-expiry reader.",
      "recommendation": "Add this requirement to the MODIFIED set with its full newest text (part 2's), reword the reason ('because the picture reads each instrument through `drawn`, which drops expiries'), and add a scenario with a showing timed piece and a spy on `expireAt`. This is the same proof as RDY-2(b), so give it one task and one test."
    },
    {
      "id": "RDY-4",
      "severity": "major",
      "location": "spec.md `Light themes adapt row text while keeping the painting's furniture`, `The overlay's colours follow the running theme`; owner-rulings R4 Q1 B",
      "finding": "The light-theme rule leaves open which signal chooses light, and which elements are 'row text' (theme colours) and which are 'furniture' (painting colours). Only the frame, wordmark, pills, group headings and stars are named as furniture. Unclassified: column headers, tab labels, tagline, tab underline and rule, caption, card text and border, the `read from` statement, badges, the toast, the heading fade tail, and the selection band.",
      "rationale": "Each unclassified element is a choice the coder would make. The wrong choice is silent in tests and only visible to Joel on a light terminal, and R4 Q1 B was ruled on for readability. T11 puts faint `#3a3450` and ink `#16121f` at near-zero contrast against white, and the toast star `#fff6d0` is near-white.",
      "concrete_case": "On a light theme the toast text `#fff6d0` is drawn on white and cannot be read. The mock's heading rule ends in `C.ink` (#16121f), which draws a dark smear on a light background instead of fading out. Neither is in 'row text' or the 'furniture' list.",
      "recommendation": "The design must give a table of every drawn element with its role (painting or theme-text) for dark and light. Name the signal: `Theme.appearance` exists in the installed pi 1.4.0 (`theme.d.ts:61`), but the test helper `fakeTheme` in `tests/fake-theme.ts` has no `appearance` or `getColorMode`, and `themeFor` never passes an appearance option. Say which helper is extended so no test-only branch enters production. Mark 'readable on a light terminal' as Joel's to observe. Automated tests can prove the role mapping, not legibility."
    },
    {
      "id": "RDY-5",
      "severity": "major",
      "location": "spec.md scenarios naming 'the width/height this change's design names' (Variables meaning-drop, Modifiers meaning and example drops, written-column clip, minimum whole-art width, header-band threshold, smallest framed height, no-height fallback)",
      "finding": "About eight scenarios defer their constants to design.md, which does not exist yet, so none can be tested as written. The proposal's open questions also leave art indent versus minimum width (76 vs 78), the Rows-page row counts, and reserved blank rows undecided.",
      "rationale": "The standard requires every boundary to be named and tested with one column or row either side. The numbers cascade: the art indent (T7) decides the minimum whole-art render width, which decides the hints-width scenario, the 'sentence at the narrowest render' scenario and the `overlay minWidth`. The header band's blank, wordmark, blank, tagline, blank rows (`ART_FROM = 21` today) interact with every new breathing row.",
      "concrete_case": "Today `FURNITURE=7`, `BODY_FLOOR=8`, `ART_FROM=21`. With a 2-row tab strip, three blank rows, a 5-row header band and a statement, a coder cannot choose the new `ART_FROM` or the Rows floor without inventing it. T6 estimates about 30 rows, which is an estimate.",
      "recommendation": "Require design.md to give one table of integer constants, each derived from a stated formula (rows counted from `layoutOf`, widths from the fixed facts). Each constant needs a ±1 boundary test, and every changed expectation must be listed (T15: `→ ` 21 pins, `esc close` 7, `v variables` 5, `copied ` 10, `Write them as` 5 in `tests/reference-view.test.ts`). Decide the indent-versus-minimum-width question before the whole-art scenarios are written."
    },
    {
      "id": "RDY-6",
      "severity": "major",
      "location": "spec.md `Rows points to the picked instrument with a detail card`, `The keys and the highlighted line stay in view`; michael-orientation.md §6 'Scrolling inside Rows'",
      "finding": "The requirement 'the body scrolls so the picked row and detail card stay in view' cannot hold at the body floor of 8 rows. From the picked row to the card's bottom is at least 1 (picked row) + 1 (picture bottom edge) + 2 (pointer ✦ and │) + 5 (card top, from, where, format, bottom) = 9 rows. That is before the rows below it in the picture, the `read from` statement and the caption.",
      "rationale": "The user's picked row, pointer and card are one visual unit in the mock (`rows()`, lines 346-386). A short terminal that holds the floor but not the unit forces the coder to pick what drops: the pointer, the card's rows, or the picked row.",
      "concrete_case": "Picking `row 1` of a 6-row footer needs 1 + 5 rows below it + 1 + 2 + 5 = 14 body rows. A terminal that gives the body 8 rows cannot show the picked placement and its card bottom together, and the spec requires both.",
      "recommendation": "Give Rows its own floor and an explicit drop order in design (for example the card's `format` row first, then the pointer). Add a scenario at that floor. Say whether the pointer stem lengthens or shortens when the picture scrolls away from the card. Scrolling and highlight-in-view must be counted in physical rows (T8)."
    },
    {
      "id": "RDY-7",
      "severity": "major",
      "location": "spec.md `A group and a meaning are drawn as plain text`, `Arrows or j and k move the highlight`, `The keys and the highlighted line stay in view`",
      "finding": "Wrapping has no height cap and no overlong-word rule. A provider-declared meaning of thousands of characters, or one word wider than the column, wraps onto an unbounded number of physical rows, and the spec still requires every physical line of the highlighted item to be shown.",
      "rationale": "A provider owns the meaning text. If one item is taller than the body, the scroll scenario cannot be met, and the overlay can fill the screen with one variable. The mock's `wrap()` (line 36 of the handoff file) does not break a long word, so it overflows the column and clips the frame. The behaviour must be chosen explicitly, not inherited.",
      "concrete_case": "taiknr declares a 4,000-character meaning with no spaces, or one 40-column word in a 20-column meaning column. The highlighted item then exceeds every body height, and 'shows every physical line' is impossible.",
      "recommendation": "State in design: a maximum number of wrapped rows per item and how it is marked (e.g. `…` on the last line), and whether `wrapTextWithAnsi` hard-breaks overlong words. `wrapTextWithAnsi` is exported by pi-tui in 1.4.0. Add boundary tests for an empty meaning, a single overlong word, a wide character at the break, and an item taller than the body."
    },
    {
      "id": "RDY-8",
      "severity": "major",
      "location": "spec.md `Group headings stand apart with a star and fading rule` (second scenario) and `Jefferson and Modifiers groups take their painting colours`; michael-orientation.md §6 'Group colours'",
      "finding": "The rule for an extension's group colour is unnamed ('a palette colour'). The home for Jefferson's eight colours is also open, and Modifiers' five are assigned by position ('in order') rather than by kind.",
      "rationale": "A coder would have to invent the rule, and a rule that depends on frame order flickers. `components/reference/` cannot import `components/variables/headings.ts` (ADR 0009), so the colour has to travel on the heading line, which changes the `ReferenceLine` heading type, a public seam inside the overlay. Part 3 already requires a kind-keyed heading record that typechecking rejects when a kind is unmapped.",
      "concrete_case": "An extension declares groups `Savings` and `Cost`. `Cost` collides with Jefferson's pink `Cost`, so the same title has two colours across tabs. `Savings` is coloured by first-appearance index, so adding an earlier group in a later frame recolours it.",
      "recommendation": "Decide in design: one deterministic, order-independent rule for extension groups (e.g. a stable hash of the trimmed title over the palette), and one home for each colour (Jefferson's on the heading definition, Modifiers' in the kind-keyed record so an unmapped kind still fails `pnpm typecheck`). Name the new heading field in the seam. Add a test that the same title gets the same colour in two frames and two tabs."
    },
    {
      "id": "RDY-9",
      "severity": "major",
      "location": "spec.md `Each Instruments tab is one table per source`; michael-orientation.md §2 row 7, T13; proposal.md 'in your footer' question",
      "finding": "The Instruments page's footer column is described three ways: 'whether and where it sits in the footer', the literal `in your footer`, and the mock's `● row 4` / `○ not placed`. The column's header words, the unplaced text, the multiple-placement case and the past-the-tenth case are all unspecified. The label column's header word is not given either.",
      "rationale": "The tests assert exact strings and roles (placed mark teal, unplaced faint). The spec's scenario text says only that the placement is `in your footer`, which cannot distinguish a placed from an unplaced instrument.",
      "concrete_case": "`model` is placed in rows 1 and 3 and `context` is placed 11th in a row. The coder must choose between `● row 1`, `● row 1, row 3`, `● in your footer` and `○ not placed`, and which a past-the-tenth instrument shows. Matching must use full identity (`placement.full` against `declaration.name`), not the spelling the row wrote.",
      "recommendation": "Specify the literal for each state (placed once, several times, only past the tenth, not placed, refused), the mark glyphs and their roles, and the lowercase header word of every Instruments column including the label. Cover each state with a test. Add the full-identity scenario for a differently spelled placement, which already exists in the spec, to the same task."
    },
    {
      "id": "RDY-10",
      "severity": "major",
      "location": "spec.md `Rows points to the picked instrument with a detail card`, `An instrument that draws nothing`, `An instrument past the tenth is listed...`; michael-orientation.md §6 'zero-width presentation'; configuration.ts:127-133",
      "finding": "The pointer, underline and card are defined only for a drawn placement with visible text. No scenario covers a highlighted placement that has no slot in the picture: past the tenth, drawn with `blank`'s placeholder, a spacer or empty draw (zero-width), or one clipped away by a narrow picture. The card's `where` wording is given only for left and right.",
      "rationale": "The highlight walk includes every placement, so `j` can land on one of these and the `✦` pointer needs a column. `Placement` has no `align` (T12), and the footer's cells support `left`, `center` and `right` plus `equal` and `content` row distribution (`row-renderer.ts`, `Cell.align`).",
      "concrete_case": "A row writes eleven instruments, and the user presses `j` to the eleventh. Rows has nothing to underline, so the pointer's column is undefined. Or a centre-aligned placement shows `where` as what? The mock has only `on the left` and `on the right`.",
      "recommendation": "Decide in design: the pointer target for each case (the row's label, the caption, or no pointer with a 'not drawn' card), the `where` phrase for left, centre and right and for both distributions, and what the highlight does when the picked slot is clipped by the picture's width. Add one scenario each. Also decide whether the highlight order is the row's written order or left-to-right (spec says 'row and position order'). Copy text follows the written spelling, so they can disagree."
    },
    {
      "id": "RDY-11",
      "severity": "minor",
      "location": "package.json peerDependencies `\"*\"` for `@earendil-works/pi-coding-agent` and `@earendil-works/pi-tui`; devDependencies `^1.4.0`",
      "finding": "The change newly depends on `Theme.appearance`, `Theme.getColorMode`, `ThemeStyle.bg` taking a `Color`, and pi-tui's `backgroundAnsi`, `wrapTextWithAnsi` and `sliceByColumn`. I confirmed all of them in the installed pi 1.4.0 (`theme.d.ts` lines 53, 61, 68, 80; `colors.d.ts` 60-66; `utils.d.ts` 54, 89). The peer range of `\"*\"` still lets a host older than 1.4.0 load the extension.",
      "rationale": "On an older host these would be `undefined` or `TypeError` at the first overlay frame, so the failure arrives when the user runs `/jefferson`, not at install. This is the only version-skew exposure in the change.",
      "concrete_case": "A user on a pi that lacks `Theme.appearance` runs `/jefferson`. The light-theme check reads `undefined`, which is falsy, so the overlay draws as dark on a light terminal without an error.",
      "recommendation": "Either keep `\"*\"` and state in design that 1.4.0 is the tested floor, or narrow the peer range (a release-policy call for Joel, see owner question). Do not add feature detection in production code. Add a scripted check in the final task group that every new host symbol the code imports exists in the pinned devDependency version."
    },
    {
      "id": "RDY-12",
      "severity": "minor",
      "location": "openspec/changes/reference-look/specs/reference-overlay/spec.md RENAMED/MODIFIED/REMOVED blocks; michael-orientation.md T14",
      "finding": "The stacking proof is only partly measured. T14 measured that a REMOVED block validates before parts 1–3 archive and archives in order 1, 2, 3, 4. Nothing in the files shows the four RENAMED blocks (FROM names that exist only in unarchived deltas) and the full-text MODIFIED blocks were dry-run in order. The conductor's dry run 'grows to cover' this change.",
      "rationale": "Archiving this change before parts 1–3, or after a rename mismatch, fails apply or silently leaves the old requirement living next to its renamed copy. A MODIFIED block must also carry every scenario of the newest delta, or the dropped scenarios disappear.",
      "concrete_case": "A MODIFIED block for 'The highlighted item carries the star cursor' follows a RENAMED whose FROM is part 1's 'The highlighted line is marked as pi's select list marks its own', which part 2 had already MODIFIED. A stale FROM string fails to apply, or the old requirement stays living beside the new one.",
      "recommendation": "The last task group (or the conductor) runs in a temporary clone: archive 1→2→3→4, then `openspec validate --specs --strict`, and confirms the living spec has no leftover old names. Show the check failing on a deliberately wrong FROM first. I diffed scenario lists for the requirements this delta modifies and found none dropped, but did not run the archive."
    },
    {
      "id": "RDY-13",
      "severity": "minor",
      "location": "spec.md `Enter or c copies the highlighted line's name`, `Key hints appear as key badges`; part 1 `A copy the clipboard refuses shows a message and changes nothing else`",
      "finding": "The toast is restyled (`✦ copied <name>`, teal star and star-coloured text) but the part-1 refusal message is not. The badge requirement says hints draw 'when no copy toast is showing' and says nothing about where a refusal's text draws or in what colour. The current view draws it in `error`.",
      "rationale": "A refused copy is still a toast case. Without a scenario the coder decides the colour, and on a light theme (RDY-4) the choice matters.",
      "concrete_case": "The clipboard throws `clipboard unavailable`. The old hints row showed it in `error`. After this change the badge row is gone, the toast style belongs to the success case, and nothing says how the refusal looks.",
      "recommendation": "Add a scenario: a refusal draws its message in the row the toast uses, in the theme's error style, until the next key. Keep the part-1 no-timer rule for both."
    },
    {
      "id": "RDY-14",
      "severity": "minor",
      "location": "spec.md `The header shows the sections with their letters`, `Source tabs show markers over an underline`, `Group headings...`; handoff/jefferson-mock.ts.txt lines 242-264, 270-274",
      "finding": "Several pinned look details are only in the mock and not in the spec. Pill text is ` v ` + `variables ` with two spaces between pills and no cap glyphs (the cap strings at lines 243-244 are empty). The heading fade is colour for the first 35%, faint to 70%, then `ink`. The tab underline is `━` under the open label and `─` elsewhere.",
      "rationale": "These are exact strings a test must assert, and 'fading' is the only specification the coder gets. The `ink` tail is a fixed dark colour (see RDY-4) and not a fade-to-background.",
      "concrete_case": "A test strips colour and expects ` v variables ` for the open pill. The coder implements ` v variables` with no trailing pad, or adds cap glyphs. Both pass the spec's 'appear as pills'.",
      "recommendation": "Pin in design: the pill's exact text, padding and separator, the fade's stops and proportions with its rounding and its minimum width, and the underline glyphs and lengths. Use stripped text plus an exact truecolor SGR assertion for each, so a deleted behaviour turns the test red. Add one 256-colour assertion that the palette roles stay distinct. T1 measured `#2b1f42` landing on index 17, and nearby dark roles (`pillBg`, `faint`, `ink`) may collapse onto one index."
    },
    {
      "id": "RDY-15",
      "severity": "minor",
      "location": "tasks.md (not yet written); proposal.md Impact; spec scenarios provable only by Joel",
      "finding": "The tasks do not exist yet, but the proposal already implies several items that must not become tasks or must be Joel's: removing the installed mock (T17, a post-release hand-off), the ADR and README/ARCHITECTURE/AGENTS/docs updates (Bambadjan's pass), and the visual checks (laptop width, a short terminal, 256-colour, light terminal, bright Colours names, lowercase headers, toast until the next key).",
      "rationale": "Markdown docs tasks and post-merge actions are barred from `tasks.md`. Owner-observed checks need an explicit Joel marker so the coder cannot tick them.",
      "concrete_case": "A task 'write the ADR revising 0036' or 'remove ~/.pi/agent/extensions/jefferson-mock.ts' appears in the task list. The first breaks the docs-pass boundary and the second touches Joel's home directory after the release.",
      "recommendation": "Put the mock removal in design.md's Migration Plan. Keep docs out of `tasks.md`. Mark the six visual checks, and legibility on a light terminal, as Joel's. Order the task groups: the test helper and palette home first, then the line/height model (physical rows), then the sections, then the P1-dependent Rows work, then a final group that re-runs every scenario's proof against the finished code (including the formatting pass, `pnpm typecheck` and the quoted-modifier-name pin, T2)."
    }
  ],
  "assumptions": [
    {
      "assumption": "The overlay persists nothing across sessions; its remembered tab and highlight are in-memory view state, so rollback is a plain revert of PR #33 and there is no data or schema migration.",
      "status": "verified"
    },
    {
      "assumption": "The installed pi (1.4.0) exports `Theme.appearance`, `Theme.getColorMode`, `Theme.style` with `Color` for fg and bg, and pi-tui `parseColor`, `mixColors`, `foregroundAnsi`, `backgroundAnsi`, `wrapTextWithAnsi` and `sliceByColumn`. TerminalColorMode has only `256color` and `truecolor`.",
      "status": "verified"
    },
    {
      "assumption": "The proposal's file lists exist: the four files in components/reference/, the five reference-*.ts builders in extensions/jefferson/, tests/reference-view.test.ts, reference-content.test.ts, jefferson.test.ts, wordmark.test.ts and configuration.test.ts. tests/reference-sections.test.ts does not exist, and the proposal marks it 'if present'.",
      "status": "verified"
    },
    {
      "assumption": "The mock's pill caps (lines 243-244) are genuinely empty strings, so approved pills are flat, space-padded and need no Nerd Font glyph.",
      "status": "verified"
    },
    {
      "assumption": "Prototype P1 answers yes (the footer's layout tree can render through `drawn` at an overlay width with zero `expireAt` and per-cell spans, leaving the footer byte-identical).",
      "status": "unverified"
    },
    {
      "assumption": "Archiving 1→2→3→4 with this change's RENAMED, MODIFIED and REMOVED blocks validates under `openspec validate --specs --strict`. T14 covers only the REMOVED block.",
      "status": "unverified"
    },
    {
      "assumption": "The MODIFIED blocks carry every scenario of the newest earlier delta. I compared part 1, 2 and 3 scenario lists by reading and found none dropped.",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "Should the package's peer range for `@earendil-works/pi-coding-agent` and `@earendil-works/pi-tui` move from `\"*\"` to the tested floor (`>=1.4.0`) now that the overlay depends on `Theme.appearance`, `backgroundAnsi` and `wrapTextWithAnsi`?",
      "options": [
        "Narrow the peer range to >=1.4.0 in this release",
        "Keep \"*\" and record 1.4.0 as the tested floor in design only"
      ],
      "recommended_option": "Narrow the peer range to >=1.4.0 in this release",
      "why": "With `\"*\"` an older pi installs cleanly, then misdraws or throws on the first `/jefferson` frame. The cost of narrowing is a one-line package.json change in a release that is not yet published, and the call is Joel's because it alters what he ships."
    }
  ],
  "not_checked": [
    "No design.md or tasks.md exists for reference-look, so I did not evaluate task order, per-task failing tests, the file boundary table, or the changed-expectation list (T15); the findings are what the design must settle.",
    "Did not run `openspec validate`, the archive dry run, `pnpm test` or `pnpm typecheck`, and did not run a prototype.",
    "Did not read the earlier parts' design.md files in full (only their delta specs, owner rulings via the orientation, and the part 1 spec); design-level pins such as part 1 D3/D10/D11 are taken from the orientation's summary.",
    "Did not read reference-overlay/research-chidi.md in full; the colour-mode claims (T1) were checked against the installed pi 1.4.0 type declarations, not by rendering.",
    "Did not inspect `reference-sections.ts`, `reference-lines.ts`, `reference-rows.ts` or `instrument-binding.ts` beyond targeted symbol greps and the two files I read in full (reference-view.ts, row-renderer.ts).",
    "Did not verify the installed `~/.pi/agent/extensions/jefferson-mock.ts` against the handoff copy (the orientation claims they are identical).",
    "Did not re-measure the orientation's width and contrast numbers (T6, T7, T11)."
  ]
}