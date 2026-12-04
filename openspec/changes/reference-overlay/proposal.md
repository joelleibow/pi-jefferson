# Proposal

## Why

`/jefferson` prints the reference into the transcript, where the reader most needs it mid-turn and
loses it to the next message. Joel asked for an overlay instead, like `/subagents-fleet`
(`owner-rulings.md` R1), and then approved the shell itself: the gradient frame (R2), the
hand-drawn "jefferson" wordmark (R3), sections on letter keys with source tabs (R5), and a table
of every variable whose values are live (R6, R13). This is part 1 of three stacked changes (R17):
the overlay and its Variables section.

## What Changes

Each bullet names the requirement that states it, in `specs/`.

- `/jefferson` opens the reference overlay in pi's terminal mode and writes nothing into the
  transcript; outside that mode it answers as it does today (R1, R16). "The reference is one overlay
  over the transcript", and `statusline`'s "A command lists every variable and what it shows".
- The overlay draws its frame and its header as Joel approved them, and follows the running theme's
  colour mode (R2, R3, R4). "The frame is drawn in the wordmark's gradient", "The header shows the
  approved wordmark", "The frame and the art follow the running theme", "The overlay is drawn for
  laptop and monitor widths".
- One section ships, Variables on `v` (R5, R17). "A section is chosen by a letter key".
- Variables is one table per source, with source tabs, its four columns, its heading rows, and the
  values read from one sample on every frame (R5, R6, R13). "Each tab is one table with one column
  header", "The columns and their widths come from fixed facts", "Tab and shift-tab cycle a
  section's sources", "The tab strip is read every frame, and the tab follows its source's name",
  "The values update while the overlay is open", "The overlay leaves the store's readings alone".
- Jefferson's own variables carry the eight headings and a one-line meaning each (R6, R14).
  "Jefferson's variables are gathered under eight headings".
- An extension's tab lists only what its registration published, under its registered name (R7, R8).
  "An extension's tab lists only what it published", "A group and a meaning are drawn as plain,
  single-line text", "A partly grouped registration lists its ungrouped variables first".
- Each form is an indented, copyable line under its variable, and the `Number` column shows the
  number a modifier receives (R11, R6). "A form is an indented line under its variable", "The Number
  column shows the number a number modifier receives", "The Number column writes an integer as it is
  and rounds any other number".
- A highlight moves, copies and closes as Joel asked, and the overlay's lifetime is bounded (R9).
  "Arrows or j and k move the highlight", "The highlighted line is marked as pi's select list marks
  its own", "Enter or c copies the highlighted line's name", "Escape closes the overlay", "The
  command opens the overlay without awaiting its promise".
- The provider variable declaration gains two optional keys, `group` and `meaning`, vetted like
  every other member and documented for authors (R8). `instrument-registration`'s "A variable
  declaration may carry a group and a meaning".
- Docs: `README.md` and `docs/extension-authors.md` gain the overlay and the two keys;
  `docs/instruments.md`'s table is reconciled with the meanings in code, as the design's D15
  decides; `ARCHITECTURE.md` gains the reference's parts; an ADR records the text report's
  retirement.

### Not this change

- The `i`, `r` and `m` sections, their key hints and the Rows and Modifiers content: parts 2 and 3
  (R10, R12, R17).
- Any cost per model, which Jefferson does not have (R15).
- Any new configuration key, any change to warnings, and any change to the footer, the store or the
  registered names (R16; §2 of `michael-orientation.md`).
- A phone layout, a version in the header, and the sextant art (R3, R4, R15).
- The taiknr repository and its own report (R1).

## Capabilities

### New Capabilities

- `reference-overlay`: the reference as an overlay — the frame, the wordmark header, the section
  keys, the source tabs, the tables and their four columns, live values, the highlight, copy and the
  keystroke that closes it.

### Modified Capabilities

- `statusline`: "A command lists every variable and what it shows" becomes the mode split — the
  overlay in the terminal mode, today's answer outside it — and the rule that the `Shows` column is
  the variable's own text is restated for the overlay's four columns, with `Number` added and the
  two-states column still absent.
- `instrument-registration`: the variable declaration gains the optional `group` and `meaning`,
  vetted and copied like every other member.
- `extension-source-layout`: `components/reference/` joins the ruled grouping directories, the
  headings join `components/variables/`, `components/visuals/` joins the list, and the reference's
  content builder takes its slot directly under `extensions/jefferson/`.

## Impact

- **Deleted:** `extensions/jefferson/variables-report.ts` and `tests/variables-report.test.ts`; the
  report's export-pin entry.
- **Changed:** `extensions/jefferson/startup.ts` (the command and the one seam),
  `instrument-contract.ts`, `registration-listener.ts` and
  `components/instruments/instrument-binding.ts` (the two keys, and the variable boundary the
  reference reads inside), `format.ts` (the rule for the number a modifier reads, extracted into
  one exported function), `components/variables/` (Jefferson's groups, meanings and the headings
  file), `tests/jefferson.test.ts` (the command's tests and the export pin),
  `tests/session-harness.ts` (a fake `ui.custom`, and a fake TUI carrying `terminal`) and
  `tests/fake-theme.ts` (a theme that renders in either colour mode).
- **Added:** a content builder for the tables, an overlay view, the wordmark art as a source file —
  a source file because `tsconfig.json` sets no `resolveJsonModule`, and one that joins the export
  pin — and the approved grid as a fixture under `tests/fixtures/`, which the art's test compares
  against its literals.
- **The one seam:** `startup.ts`, the composition root, imports `copyToClipboard` from the host
  package and hands it to the view, as it already hands the data feed the clock and the scheduler.
  That is the file that names process APIs, so the seam belongs there, and the tests only benefit
  from it.
- **Docs and records:** `README.md`, `docs/extension-authors.md`, `docs/instruments.md`,
  `ARCHITECTURE.md`, and one ADR for the text report's retirement.
- **Dependencies:** none added. pi's `custom()` overlay options, `copyToClipboard` and `matchesKey`
  are used as the pinned 1.4.0 publishes them; 1.7.0's `readonly string[]` render type is not relied
  on.
- **Untouched:** `package.json` `files` and `pi.extensions`, the `jefferson:registration` and
  `jefferson:update` channels, the footer, the store's invariants and every configuration warning.

## Questions the design settled

Both are documentation-only and minor, and the design's D15 decides both.

- `docs/instruments.md`'s table against the meanings in code, which must not become a second copy of
  them (D15).
- Where `wordmark.py` lives once this change archives (D15).

Two things are settled rather than open: the copy confirmation lasts until the next key, as
`reference-overlay`'s "Enter or c copies the highlighted line's name" states, and the file placement
is the one `extension-source-layout`'s "The grouping directories are the ruled ones" and "The
reference's content builder sits directly under extensions/jefferson/" state.
