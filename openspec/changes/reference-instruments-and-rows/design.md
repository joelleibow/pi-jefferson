# Design

## Context

Part 1 of three stacked changes built the reference: one overlay over the transcript, the frame in the
wordmark's gradient, the approved art, and one section, Variables under `v`, drawn as one table per
source with four columns and live values. `proposal.md` says why the other two views are asked for now
(`owner-rulings.md` R1, R2, R6); this design says how they are built on part 1, and `specs/` states
what a user observes. Part 1's `design.md` and its four deltas bind wherever this change does not
modify them, and every citation of the form "part 1's D3" is to that design.

**What already exists, and is reused rather than rebuilt.**

- The overlay's seam. A content function built in `startup.ts`'s overlay factory returns one frame's
  data from one sample and the registry, and the view under `components/reference/` draws it and holds
  the highlight, the tab, the offset and the copy confirmation (part 1's D8, D10). The view is handed
  the theme and the usable rows, and reads no terminal.
- The height budget, which removes rows by priority from the usable rows (part 1's D3), and the column
  plan, whose widths come from a tab's fixed facts and never from a sampled value (part 1's D2).
- `configuration.ts`'s read: it selects exactly one file, parses and normalizes it, binds each placement
  to a holder, and returns `rows`, `rowGap`, `namesNotice`, `path`, `unknownNames`,
  `pendingNamespaces` and `warning` (`research-eleanor.md`).
- `registration.ts`'s registry: each accepted extension's variable set and instrument declarations,
  Jefferson's first, in registration order (`research-eleanor.md`).
- `components/instruments/instrument-binding.ts`: the bound instrument's `fills` and `render`, and
  `containProvided`, the outer boundary that keeps a provider's throw from leaving an instrument's
  render (`instrument-binding.ts:380-397`; `michael-council-rulings.md`, ruling 1).
- `format.ts`'s `collapse`, the repository's own rule for control characters (`format.ts:181-183`), and
  the timed piece's rule, applied from the render's `sampledAt`.
- pi-tui's `stripTerminalSequences(str: string): string`, exported by name from
  `@earendil-works/pi-tui`'s package root: 1.4.0 at
  `node_modules/@earendil-works/pi-tui/dist/index.d.ts:35`, and 1.7.0 and 1.8.0 at
  `~/.pi/agent/install/releases/<v>/node_modules/@earendil-works/pi-tui/dist/index.d.ts:36`, with the
  same body in `dist/utils.js` in all three. Measured once, on Node 26.13.1, in each of the three:
  `\x1b[34m41%\x1b[39m` becomes `41%`; an OSC 8 sequence ended by BEL or by ST becomes `alinkb`; a raw
  C1 CSI keeps U+009B; BEL survives. It strips ESC-introduced sequences only, so a C0 byte and a raw C1
  CSI (U+009B) survive it. The repository already imports it at runtime, at
  `components/variables/status.ts:2`.

**Constraints that shape the approach.**

- The overlay only reads. It calls neither `store.expireAt` nor `store.rendered`, starts no timer and no
  subscription, and Rows' live value MUST reach neither (part 1's "The overlay leaves the store's
  readings alone"; `michael-council-rulings.md`, rulings 1 and 9). Nothing here changes what causes a
  frame: every push already requests one and pi composites every visible overlay on every frame
  (`michael-council-rulings.md`, ruling 17).
- No new configuration key, and no change to a warning's text, to the footer, to the store, to the
  published contract or to a registered name (`michael-orientation.md` §2). The startup warning's
  sentences stay exactly as they are and a test pins them.
- ADR 0026: a file's definitions live in the read and never enter the registry.
- Users and extension authors read "row", "instrument" and "configuration file" (ADR 0015;
  `AGENTS.md`, Words). "Cell" and "entry" are code vocabulary only.
- `AGENTS.md`: erasable TypeScript only, `.ts` on every relative import, CI on Node 22 and Node 26, a
  pad needs a reset, measure columns rather than characters.
- ADR 0009: a file directly under `extensions/jefferson/` is shared logic or process flow, a file inside
  a `components/` directory is one part's own logic, and a grouping directory imports only its own
  directory, the types of `data/`, the contract's types and host packages. Part 1's
  extension-source-layout requirement bars `components/reference/` from importing `format.ts`, the
  registry and the configuration.
- The council settled the read model, the containment and the outcome rule
  (`michael-council-rulings.md`, rulings 1–4), and left this design the numbers, the literals and the
  mechanism (`council.md`, "Synthesis & Recommendation").

## Goals / Non-Goals

**Goals:**

- Instruments on `i` and Rows on `r`, with the header's menu bar carrying all three sections and their
  letters, and the overlay still opening on Variables (R3).
- Instruments: one table per source, Jefferson's first, then the file's own definitions, then each
  extension that registered an instrument this session, under the name it copies.
- Rows: one page answering "why you see that there and where it's coming from" — a heading line per
  footer row, a line per instrument that row writes, whose instrument it is, what it draws now, and the
  format in force (`owner-rulings.md` R1, R13).
- Rows' value read from the same binding the footer draws with, with no expiry handed to the store and
  no second binding, and contained as the footer's render is (`michael-council-rulings.md`, rulings 1,
  9 and 10).
- One rule deciding what a placement says, read by the startup warning and by Rows, so the two never
  disagree (`michael-council-rulings.md`, ruling 4).
- One place that lists the sections, so part 3 adds `m` by adding an entry and a builder.
- Every new number and string in one home: each column's width in the section record, the value's width
  in one constant, the height budget in one table, each hint literal once, each statement's words once.

**Non-Goals:**

- The `m` section, Modifiers, and any placeholder for it (`owner-rulings.md` R6).
- A live preview of an instrument in the Instruments section, a one-line meaning per instrument, and any
  statement about a project file skipped because the project is not trusted (`michael-orientation.md`
  §4).
- Any second overlay, second binding, timer, subscription, cache of drawn lines, scroll indicator or
  fault kind (`michael-council-rulings.md`, rulings 1, 9 and 17; part 1's D10, D12).
- Any change to a warning, a configuration key, the footer, the store's timing, the published contract,
  the registered names, or Joel's own configuration file (`michael-orientation.md` §2).
- An expander for a clipped reason, and any change to copy's timing (`michael-council-rulings.md`,
  rulings 7 and 23).
- A phone layout, mouse and wheel handling, and a narrower variant for the frame or the art (R4).

## Module & File Placement

The reference has two homes, unchanged by this change: what it shows is built by process-flow files
directly under `extensions/jefferson/`, and how it is drawn is `components/reference/`. The delta renames
that requirement to the plural and modifies it ("The reference's content builders sit directly under
extensions/jefferson/"), keeping where builders sit and naming the configuration among what
`components/reference/` may not import.

**New files.**

| Path | Single responsibility | Imports | Export pin |
|---|---|---|---|
| `extensions/jefferson/placement.ts` | The one rule: what a placement's outcome is — unknown, refused, pending, or whose the instrument is — the two sentences that say it, and the two checks for whether a name is still unresolved. Pure, no I/O, no sample. | `./configuration.ts` and `./registration.ts` (types only), and the runtime import `OWN_EXTENSION` from `./components/variables/variable.ts` | `placementOutcome`, `unknownSentence`, `pendingSentence`, `stillUnknownName`, `stillPendingExtension` |
| `extensions/jefferson/reference-variables.ts` | The Variables section's content, moved out of `reference-content.ts` with no behaviour change: `variablesTab` answers its section's content — the non-empty variable sets with Jefferson's first as its `sources`, and the requested tab, or its first. | as `reference-content.ts` does today, with `plainText` from `./format.ts` and `sourceLabel` from `./registration.ts` | `variablesTab` |
| `extensions/jefferson/reference-instruments.ts` | The Instruments section's content: `instrumentsTab` answers its section's content — Jefferson's own set, the one whose `extension` is `OWN_EXTENSION`, which is listed first; then `jefferson.custom` when the read holds definitions; then every other set in `instrumentSets()` order (with Jefferson's set never listed twice, its lines coming from that Jefferson set, and each tab's label from `sourceLabel(set.extension)`; with no Jefferson set, `sources` lists only what exists, and the fallback tab is the empty `{ source: OWN_EXTENSION, label: sourceLabel(OWN_EXTENSION), sentence: undefined, lead: undefined, lines: [] }`, as Variables' rule answers (`reference-content.ts:52-58`)) as its `sources`, and the requested tab, or Jefferson's — with each tab's lines read from the registry's listing for a source, or from the read's definitions for the file's own tab. It reads no sample and calls no instrument. | `./registration.ts` (`sourceLabel`, and the `Registry` type for `instrumentSets()`), `./configuration.ts` (the definitions in force), `./format.ts` (`plainText`), `./components/variables/variable.ts` (`OWN_EXTENSION`), the view's types | `instrumentsTab` |
| `extensions/jefferson/reference-rows.ts` | The Rows section's content: `rowsPage` answers it — one heading line per footer row, one line per instrument, each carrying its outcome, its value and the format in force, and the source statement's two rows in `lead` and `sentence` — with `sources` `[]` and the tab's `source` and `label` undefined. | `./configuration.ts` (`UNREADABLE`), `./registration.ts`, `./placement.ts`, `./format.ts` (`plainText`), `./components/instruments/instrument-binding.ts` (types), `./components/reference/reference-sections.ts` (`DRAWN_TEXT`, `NOT_DRAWN`), `./components/variables/path.ts` (`homeRelative`), the host's theme type, pi-tui's `stripTerminalSequences`, the view's types | `rowsPage` |
| `extensions/jefferson/components/reference/reference-sections.ts` | The sections' shapes: each section's letter, label, whether it has sources, its column headers, its own width rule, the gap its plans count with and the read's not-drawn mark. Literals and arithmetic only, over one host width measure. | `./reference-lines.ts` (the `SectionKey`, `SectionSpec` and `SectionFacts` types), `@earendil-works/pi-tui` (`visibleWidth`) | `SECTIONS`, `GAP`, `DRAWN_TEXT`, `NOT_DRAWN` |
| `tests/placement.test.ts` | The rule's four outcomes and the order it checks them in, driven through a real read: pending then refused, unknown then pending then a source, a definition, a row writing `jefferson.custom.pomodoro` with the file defining `pomodoro` reading `the file defines it` and its line copying `jefferson.custom.pomodoro` as written, and one name written two ways in one row. A file placing no rows whose settings for `blank` are refused, where each of the default row's ten placements is `refused` with the part `"blank"'s format names $taiknr.x, which taiknr does not provide`. Its two sentences and its two completion predicates. | — | — |

**Changed files.**

- `extensions/jefferson/reference-content.ts` — becomes the seam: it declares the inputs a builder is
  handed as one type, `ReferenceInputs` — `{ readonly sample: Readings; readonly registry: Registry;
  readonly configuration: Configuration; readonly theme: Theme; readonly record: (fault: Fault) => void
  }` — where `sample` is one `Readings` value and never a function, the `SectionBuilder` type, a
  `Readonly<Record<SectionKey, SectionBuilder>>` record of the three builders, and
  `referenceContent(inputs, section, source)`, which looks the section up in that record and calls its
  builder, and answers nothing itself. The builder type is written once, here:
  `type SectionBuilder = (inputs: ReferenceInputs, source: string | undefined) => ReferenceContent` —
  `variablesTab`, `instrumentsTab` and `rowsPage` each have exactly this signature. Its
  Variables-building body moves to `reference-variables.ts`, and it
  imports the three builders, which import back only its types, so no runtime cycle runs. It no longer
  holds `plainText` — part 1's one helper that collapses and trims what a provider or the file wrote
  (`reference-content.ts:175-183`) — which moves unchanged into `format.ts` beside `collapse`, because
  the builders call it and none of them may import the seam at runtime; nor does it hold Jefferson's tab
  label, which moves unchanged into `registration.ts` behind its exported `sourceLabel`, for the same
  reason (D15).
- `extensions/jefferson/configuration.ts` — the read's result gains each placement's static facts with
  its holder (the entries past each row's tenth included, each absent a holder), each pending entry's
  full name beside its spelling, the definitions in force, the file's state with its one reason, and
  each refused name's own part (`refusals`, keyed by full name); its default row's ten placements take
  their spelling from `registration.ts`'s `writtenName`, so no literal `blank` is written here;
  `acceptedWarning` stays the one composer of the accepted file's warning and calls `placement.ts`'s two
  sentence functions, and `fileStateWarning` beside it composes the unreadable and rejected warnings,
  spelling the unreadable phrase with the exported constant `UNREADABLE` (D2, D3).
- `extensions/jefferson/registration.ts` — the one home of Jefferson's tab label, as the exported
  `sourceLabel(extension)`, which answers `Jefferson` for Jefferson's own extension and the registered
  name otherwise, holding `JEFFERSON_LABEL` moved unchanged from `reference-content.ts` and private to
  that file; its one store becoming `Map<string, { readonly extension: string; readonly declaration:
  InstrumentDeclaration }>`, keyed by full name, where `accept` records beside each declaration the
  extension it was called with and `instrument(name)` keeps its signature and answers `.declaration` as
  it does today; one listing read, `instrumentSets()`, answering each registered extension's declarations
  in the order the extensions first registered, each with the spelling a row writes and a line copies;
  one per-name read, `instrumentExtension(name)`, answering the extension recorded for a full name, so
  the listing and `instrument()` are two reads of one store; and the exported `writtenName(full)`, the
  one rule for the spelling a row writes for a full name, read by that listing and by the read's default
  row (D2, D14, D15).
- `extensions/jefferson/components/instruments/instrument-binding.ts` — one new member on the bound
  instrument, `drawn(readings, width, theme)`, answering the value and the written format of the state in
  force — the picked `BoundState`'s `written` — forwarding no expiry, and wrapped by `containProvided`
  exactly as `fills` and `render` are, its absent value keeping the top level's format; one private
  resolver, closure-local beside `atSample`, which `render` and `drawn` both call — `resolveAt(readings,
  width, theme)`, answering the state the sample picked, its text and its expiries — so `render` is
  `resolveAt` plus forwarding each expiry to `expireAt`, and `drawn` is `resolveAt` with the expiries
  dropped; one new static member beside `topLevelFills`, `topLevelFormat`, carrying the top level's
  written format; `BoundState` gaining `written`, which `bindState` sets from the `Parsed` it binds; and
  one new interface,
  `DrawnInstrument`, extending `Instrument` with the two new members, which `BoundInstrument` extends and
  which `containProvided` and `BindInstrument` return (D4).
- `extensions/jefferson/format.ts` — `Parsed` gains `written: string`, the text `parseFormat` was handed
  before its collapse and trim, set in `parseFormat`'s one return, so a state's written format travels
  with its parse through every threshold layering; and it keeps `plainText` beside `collapse` (D4).
- `extensions/jefferson/components/variables/path.ts` — `homeRelative(path, home)`, pi's own rule for a
  path under home, extracted from `relativeToHome`, which now calls it, so `reference-rows.ts` writes a
  path the way the path variable does (D13).
- `extensions/jefferson/startup.ts` — calls `placement.ts`'s two completion predicates and hands
  `acceptedWarning` the lists they filter, calls `fileStateWarning` where it reads `warning` today,
  builds the content function over the read that installed the footer and the theme pi hands the
  factory, and stops describing the command as variables alone (D15). That read is `latest`, the
  module's own `let latest: Configuration | undefined`, which is set immediately before the footer is
  installed (`latest = configuration` at `startup.ts:191`, before `liveSample` at `:208` and
  `installFooter` at `:209`), and the handler captures it once at open exactly as it already
  captures `liveSample`: `const configuration = latest;` beside `const sample = liveSample;`, with the
  existing refusal growing to `sample === undefined || configuration === undefined ||
  sample().sampledAt === undefined` and keeping its notify and return (`startup.ts:139-143`). The
  closure it builds takes the section and the source and constructs its inputs on each call —
  `(section, source) => referenceContent({ sample: sample(), registry, configuration, theme, record:
  fault => faults.record(fault) }, section, source)` — so it reads `sample()` once per call, as part 1's
  closure does (`startup.ts:158`), and never once at open.
- `extensions/jefferson/components/reference/reference-lines.ts` — the `SectionKey`, `SectionSpec` and
  `SectionFacts` types, importing `KeyId` from `@earendil-works/pi-tui` as a type for `SectionSpec.letter`
  so no runtime code joins the file (D1); a line's `id` beside its `name`, its `shownName` and its `texts`
  in place of `variable`, `shows`, `number` and `meaning`, and a tab's `lead` beside part 1's `sentence`,
  which it keeps for the row beneath the tab strip — `readonly lead: string | undefined`, required as
  `sentence` is, so a builder that leaves it out fails to compile under `exactOptionalPropertyTypes`
  (D1, D9, D13). `ReferenceTab.source` and `ReferenceTab.label`
  become `string | undefined`: they are undefined exactly when the open section's `SECTIONS` entry has
  `hasSources: false`, and the Variables and Instruments builders fill both as today (D10, D13).
- `extensions/jefferson/components/reference/reference-view.ts` — the menu bar, each section's remembered
  tab and highlight with the scroll offset reset to the top when a section's letter is pressed, the plan
  read from the open section's entry with `GAP` and `SECTIONS` imported from its own directory, a
  highlight held by a line's `id`, every section's line drawn by walking the returned widths against the
  entry's `headers` and the line's `texts` with no per-section drawing code, the copy carrying `name`
  while the confirmation draws `shownName`, the tab strip's row drawn from the sources' labels or from the
  tab's `lead` by the open section's `hasSources` (D1), and one content option,
  `ReferenceViewOptions.content: (section: SectionKey, source: string | undefined) => ReferenceContent`
  (D1, D9, D10, D11, D13).
- Tests, as stated changed expectations: `tests/configuration.test.ts` (the read's result; every
  assertion that reads `Configuration.warning` moves to `fileStateWarning` or to `file` with each literal
  unchanged, and `pnpm typecheck` is the locator once `warning` leaves `Configuration`, because
  `tsconfig.json` includes `tests/**/*.ts`: measured, the counts are 152 property reads and 40 single-line
  destructures in `tests/configuration.test.ts` and `tests/instrument.test.ts`, plus one property read
  each in `tests/footer-setup.test.ts` and `tests/registration.test.ts`. A destructured read holds the
  whole read first and then takes the warning from it — `const read = readDocument(…); const { rows } =
  read; const warning = withWarning(read);` — and `withWarning` is local to `tests/configuration.test.ts`,
  while the three other files call `fileStateWarning(configuration.path, configuration.file)` at their one
  site each; a mixed warning joins the existing
  `acceptedWarning` pins; the five `deepEqual` pins on `pendingNamespaces` gain each entry's full name;
  a file whose rows hold 6, 6 and 11 instruments gives `rows[].cells.length` of `[6, 6, 10]`, every
  placement of rows 1 and 2 and the first ten of row 3 holding the very `rows[r].cells[p].holder`
  object, and the eleventh of row 3 holding none; a no-file read whose ten placements each carry `blank`
  as their `written` and `FALLBACK.name` as their `full`; and the unreadable warning gains a pin that is
  new, not moved — written and green before `UNREADABLE` is extracted, through `readConfiguration` on a
  file holding `{`, and green after it, through `fileStateWarning(path, { kind: "unreadable" })`),
  `tests/footer-setup.test.ts` (the same move for its `Configuration.warning` assertions),
  `tests/registration.test.ts` (the new listing, its two possible orders asserted through
  `instrumentSets()`, `instrumentExtension` answering the registering extension for every listed name
  and `undefined` for a provider's name after `clearProvided`, every listed instrument satisfying
  `normalizeName(spelling) === declaration.name`, and its `Configuration.warning` assertion moved),
  `tests/instrument.test.ts` (`drawn`, its absent value, the containment and the top level's format
  such a line keeps, one case bound through `instrumentBindings` with a capturing `expireAt` over an
  instrument whose format holds a showing `$timed(...)` piece, where `drawn`'s text equals `render`'s and
  the captured instants are `[]` after `drawn` alone and hold the piece's instant after `render`, a
  style-only threshold driven through a real read and asserted on `drawn`'s format — a top level of
  `$contextPercent`, then
  `{"activeAt": 80, "format": "$bar(contextPercent) hot"}` and `{"activeAt": 90, "style": {"fg":
  "error"}}`, so 95% answers `$contextPercent` and 85% answers `$bar(contextPercent) hot` — and that
  the top level's format is read with no sample and no provider call), `tests/reference-content.test.ts`
  (the three builders, the Rows builder's tab carrying `source` and `label` both undefined, that same
  builder with no sample and a row of eleven instruments drawing `not drawn` on the eleventh line, that
  builder over a read whose row writes `"pom\ndoro"` giving the line `name` `"pom\ndoro"`, `shownName`
  `"pom doro"` and `texts[0]` `"pom doro"`, that builder over a
  read where taiknr registered first and the file configures `"taiknr.usage": {"width\u009b": 5}`, giving
  that line a `From` text holding a space where U+009B was, on one line, its statement writing a file at a
  sibling of home as printed — the sample's `home` `/a`, file `/a2/x.json`, drawn `/a2/x.json` — its
  statement with the released sample drawing the file's path as printed and its no-file statement's first
  row ending with the path the file would be read from, and the Variables lines it builds by field name
  now building `texts`), `tests/reference-view.test.ts` (the hints literal, the menu bar, the section
  keys, the identity, the Rows-shaped statement case — content with `sources: []`, a `lead` and a
  `sentence`, at a render of 76 columns and 9 usable rows, where the row under the menu bar holds the lead
  with its outcome words whole, the next row holds the sentence clipped, and neither row carries the
  accent or muted SGR — the copy test under 'Copying a name that carries a control character' — a line
  whose `name` is `"pom\ndoro"` and whose `shownName` is `"pom doro"`, where after `c` settles the copy
  function received `"pom\ndoro"`, the hints row reads `copied pom doro` and no rendered line contains a
  newline — Variables scrolled and `r` pressed for the first time drawing `Row 1` as the body's first
  line with its first instrument highlighted, D6's and D8's width tables pinned row by row by measuring
  the rendered line as `planAt` does (`:224-241`), the way part 1 pins D2's at `:241-267`, part 1's V9
  and V10 pins unchanged as the proof Variables' rule moved with no behaviour change, V25's height table
  and its undefined-or-0 loop's count moving from 8 lines to 9 (`:666`), with its title reading 'as
  nine', and the Variables lines it builds by field name now building `texts`),
  `tests/jefferson.test.ts` (the export pin's new entries, L1, E6's height numbers, its no-height case's
  line count moving from 8 to 9 at `:266`, and a Rows check modelled on E7, `redgreen S10` in task 8.3,
  which council ruling 17 requires: the file defines `model` with `$taiknr.contextTokens` and places it
  in row 1, while taiknr registers
  `contextTokens`; the overlay opens, `r` is pressed, the frame renders, and `jefferson:update` carries
  a new value; and one repaint is requested while the next render's `model` line draws the new value
  with no key pressed), `tests/configuration-source.ts` (exports `readThroughSource(written, { before,
  directory, theme })`, which writes `pi-jefferson.json` in a fresh temporary directory, runs `before`
  on `configurationSource`'s registry, and returns the read beside that registry with `reported`,
  `expired` and `path`; it is the fixture for `tests/placement.test.ts` and for every file-backed
  Instruments and Rows case), `tests/wordmark.test.ts` (its `header()` tab literal gains `lead:
  undefined`, with assertions unchanged). `tests/session-harness.ts` is not touched, because
  `harness().commands` already reaches the command's definition (`tests/session-harness.ts:158`).

**Deleted:** nothing.

**Why the new files cannot live in the existing ones.**

- `placement.ts` has callers in three files — the read that composes the accepted file's warning, `startup.ts` that filters the lists before it, and the Rows builder — and it consults the registry, which the read's own module must not need to know. Leaving it in `configuration.ts` would put a registry read and a presentation sentence inside the file reader; putting it in either caller would give the other ones a second import path to the same rule.
- The three builders read three different sets of facts: the Variables builder reads every variable of a
  set, the Instruments builder reads the registry's declarations and the read's definitions and no
  sample, and the Rows builder reads the placements and calls each drawn instrument's read. One file
  holding all three would answer three reasons to change, and none of the three can move into
  `components/reference/`, which may import neither the configuration nor `format.ts`. Splitting them is
  what ADR 0009's process-flow home for the reference already allows: one file per reason to change,
  directly under `extensions/jefferson/`.
- `reference-sections.ts` cannot live under `extensions/jefferson/`: the grouping rule forbids a file in
  `components/reference/` to import from there, and the view must read the section record on every
  frame. It cannot live in `reference-view.ts` either, because `reference-rows.ts` reads one constant
  from it and a process-flow file reaching into the view's drawing body would be a second import path
  for one number.

**Dependencies point the same way they did.** The view imports its own directory, pi-tui and the host's
theme type; it imports nothing of Jefferson's outside its directory. Each builder imports inward on the
read, the registry and `format.ts`'s `plainText` — and, where it needs it, the binding's types — and on
the view's plain shapes. From the seam a builder imports types only, which strip to nothing, so the
seam imports the three builders and no builder reaches back into it at runtime. `startup.ts` is the
composition root and the only file that knows both, and it stays the only file that names a process API
(ADR 0011). It calls no `homedir()` for the reference: the home Rows spells a path
against is the sample's own guarded `home`. No file in `components/reference/` gains an import of
`format.ts`, the registry or the configuration.

**The export pin** (`tests/jefferson.test.ts`) gains `placement.ts` with `placementOutcome`,
`unknownSentence`, `pendingSentence`, `stillUnknownName` and `stillPendingExtension`;
`reference-variables.ts` with `variablesTab`; `reference-instruments.ts` with `instrumentsTab`;
`reference-rows.ts` with `rowsPage`; and `reference-sections.ts` with `SECTIONS`, `GAP`, `DRAWN_TEXT`
and `NOT_DRAWN`. It keeps `reference-content.ts` with `referenceContent` alone, gains `plainText` on
`format.ts` beside `collapse`, gains `homeRelative` on `components/variables/path.ts`, gains
`UNREADABLE` and `fileStateWarning` on `configuration.ts`, gains `sourceLabel` and `writtenName` on
`registration.ts`, and keeps `reference-lines.ts` with no runtime export (types strip to nothing). L1's
list of grouping directories is unchanged: no directory is added.

## Decisions

### D1. Sections are data: one record, one builder each, one entry to add a section

**Decision.** `components/reference/reference-sections.ts` holds one record, `SECTIONS`, typed
`Readonly<Record<SectionKey, SectionSpec>>`:

- `SectionKey` is `"variables" | "instruments" | "rows"`, declared in `reference-lines.ts` as a type.
- `SectionSpec` is `{ readonly letter: KeyId; readonly label: string; readonly hasSources: boolean;
  readonly headers: readonly string[]; readonly plan: (shared: number, facts: SectionFacts) => readonly
  number[] }`. `KeyId` is pi-tui's own type, imported by `reference-lines.ts` with `import type { KeyId }
  from "@earendil-works/pi-tui"`, so a misspelt letter is a compile error and `matchesKey`, which refuses
  a plain `string`, takes an entry's letter (measured on pi-tui 1.4.0, 1.7.0 and 1.8.0). `headers` holds
  the column header texts in drawing order, and `plan` is that section's own
  width rule: it returns one width per header, each counted with its gap, and 0 is a column that gives
  way. There is no column descriptor and no function that walks one, because the three sections fill
  their spare columns in incompatible orders (Rejected).
- `hasSources` has exactly two readers, both in the view: the tab strip's row, and the choice between
  D12's two hints literals. When the open section's entry reads `true` the tab strip's row draws the
  sources' labels in the theme's `accent` and `muted`, as part 1 does (`reference-view.ts:384-385`); when
  it reads `false` the row draws `content.tab.lead ?? ""`. The row beneath draws
  `content.tab.sentence ?? ""` in every section, as part 1 does (`:391`). Both statement texts draw
  in the theme's default foreground with no token, which is part 1's D10 last rule, and only the tab
  strip's labels take accent and muted. Both rows span the inner width with no gutter and clip by
  columns, as part 1's `wideRow` does. No per-section code: the rule reads the record.
- `SectionFacts`, declared beside `SectionSpec` in `reference-lines.ts`, holds what the three plans read:
  the widest first-column text on the tab, which is the widest `visibleWidth(texts[0])` over the tab's
  selectable lines in every section (D9). That is the displayed `Variable` text with a form's indent in
  Variables, and `shownName` in Instruments and in Rows. The view measures it from the tab's lines, as
  `planOf` measures `line.variable` today (`reference-view.ts:128-129`).
- The same file holds three module-private rules, one per section, each with its own named literals.
  Variables' is part 1's D2, with `NUMBER_TEXT`, `NUMBER_WIDTH`, `SHOWS_MIN`, `SHOWS_MAX`, `MEANING_MIN`
  and `MEANING_FROM` moved out of `reference-view.ts` unchanged, and part 1's `COLUMNS` becoming that
  entry's `headers`; Instruments' is D8's steps; Rows' is D6's. The one `GAP` (2) lives here too,
  exported, and the view imports it for its pads; the view keeps `GUTTER` and `MARKER`, which belong to
  drawing and not to planning.
- Each entry's numbers are D6's and D8's; Variables' are part 1's D2's, reproduced exactly: `Meaning`
  shows from a render of 69 on Jefferson's tab and is gone at 68, which
  `tests/reference-view.test.ts:241-267` pins (V9 and V10).

The seam takes the section: `referenceContent(inputs, section, source)` looks `section` up in
`reference-content.ts`'s `Record<SectionKey, SectionBuilder>` and calls that builder, and answers nothing
itself. Each builder returns its section's `sources` and the requested tab, or its section's first source
when the requested one names none of them: Jefferson's tab in Variables, part 1's own rule including the
empty Jefferson tab when nothing has registered; Jefferson's tab in Instruments, the empty Jefferson tab
when no Jefferson set has registered, as in Variables; and `sources: []` with an undefined `source` in Rows. The section's source rule therefore never lives in the seam. The view calls
`content` once per render (`reference-view.ts:278`), so each frame reads one sample, and every builder
and every `drawn` on that frame reads that one `Readings` object. That object is the identity the
binding's per-sample slot keys on, so two placements of one instrument read a provider's number once
per frame. The view asks for the open section's content through its one content option, `(section,
source) => ReferenceContent` (Module & File Placement), and draws the menu bar from `SECTIONS`. It computes `shared` from its inner
width less its own `GUTTER`, measures `SectionFacts` from the tab's lines, and calls the open section's
`plan`. It draws the column header row and every line by walking the returned widths against `headers`
and the line's `texts`, each column but the last drawn with the gap, as part 1 does. No per-section code
remains in the view.

Adding part 3's `m`: one member of `SectionKey`, one `SECTIONS` entry carrying its headers and its own
rule, one builder file, one entry in the builder record — and the two records' `Record<SectionKey, …>`
types make TypeScript refuse a key that either one has not filled, in the shape `VARIABLE_COPY satisfies
Record<keyof VariableDeclaration, MemberCopy>` already uses (`registration-listener.ts:134-142`).

**Reason.** The council's open point 1 and `michael-orientation.md` §2 ask that a fourth section cost one
entry, and R3 puts the sections in the header, so the header, the tab cycle, the plan and the seam must
all read the same list or they drift. The compiler is what keeps the two records in step; a single
`switch` in the seam would let a section draw with no builder or a builder with no letter.

**Rejected.** Hard-coding `i` and `r` in the view and the seam, which is what part 1 did for `v` and
which part 3 would have to unpick. One generic table engine computing every section's widths from column
descriptors, which no reading of four per-column fields gives, because the three plans fill their spare
columns in incompatible orders: D6 fills `Format` last even though it gives way first; D8 fills `Label`
first even though it gives way first (`Label = min(24, a − 20)`, then `Format` takes the rest); and part
1's D2 hands `Number` its whole width before `Shows` or `Meaning` gets a floor. The record therefore
carries each section's own rule, which holds that section's numbers. A section per file under a new
`components/reference/sections/` directory, which would add a grouping directory and relax L1 to admit
it.

### D2. The read's result carries each placement's static facts, the definitions and the file's state

**Decision.** `Configuration` gains four fields and keeps the rest:

- `placements: readonly Placement[]`, one per instrument a row writes, in row order and then in the
  row's order, the entries past each row's tenth included: `{ row, position, written, full, align,
  holder }`. `row` and `position` count from 1 as the warning counts them; `written` is the name as the
  row wrote it; `full` is the name the registry and the definitions are keyed by; `align` is where the
  row put it; `holder` is a required member typed `{ readonly current: DrawnInstrument } | undefined`,
  holding the very holder object its cell holds — a reference to that same object, so the join's write
  through the read's `holders` map reaches it, and Rows only reads it (D4). A placement is past the tenth
  when it comes after its own row's tenth instrument: `MAX_CELLS` is counted per row, as `normalizeRow`
  counts that row's cells (`configuration.ts:769`), so the member holds a holder for each of a row's first
  ten instruments and is `undefined` for the rest, whatever the other rows hold. Where the default row shows, `placements` holds its ten
  entries, each written `writtenName(source.fallback.name)`, which is `blank`, with `full` equal to
  `source.fallback.name` and with its holder, so Rows reads one list for the requirement's
  "The default row's lines" scenario. No literal `blank` is written in `configuration.ts`. Those ten go
  through the outcome rule like any other placement, so each says Jefferson ships it unless the file's
  own `blank` settings were refused, at the read or at the join, and then each carries that refusal's
  part (D3).
- `refusals: ReadonlyMap<string, string>`, each refused name's part keyed by its full name, written
  where the read refuses (`configuration.ts:667-668`) and where the join refuses (`:903`), and returned
  by reference so the join's later writes reach Rows as `pendingNamespaces`' already do (`:917`,
  `:944`). It is empty when there is no file, and when the file is unreadable or rejected; for an
  accepted file that places no rows it holds the block's refusals like any other read.
- `definitions: readonly Definition[]`, every definition the file in force writes, one refused for its
  own instrument channel included. Rows says why that one renders blank (D3), and Instruments lists
  it with the format the file wrote. Each carries its bare `key`, its full `name` — the name the read
  already keys it by, `jefferson.custom.<key>`, which is what `definitionName` builds and what
  `reading.definitions` is keyed with (`configuration.ts:149-151`, `:228-230`) — and `format`, the
  top-level format exactly as the file wrote it, before collapse and trim. `Definition` is `{
  readonly key: string; readonly name: string; readonly format: string }`.
  `name` is exposed because D3 matches every per-name fact by `full`, so a builder that had only the bare
  key would re-derive the read's own private prefix; `format` is what Q4 reads as
  `definitions[n].format`.
- `file: FileState` with `FileState = { kind: "none" } | { kind: "unreadable" } | { kind: "rejected";
  reason: string } | { kind: "accepted"; rows: boolean }`, and `path` beside it.

`unknownNames`, `pendingNamespaces`, `rows`, `rowGap` and `namesNotice` stay as they are.
`pendingNamespaces` and `refusals` are the outcome rule's inputs; `unknownNames` is the warning's own
input, which neither the rule nor Rows reads. It is kept, and not derived from `placements`, because it
is the read's record of the warning's once-per-row, first-spelling multiplicity
(`configuration.ts:753-756`), which `acceptedWarning`'s pinned text depends on. `warning` leaves the
result, and the words it held have one composer each: `configuration.ts`'s `acceptedWarning` for the
accepted file's warning, whose text, order, prefixes and multiplicity are unchanged, and
`configuration.ts`'s `fileStateWarning(path: string, file: FileState): string | undefined`, beside it,
which answers `undefined` for `none` and for `accepted` (an accepted file's warning is
`acceptedWarning`'s), and text byte-identical to `configuration.ts:1008` and `:1031` for `unreadable`
and `rejected`, composing the unreadable one from the phrase `UNREADABLE`, exported in that file so the
home D15 lists holds a constant rather than two copies of a literal. `startup.ts` calls `fileStateWarning` where it reads
`warning` today (`startup.ts:192`, `:206`). The startup warning's text does not change by one character
(a test pins it before and after the extraction).

`Cell` and `Row` are untouched: a cell keeps `holder` and `align` (`row.ts:18-21`; its doc comment at
`:12-17` says why it carries no name).

**Reason.** Nothing else can answer R1: a cell keeps no name, the definitions live only in the read's
private state, and a rejection's reason exists only inside a warning string (`michael-orientation.md`
traps 2, 3 and 14). Keeping the facts off the cell keeps the row type the footer's own, which is
ADR 0035's decision. `warning` leaving is what makes the state one home: with the state on the result,
a second copy of the reason inside a warning string would be a fact in two places.

**Rejected.** Putting the name and the provenance on `Cell`, which would make the footer carry facts it
never asks for and pay for them on every placement. A live state per placement updated by a late
registration, withdrawn by `michael-council-rulings.md` ruling 4: what changes after the read is a
per-name fact, and the rule is evaluated per frame. Keeping `warning` beside `file`, which would keep the
reason in two places.

### D3. One rule decides a placement's outcome, and one file owns it

**Decision.** `extensions/jefferson/placement.ts` exports one pure function and the pieces its two
readers share:

`placementOutcome(placement: Placement, read: OutcomeFacts, registry: Registry): PlacementOutcome`

- `OutcomeFacts` is `Pick<Configuration, "refusals" | "pendingNamespaces" | "definitions">` — the read's
  own per-name facts: the refusal parts, the pending entries and the definitions — so Rows hands the read
  through structurally and builds no second object. Unknown names are not among them: being unknown is the rule's own predicate, never a
  list it reads, and `acceptedWarning` keeps reading `unknownNames` itself, for the reason D2 gives.
- `PlacementOutcome` is `{ readonly kind: "unknown" | "refused" | "pending" | "source"; readonly text:
  string }`.
- The texts, each written once, listed here in the order the rule checks them, with the pending and
  unknown sentences in the functions both readers call:
  - refused: the part the read or the join already built and handed the ledger, verbatim, which no
    function here composes;
  - pending: `pendingSentence(written: string, extension: string): string` quotes `written` with
    `JSON.stringify(written)`, as `acceptedWarning` does today (`configuration.ts:959`), and gives
    `${JSON.stringify(written)} names ${extension}, which has not registered`, and a placement naming
    two extensions that have not registered carries both sentences in the read's order, joined with
    `; `, because one instrument can name two (measured);
  - unknown: `unknownSentence(written: string): string` quotes `written` with
    `JSON.stringify(written)`, as `acceptedWarning` does today (`configuration.ts:957`), and gives
    `${JSON.stringify(written)} is not a known instrument`;
  - source: `Jefferson ships it`, `the file defines it`, or `<ext> provides it`.
- The two completion predicates, which are the check the warning's filter has always made:
  `stillUnknownName(full: string, registry: Registry): boolean` is defined as
  `registry.instrumentExtension(full) === undefined`, reading the one map entry `instrument()` reads,
  so the warning's filter (`latest.unknownNames.filter(name => stillUnknownName(name.normalized,
  registry))` at `startup.ts:86`) behaves exactly as it does today; and
  `stillPendingExtension(extension: string, registry: Registry): boolean` is true when that extension
  has not registered (`latest.pendingNamespaces.filter(one => stillPendingExtension(one.extension,
  registry))` at `startup.ts:89`). `placementOutcome` applies the unknown predicate's own single test
  to the answer it already holds, and calls `stillPendingExtension` as it is; that test is defined
  over the same member, so the warning and Rows cannot disagree about whether a placement is still
  unresolved.
- `placementOutcome` applies the same four branches whether or not the placement has a holder. Not drawn
  is no outcome kind: it is the read's mark on a placement with no holder (D7), so a line past its row's
  tenth still says whose its instrument is by the same rule while its value says it is not drawn.

**How a placement is matched, and which outcome wins.** Every per-name fact is matched to a placement by
its `full` name, never by a spelling, and the four outcomes are checked in a fixed order, the first that
holds winning. `placementOutcome` reads `owner = registry.instrumentExtension(full)` once, after
branches 1 and 2, and branches 3 and 4 both decide on that one answer:

1. **Refused.** The read holds a refusal part for `full`, and the line carries that part verbatim. The
   read keeps each refusal under its full name: the scope it already gives it (`configuration.ts:667-668`)
   and the scope the join already reports (`:903`). Only refusals are kept, because the over-four notice
   (`:672-673`) shares that scope but accepts the settings, so it is never a refusal part.
2. **Pending.** The pending entries for `full` whose extension passes `stillPendingExtension`, each
   extension once, in the read's order. The line carries `pendingSentence(written, ext)` for each,
   joined with `; `.
3. **Unknown.** No definition's `name` is `full`, and `owner` is `undefined`. The line carries
   `unknownSentence(written)`.
4. **Source.** A definition whose `name` is `full` reads `the file defines it`. Otherwise `owner` is a
   string — branch 3 having failed — and `owner === OWN_EXTENSION` reads `Jefferson ships it`, while
   any other `owner` reads `<owner> provides it`. No name is split at its dot.

A definition is checked first inside branches 3 and 4, which changes no outcome, because branch 3
already excludes definitions.

`PendingNamespace` gains `normalized`, the pending entry's full name, set at both push sites:
`normalized` in `normalizeRow` (`:763`) and `name` at the join (`:917`). The field is needed because the
rule matches every per-name fact by `full`. Refusals, definitions and the registry are all keyed by it,
and a row's spelling need not be the full name: a row writing `model` or `recall` records its entry under
that spelling, while its `full` is `jefferson.default.model` or `jefferson.custom.recall`, which the pins
at `tests/configuration.test.ts:2560` and `:3362` hold. The join's push spells the `instruments` key as
written, or the full name for a row-only name (`configuration.ts:895`). In every reachable case that
equals the row's spelling: a provided name is written dotted and normalizes to itself, and a held shipped
instrument or definition already waits on every namespace its format names (`:679`, `:912`), so the join
adds none. The dedupe test before each push stays `(written, extension)`, so `acceptedWarning`'s
multiplicity is unchanged.

The four branches are exhaustive — D14 makes that structural, because `instrument()` and
`instrumentExtension()` are two reads of one store, so a name `instrumentExtension()` answers is one the
listing puts under exactly one extension, and a name it does not answer is one no set lists — and none
is unreachable. Refused comes first because a refusal is final and the pending entries recorded
before it stay in the list: at the read a refused name gets no wait and no holder (`:665-669`, `:775`),
and at the join a refusal returns without binding after every waited key is released (`:902-905`,
`:937`). Measured, `pomodoro` defined with `$nope.x` is pending with
nothing reported, and after nope registers without `x` the join reports `"pomodoro"'s format names
$nope.x, which nope does not provide` and the pending entry stays.

Pending and unknown never both hold while the session lives, so their relative order changes no outcome:
an entry is recorded only once the declaration is in hand, because `settingsFor` runs only for a declared
name at the read and returns at `:898` until the declaration resolves at the join, and the registry keeps
a provider's declarations until `session_shutdown` (`startup.ts:120`). Measured, `taiknr.x` configured
with `$openrouter.cost` is unknown, then pending, then a source. Pending and refused never hold at the
same instant either, because `settingsFor` returns pending (`:508`) before either instrument-channel
refusal (`:514`, `:522`), and an own-channel fault rejects a definition's whole file (`:465`, `:665-666`).

Each sentence spells the placement's own `written`, so `From` names what the `Instrument` column shows.
Agreement with the warning comes from the shared predicates, which decide the outcome, and the shared
sentence functions, which write the words. In one case the warning's part spells the name differently: a
second spelling of one unknown name in one row, which the warning prints once, in the first spelling.

**The warning's one composer.** `configuration.ts`'s `acceptedWarning` stays the one composer of the
accepted file's warning, and its text, order, prefixes and multiplicity are unchanged: the envelope
`pi-jefferson: <path> `, every still-unknown part before every still-pending part, joined with `; `,
`row N: ` before an unknown part and no prefix before a pending part, an unknown name once per row it
is written in, and a pending namespace once per spelling and extension. It builds each part's words by
calling the two sentence functions above and adds the row prefix itself; nothing else composes an
accepted file's warning. `startup.ts` calls the two completion predicates and hands `acceptedWarning`
the lists they filter, so `configuration.ts` never consults the registry — which is this file's own
reason for existing. A refusal's sentence reaches the transcript only through the fault ledger, as
today; `acceptedWarning` never carries it.

**Reason.** Ruling 4 requires one rule with two readers, because the state a late registration changes is
the state the warning decided, and an instrument must not be "not a known instrument" in the transcript
and "taiknr provides it" in the overlay. The four outcomes are ruling 2's: refused is a blank outcome of
its own, and its sentence is the refusal's own, not a new one.

**The refusal on an instrument's own channel** (ruling 2's conditional). A definition **can** be refused
alone, in two cases: its format names a variable its extension does not publish, which is judged at the
read when the extension registered first and at the join when it registers later (both measured); or it
names two composed variables, one of them a provider's. `settingsFor` (`configuration.ts:277`) judges a
non-provided declaration on the `own` channel (`:465`), where every fault fails the file whole
(`:665-666` throws `RejectedConfiguration`), yet `channel` (`:466`) is `"instrument"` whenever the
settings name a namespace or the instrument is provided, and the second-composed (`:514`) and
unknown-provider-name (`:522`) refusals use it. So such a definition is refused for that instrument
alone, the rest of the file installs, and the join refuses it alone too (`:898-905`). A definition whose
extension never registers is **never** refused: it stays pending and says `"<written>" names <ext>,
which has not registered` (measured). Because a definition can be refused alone, `specs/` gains the third
refusal scenario ruled in: *A definition refused on the instrument's own channel* (Eleanor, answering
this design's question from `configuration.ts`).

**Rejected.** Two rules, one per reader, which drift the first time a warning's wording changes. Naming
the instrument in a provider fault, which two living requirements forbid
(`instrument-registration`, "A provider variable's fault is reported for the variable"). Improving the
rule so an unknown dotted name reads as pending, which would change the startup warning's text.

### D4. Rows' value and format: one read on the bound instrument, no expiry, contained

**Decision.** The bound instrument gains one member:

`drawn(readings: Readings, width: number, theme: Theme): { readonly text: string; readonly format:
string }`

- It returns the text the instrument draws at `width` for those readings, and the written string of the
  format the same per-sample choice put in force, which is the picked `BoundState`'s `written`: the
  file's text for that state, or the declaration's default where that state writes none. It resolves
  that text through the one private resolver `render` calls too, closure-local to the binding and beside
  `atSample`: `resolveAt(readings, width, theme): { state: BoundState; text: string; expiries: readonly
  number[] }`, holding the per-sample pick, a thrown sample's rethrow, the composed pre-resolution, the
  bar hand-off and `resolveFormat`. `render` is `resolveAt` plus forwarding each of `expiries` to
  `expireAt`; `drawn` is `resolveAt` with `expiries` dropped, answering `{ text, format: state.written
  }`. So the value Rows shows is the footer's by construction rather than by a second copy of those
  steps.
- The format in force is therefore the picked `BoundState`'s `written`, whichever of `format`, `active` or
  `inactive` was picked; `BoundState` gains that member, which `bindState` sets from the `Parsed` it binds
  (`format.written`), because `bindState` keeps only segments, style and fill today
  (`instrument-binding.ts:438-470`). `Parsed` (`format.ts`) gains one field, `written: string`, holding
  the text `parseFormat` was handed before its collapse and trim, which `parseFormat` sets in its one
  return (`format.ts:428`). One field is enough because `layerThreshold` merges a `Parsed` one level
  deep (`thresholds.ts:54-61`), every `Parsed` carries every key (`format.ts:30-35`), and `written` is
  required — never optional — and set in that one return: so a threshold whose format is written
  replaces the top level's `written` along with its segments, and a threshold that writes only a style
  keeps the top level's. `ConfiguredInstrument` and `ParsedSettings` gain nothing, and no settings type
  gains a string field.
- The static top-level format is named `topLevelFormat`, set at bind as `topState.format.written` beside
  `topLevelFills: topState.format.fills` (`instrument-binding.ts:546`): the file's text for the top level,
  or the declaration's or definition's default where the file writes none. Reading it chooses no state and
  runs no provider code, so `containProvided` passes it through as a plain value, and Rows puts both
  formats through `plainText` as it does every format it draws (D7).
- It forwards **no** expiry to the store, so `expireAt` and `rendered` are never called: the timed piece
  is still applied from the render's `sampledAt`, so a piece that has elapsed is hidden, but the hiding
  instant is not handed on.
- `containProvided` wraps it exactly as it wraps `fills` and `render`, so a throw records the fault those
  boundaries already record — `<ext>'s variable <v> threw`, or `an instrument naming <ext>'s variables
  failed to render` scoped to each extension the formats name — deduplicated with the footer's record by
  scope and kind. A sample whose choice threw rethrows, as `render` does, and the containment answers the
  absent value `{ text: "", format: topLevelFormat }`, that member read before the call and running no
  provider code, so a draw the containment left empty keeps its top level's format (D7).

**The type route.** `instrument-binding.ts` gains one interface, `DrawnInstrument`, extending
`Instrument` with `drawn` and `topLevelFormat`. `BoundInstrument` extends `DrawnInstrument` and keeps
`topLevelFills`, `namespaces` and `names`, which only `bind` and `containProvided` read;
`containProvided` and `BindInstrument` return `DrawnInstrument`, because the read's `bind` takes `names`
and `namespaces` from the unwrapped binding and then returns either that binding or the wrapper
(`configuration.ts:871-877`), so the common return type is the one the wrapper can honour. Each cell's
holder object, and the read's `holders` map the join writes through, are typed `{ current:
DrawnInstrument }`. `Placement.holder` (D2) is `{ readonly current: DrawnInstrument } | undefined`, holding a
readonly-typed reference to that same object for every drawn placement, so Rows reaches the bound
instrument through the placement it already has: no second holder,
no cast of a row's `Instrument`, and no new member on the footer's interface. `Instrument`
(`instrument.ts`), `Cell` and the row renderer's `Instrument` fakes stay unchanged.

Rows calls `drawn` once per drawn placement, through that holder, and never calls `render`, so the two
answer one value through the one `resolveAt` rather than through two copies of it. A placement past its
row's tenth has no holder and is not read at all.

**Reason.** Three things must hold at once: Rows must show the same value the footer draws, it must not
expire or commit the store's readings, and it must not run provider code for an instrument the footer
never draws. One binding, read through the holder that already holds the fallback for an unknown,
pending or refused placement, gives the first two by construction and makes the third a matter of not
calling it (`michael-council-rulings.md`, rulings 1, 9 and 12). Choosing the state reaches provider code —
a bar's number, a flag's `booleanValue` — which is why the read is inside the containment.

**Rejected.** A second binding made for the reference with an expiry thrown away, which re-parses every
format and has to follow every late registration (orientation open 4, option (ii)). Calling `render` and
letting the store's earliest-instant rule absorb a duplicate expiry, which only hides the violation: a
duplicate instant is invisible to a footer-repaint test but the overlay still asked the store to expire
(`michael-council-rulings.md`, ruling 9). No value at all, which contradicts R13's accepted proposal.

### D5. The value is drawn plain, at one fixed width

**Decision.** The Rows builder turns `drawn`'s text into plain text in two named steps, in this order:

1. `stripTerminalSequences(text)` from `@earendil-works/pi-tui`, which removes every ESC-introduced
   sequence, so no styling Jefferson's theme wrote reaches the line;
2. `plainText(stripped) ?? ""`, part 1's one helper — the collapse and trim, now `format.ts`'s — which
   turns any C0 or C1 control character that survived, a raw C1 CSI included and measured, into a
   space.

Each value is rendered once, at `DRAWN_TEXT` — the widest text `Draws` may hold: its cap of 32 less the
2-column gap, so 30 (D6) — and the view clips what it draws into whatever width the plan gives that
column. That relation is written once: `DRAWN_COLUMNS = DRAWN_TEXT + GAP` is a module-private constant of
`reference-sections.ts`, which Rows' own rule reads as `Draws`' cap, and no other file reads it. The text
width is the primary constant and the column's cap follows it, as part 1's `NUMBER_TEXT` and
`NUMBER_WIDTH` relate (`reference-view.ts:93-95`). The builder needs no render width, and the plan stays
in the view.

**Reason.** Part 1's D10's last rule binds: every table line draws in the default foreground, and the
selection style could not hold across an instrument's own SGR. `collapse` alone is not the mechanism —
measured, it turns `\x1b[34m41%\x1b[39m` into ` [34m41% [39m` — but today the only control bytes in
`drawn`'s text are the theme's ESC-introduced styling. `resolveFormat` collapses every variable's text
and every timed piece (`format.ts:651`, `:665`), `parseFormat` collapses literal text (`format.ts:244`,
`:252`), and the bind collapses the label (`instrument-binding.ts:444`). So for every input today the
strip alone leaves plain text. `plainText` after it keeps Rows' guarantee true by the builder's own
construction rather than by a private property of `resolveFormat`, and the order is forced because the
helper first would turn an ESC into a space and expose the sequence's own bytes. The fixed width keeps
the builder free of geometry, which is what lets `reference-sections.ts` own every width; a bar's length
in Rows is therefore the column's or the constant's, never the footer's, which ruling 10 accepted. One render at one width also means that
wherever the plan gives `Draws` less than its widest — below a render of 117 on a page whose longest
written name is 17 (D6's table), the 76-column minimum among them — a filling value's tail clips: there
the context bar reads `Context:…`. Ruling 10 accepted that too.

**Rejected.** Passing the render width through the seam, which would move each section's column plan into
the builders and make the view depend on them for its own geometry. The plan's facts are read from the
lines the builder returns, so the view cannot know `Draws`' width before it asks for the content, unless
the builder computes the plan, which is the coupling this section rejects. A second strip helper written
for the overlay, which would duplicate a published function whose behaviour is recorded once in Context.
Drawing the value styled and letting the composer's reset close it, which still sends colour codes and
still cannot hold the selection style.

### D6. Rows' columns and the plan, as numbers

**Decision.** Rows is one table with one column header. The columns, in drawing order, with the header
each draws:

| Column | Header | Sizing | Gives way |
|---|---|---|---|
| the instrument as written | `Instrument` | its longest name as written, plus the gap | last |
| whose it is, or why it renders the blank instrument | `From` | its floor, then up to 50 before the others grow, then whatever is left | third |
| what it draws now | `Draws` | `DRAWN_TEXT` = 30 plus the gap, so capped at `DRAWN_COLUMNS` = 32; its floor is `visibleWidth(NOT_DRAWN)` + `GAP` | second |
| its format | `Format` | capped at 24 | first |

The rule (`SECTIONS.rows`'s own plan), with `inner = max(0, render − 4)`, `shared = max(0, inner − 2)`
(every table line carries a 2-column gutter, part 1's D2), widths counted with each column's gap:

1. `Instrument = min(shared, max(12, longestWrittenName + 2))`; `a = shared − Instrument`.
2. Which columns show is decided by `a` alone, against three named floors: from `FROM_FLOOR + DRAWS_FLOOR
   + FORMAT_FLOOR` up, all four show at those floors; from `FROM_FLOOR + DRAWS_FLOOR` to one below that,
   `From` and `Draws` show at theirs; from `FROM_FLOOR` to one below that, `From` alone shows, at `a`;
   and below `FROM_FLOOR` nothing shows. `DRAWS_FLOOR` is `visibleWidth(NOT_DRAWN) + GAP`, the mark's own
   width plus the gap, so a change to the mark moves that floor with it. The floors are named constants
   beside `DRAWN_TEXT` in `reference-sections.ts`, and the rule writes the two gates as sums of them,
   never as literals.
3. What `a` holds over those floors goes in the priority the Reason states: to `From` until it is 50,
   then to `Draws` until 32, then to `Format` until 24, then whatever is left back to `From`. Whatever
   remains after that is blank.

So the four columns' gate is 41, the `From`-and-`Draws` gate is 31, and `From`'s floor alone is 20; 106
is the three caps together, past which the spare goes back to `From`. A change to the mark moves
`Draws`' floor and both gates with it, and the table below catches that at 76, where the mark needs all
11 of its floor. Arithmetic from the rule, pinned by tests, for a page whose longest written name is 17
columns (`taiknrUsageInTurn`):

| Render | `Instrument` | `From` | `Draws` | `Format` |
|---|---|---|---|---|
| 131 | 19 | 50 | 32 | 24 |
| 120 | 19 | 50 | 32 | 13 |
| 117 | 19 | 50 | 32 | 10 |
| 108 | 19 | 50 | 23 | 10 |
| 96 | 19 | 50 | 11 | 10 |
| 90 | 19 | 44 | 11 | 10 |
| 76 | 19 | 30 | 11 | 10 |
| 66 | 19 | 20 | 11 | 10 |
| 65 | 19 | 29 | 11 | — |
| 62 | 19 | 26 | 11 | — |
| 52 | 19 | 27 | — | — |
| 44 | 19 | — | — | — |

The facts the plan may read are the tab's own: the longest first-column text, which is the name as
written on every ordinary page (D1's `SectionFacts`), and the four headers. Neither the value nor the
reason nor the format in force ever reaches it, and no column is sized from a format: `Format`'s cap of
24 and `Draws`' cap, `DRAWN_COLUMNS`, are literals.

**Reason.** Ruling 15 requires one header, `Instrument`'s giving way last because it is the text `c` and
`enter` copy, and widths from fixed facts only, because the overlay redraws every frame and a width read
from a live value would move a column while the user reads. The give-way order is R1's purpose: a
narrow terminal first loses the format, then the value, then the reason, and never the name.
`From`'s 20 is part 1's `Meaning` minimum, about three words, and holds `Jefferson ships it` whole;
`Draws`' floor is the mark's own width plus the gap, so it holds `not drawn` whole, and `Format`'s 10 is
its header plus four characters. `From` takes the spare first because it carries the sentence R1 exists
for, and 50 holds those sentences whole for the names users write: `"taiknr.recallRunning" is not a known
instrument` is 48 columns of text, and the pending sentence `"model" names taiknr, which has not
registered` is 46. That is also part 1's rule in D2, where `Shows` fills to its cap before `Meaning`
grows: a higher-priority column fills before a lower-ranked one starts. At the overlay's 76-column
minimum all four columns show; a reason shows whole from a render of 96, where `From` reaches 50; from a
render of 66 through 117 the format has 10 columns, so one of 10 columns or fewer shows whole and a
longer one clips to 9 and `…`, and it grows from 118.

**Rejected.** Sizing `From` or `Draws` from their own text, which is what changes live. A `Draws` column
that takes the remainder, which would let a 200-column bar starve the reason. Growing `Format` and
`Draws` before `From`, which kept `From` at 18 text columns from a render of 66 to 101, where the reason
showed only the quoted name. Dropping `Format` last, which would spend the narrowest widths on the
shortest-lived question.

### D7. Where the footer draws something else, the line says so and shows what the footer draws

**Decision.**

- A placement the footer draws with the blank instrument in place of the one it names — unknown, pending
  or refused — carries the rule's outcome in `From` and the blank instrument's placeholder in `Draws`,
  clipped, because that is what the footer draws for it. The read needs no special case: the placement's
  holder holds the fallback instrument, so `drawn` on it answers the placeholder (`configuration.ts:770`).
- A placement past its row's tenth carries the rule's outcome in `From`, the mark `NOT_DRAWN` in
  `Draws` — exported by `reference-sections.ts` and imported by `reference-rows.ts` — and no format. No
  instrument is called for it. `not drawn` is the read's mark and not a value: it comes from the
  placement having no holder, so it shows with or without a live sample.
- `Format` carries a format only where the named instrument is drawing, which is to say where the
  outcome is a source and the placement has a holder. For every other line it is blank.
- An instrument that resolves always says whose it is and carries no outcome, whatever it draws now:
  `spacer`'s empty text, `blank` placed on purpose, an empty render, a draw the containment left empty,
  which keeps its top level's format (`michael-council-rulings.md`, ruling 5).
- With no live sample no line draws a value and no `drawn` is called, and `From` still answers, because
  the rule reads the registry and the read, not the sample; a line past its row's tenth still carries
  `not drawn`. A line whose outcome is a source and which the footer draws carries its top level's
  written format — the file's text for the top level, or the declaration's or definition's default where
  the file writes none — read from the binding's static member, because that string is configuration and
  not a reading (D4).

**Reason.** Ruling 5's answer to R1: the user asks why the footer shows `Lorem ipsum…` where their
instrument should be, and a blank value column would make Rows disagree with the footer it explains.
Ruling 12's answer for the tenth: a line that calls an instrument the footer never draws would run
provider code and record faults for something nobody sees.

**Rejected.** Showing nothing in `Draws` for the fallback, which hides the very thing the user is asking
about. Showing the fallback's placeholder format in `Format`, which answers a question about an
instrument that is not drawing. Marking a past-the-tenth line by leaving `Draws` empty, which reads as an
instrument that draws nothing rather than one that is not drawn.

### D8. Instruments' columns and the plan, as numbers

**Decision.** Instruments is one table per source with one column header. The columns, and the header
each draws:

| Column | Header | Sizing | Gives way |
|---|---|---|---|
| the name a row writes for the instrument | `Instrument` | its longest displayed name, plus the gap | last |
| the default label its declaration gives | `Label` | capped at 24 | first |
| the format it draws with | `Format` | the remainder, at least 20 | second |

The rule (`SECTIONS.instruments`'s own plan), widths counted with each column's gap:

1. `Instrument = min(shared, max(12, longestName + 2))`; `a = shared − Instrument`.
2. When `a ≥ 28`, `Label = min(24, a − 20)` and `Format = a − Label`; otherwise `Label = 0`.
3. When `a < 28` and `a ≥ 20`, `Format = a`; when `a < 20`, `Format = 0`. Whatever is left over is
   blank.

Arithmetic from the rule, for Jefferson's tab at the longest bare shipped name, which is `thinking`, 8
columns:

| Render | `Instrument` | `Label` | `Format` |
|---|---|---|---|
| 120 | 12 | 24 | 78 |
| 76 | 12 | 24 | 34 |
| 46 | 12 | 8 | 20 |
| 45 | 12 | — | 27 |
| 38 | 12 | — | 20 |
| 37 | 12 | — | — |

`Label` gives way first because a definition never carries a label, and a label describes an instrument
rather than naming it: the name is what a line copies, and the format is what an author writes. `Format`
gives way before the name, and the name gives way last because it is what a line copies.

**Reason.** R2 asks for an instruments reference, and part 1's D2 pattern answers it: the name is the
copyable fact, the label describes it, the format tells an author how it draws. `Format`'s 20 holds a
formula's parts (`$name|form`); `Label`'s 24 holds a short description; at 76 both show beside the name.
A format wider than its column clips with `…`, which is the accepted consequence of fixed facts (R4,
part 1's D2), and `blank`'s own placeholder format is one such case.

**Rejected.** A fourth column for the instrument's `fills` or its offered keys, which no ruling asks for
and which the contract does not expose as a list per line. Ordering `SHIPPED`'s declarations under
headings, which would infer a grouping the declarations do not carry (R8).

### D9. A line's identity, apart from what it copies

**Decision.** `ReferenceLine` carries three strings and one list:

- `id` — the line's identity, unique within its tab, which the highlight holds;
- `name` — the text `enter` and `c` copy, exactly as the section's requirement names it;
- `shownName` — that text as the copy confirmation draws it, which is `plainText(name) ?? ""`. Each
  builder fills it beside `name`; in Variables it equals `name`, because a registered name holds no
  control character, and the builder fills it the same way. A row's spelling and a definition's key are
  any non-empty string, so a raw newline in one would draw one line more than the table's row budget
  (measured: 13 terminal lines for 12);
- `texts: readonly string[]` — one text per header of its section's entry, in header order. It replaces
  the four named fields part 1 gave a line (`variable`, `shows`, `number` and `meaning`), so a fourth
  section adds no field to a line and no view code to draw it. Every part 1 column is left-aligned, so
  the list needs nothing else, and it is called `texts`, never `cells`, because in this code a cell holds
  an instrument (`AGENTS.md`, Words). One rule fills it: every text a builder takes from the file or from
  a provider goes through `plainText` (part 1's D9 helper, now `format.ts`'s), while a value a placement
  drew goes through D5's strip and then the same `plainText`. So in Instruments and in Rows `texts[0]` is
  the line's `shownName`, which gives the column and the copy confirmation one string, and Rows' `From`
  text is `plainText(outcome.text) ?? ""`, a source sentence passing through unchanged because a builder
  wrote the words.

The view, on `enter` or `c`, takes the highlighted line's `name` and `shownName` together: `startCopy` and
the one waiting slot hold the pair, the clipboard receives `name` as written, and `finishCopy` draws
`copied <shownName>`, so a copy that settles after the line has gone still names the text it copied.

The builder fills `id` from the section's own facts: in Variables and Instruments the copy text, which is
unique within a tab; in Rows the placement's coordinates, `"<row>:<position>"`, so the two `spacer`s Joel's
row 3 places are two lines the highlight can reach. The Variables builder fills `texts` as
`[variable, shows, number, meaning]`, which is what those four per-column builders already produce. The
view compares `id`, and falls back to the first selectable line when that identity is gone.
`reference-lines.ts`'s comment on `name` is revised to say it is what a copy carries, and the identity is
`id`.

**Reason.** Lines are rebuilt every frame, so the highlight must be held by something, and a name is not
unique: measured on part 1's view, `gitSkip, spacer, spacer, context` freezes the highlight on the first
`spacer` and `context` is unreachable (`michael-orientation.md` trap 4), and one instrument placed twice
is ordinary. Ruling 14 writes the requirement as behaviour and leaves the identity to this design.

**Rejected.** A line's position in the drawn list as its identity, which moves when a source registers or
a reason changes. A separate identity record in the view, which would put the builder's facts in the
view's hands for nothing.

### D10. Each section remembers its tab and its highlight

**Decision.** The view holds one record per section: `{ source: string | undefined; highlight: string | undefined }`, and a section never visited holds both as `undefined`. The builder then answers its first source, and the view falls back to the first selectable line (`reference-view.ts:282`).
The section it is drawing is the one it was last asked for; pressing a section's letter switches to it
and resets the scroll offset to the top, as a tab change does (`reference-view.ts:223-232`), and
empties the last frame's navigation state (the source names and the selectable lines `tab`,
`shift+tab`, `j`, `k`, `enter` and `c` read), so until the next frame draws the new section those
keys change nothing. pi-tui handles every key of one input chunk before it renders
(`stdin-buffer.js:333-336`; `tui.js:658-667`), so without this a `tab` pressed with the letter would
step through the previous section's sources. Pressing the letter of the section already open changes
nothing; an uppercase letter does nothing. A section's first
visit opens on its first source and its first selectable line; a later visit restores what it remembered,
its tab and its highlight but not its offset, and the body then scrolls only as far as the restored
highlight needs; if the remembered source or identity is gone, it falls back as part 1's D10 already
falls back. Rows has no sources, so its source is always `undefined`, and that is by construction: the
view writes `content.tab.source` back into the open section's record as part 1 does
(`reference-view.ts:278-279`) and the Rows builder leaves it undefined, so Rows' record holds
`undefined` in that one field, and `selectSource` returns at once because Rows has no source names.

**Reason.** R3 makes the sections a menu bar, and a menu bar that forgets where you were makes a lookup
tool into a sequence of restarts. Part 1's rules for the fallbacks already say what happens when a source
disappears or a line is gone, so this section adds memory, and the reset a tab change already makes, and
nothing else.

**Rejected.** One shared highlight across the sections, which would move the highlight in Variables
because an extension registered while Instruments was open. Remembering the scroll offset per section,
which part 1 ties to the highlighted line and which would need its own rule for a shorter page.

### D11. The menu bar, and the height budget's new numbers

**Decision.** The menu bar is one fixed row, under the art and above the tab strip, reading literally
`v variables · i instruments · r rows`: the open section's entry in the theme's `accent`, the others in
`muted`, as the tab strip draws its own. In the budget's priority it comes directly after the two edges.

The fixed furniture becomes 7 rows — top edge, menu bar, tab strip, source statement, column header,
hints, bottom edge — and part 1's D3 table is restated with it:

| Usable rows | Terminal rows | Lines |
|---|---|---|
| 1 | 2 or 3 | the highlighted line |
| 2 | 4 | the highlighted line, the hints |
| 3 | 5 | two body lines (one of them highlighted), the hints |
| 4 | 6 | top edge, the highlighted line, the hints, bottom edge |
| 5 | 7 | the 4-row layout plus the menu bar |
| 6 | 8 | the 5-row layout plus the tab strip |
| 7 | 9 | the 6-row layout plus the source statement |
| 8 | 10 | the 7-row layout plus the column header: 7 furniture rows and 1 body line |
| 9 to 20 | 11 to 22 | the furniture and (usable − 7) body lines |
| 21 or more | 23 or more | the furniture, the art, and (usable − 13) body lines |

- The body's floor stays 8 lines, so the art's threshold is 7 + 6 + 8 = 21 usable rows, which is 23
  terminal rows: one more than part 1's 22.
- The smallest framed height stays 4 usable rows, which is 6 terminal rows.
- `rows()` answering `undefined` is read as 9 usable rows — the furniture and two body lines, never the
  art on a guess — so the no-height count moves from 8 lines to 9 in both tests that pin it, E6's
  no-height case (`tests/jefferson.test.ts:266`) and V25's undefined-or-0 loop
  (`tests/reference-view.test.ts:666`). V25's title, '… no height read as eight', becomes '… as nine'.
  Both are stated changed expectations. V3 (`:175`) renders with 8 rows and does not move.
- E6's pins move from `[22, 20, true]` and `[21, 19, false]` to `[23, 21, true]` and `[22, 20, false]`,
  and V25's height table gains the menu bar's row. At 24 terminal rows the art still shows, with 9 body
  lines instead of 10.

**Reason.** R3 puts the letters in the header "like a menu bar", so the row is not optional, and the
budget must count it or the bottom edge is lost on a short terminal. Every number above is arithmetic
from part 1's D3 rule and the 7 fixed rows, not a render, so the two tests that pin heights are stated
changed expectations rather than discoveries at the implementation gate.

**Rejected.** Putting the sections on the tab strip's row, which R3 moves them off and which the measured
93-column hints proved cannot hold them. Folding the menu bar into the frame's top edge, which would
colour text into the gradient. Dropping the source statement's reserved row in Rows to pay for the menu
bar, which moves the body's height between sections.

### D12. The hints literals, one per section

**Decision.** The view picks the literal by the open section's `hasSources`, which is that field's second
reader beside D1's tab strip: `true` draws the first literal and `false` the second. The hints row reads,
literally, in Variables and in Instruments:

`esc close · j k arrows move · enter copy · tab sources` — 54 columns.

In Rows, which has one page and no sources:

`esc close · j k arrows move · enter copy` — 40 columns.

No section's letter appears in either, because the menu bar carries them. A confirmation replaces the
hints row as part 1's D10 has it, drawing the copied line's `shownName` and never its raw `name`. The two
literals are pinned in `tests/reference-view.test.ts`, where part 1's are pinned (`:342`, `:749`).

**Reason.** R3 moves the letters to the header and the requirement forbids them in the hints; measured,
part 1's 68-column hints become 54 without them, and 93 with them, against an inner width of 72 at the
overlay's 76-column minimum (`michael-orientation.md` trap 5). Rows names no source key because `tab` and
`shift+tab` do nothing there, and a hint for an inert key is the one thing a hints row must not do.

**Rejected.** A hints row that names the section letters and clips, which would hide the close key behind
them. One hints literal for all three sections, which would offer `tab sources` in the page that has none.

### D13. Rows' source statement: two rows, five states, and the path's spelling

**Decision.** Rows states where the footer comes from once, on two rows, each clipped by columns and
spanning the inner width with no gutter, because neither is a table line: the tab strip's row carries the
outcome and then the path, and the source statement's row carries the detail beneath. Rows' builder fills
the tab's `lead` with the first row's text, its `sentence` with the second's and its `lines` with the
table's, leaving `sentence` undefined where the table shows `—` (D1), and leaving `source` and `label`
undefined (D10); `lead` is a required `string | undefined`, as `sentence` is, so every builder states it. The literals:

| State | First row | Second row |
|---|---|---|
| no file | `no configuration file · <path>` | `the default row draws` |
| a file read, with rows | `the configuration file · <path>` | — |
| unreadable or unparseable | `could not be read or parsed · <path>` | `the default row draws` |
| rejected | `rejected; the default row draws · <path>` | the reason, verbatim |
| accepted, no rows | `no rows; the default row draws · <path>` | — |

The second row is the reason only for a rejection, which is R1's own wording; the unreadable case uses
the warning's words, which are the constant `UNREADABLE` exported by `configuration.ts` and imported here
rather than written a second time, and keeps no parser message. In the no-file state the path is where
Jefferson would read a file (`configuration.ts:983-984`), which is the one fact a user without a file
needs (R1): `no configuration file · ` is 24 columns and the shortened path is 29, so 53 against the 72
the name and the frame leave, and the fit sentence in the paragraph on the path's spelling holds for all
five states.

**The path's spelling.** A path under the home directory is drawn by pi's own rule for a path under home,
the one `components/variables/path.ts` already copies (`path.ts:8-23`): exported there as
`homeRelative(path: string, home: string | undefined): string`, called by the path variable's `relative`
form and imported by `reference-rows.ts`; any path outside home is drawn as printed. Rows writes
`homeRelative(configuration.path, sample.home)`, taking the home from the sample rather than reading the
home directory itself: `startup.ts` reads no home directory, it hands the data feed a `homedir` function
whose guarded answer is already in every sample as `readings.home`, which is what the path variable's
`relative` form reads (`session-data-feed.ts:16-24`, `:58`). A released sample is the only case a frame
is built without a live one, because the command refuses to open without a sample
(`startup.ts:139-143`), and there `home` is undefined, so the path is drawn as printed. A prefix test
gets the edge wrong where the rule gets it right: `/Users/joelleibowish/x.json` is not under home and is
drawn as printed, while `/Users/joelleibow` is drawn `~`. Joel's agent path is 45 columns as printed and 29
shortened, and the outcome's words plus a 29-column path fit at the overlay's 76-column minimum in all
five states, so the measured 76-column scenario holds: the outcome shows whole and only the reason
clips. The 112-column reason measured in `michael-council-rulings.md` ruling 7 shows whole from a render
of **116 columns**, which is the inner width it needs.

**Reason.** Ruling 7 fixes the two rows and the order — outcome first, so a clip keeps what matters, as
part 1's D10 ordered the extension's sentence. `~` is the one spelling that keeps the outcome and the path
on one row at 76 columns; the path is never copied, so no copy text changes. The 116 is the measured
reason's width plus the frame's four columns.

**Rejected.** One row for all of it, which clips the reason entirely at laptop width. Printing the path
exactly as the warning prints it, which pushes the path off the row in three of the five states at 76
columns. An expander for the clipped reason, which the startup warning's transcript line already answers
(`michael-council-rulings.md`, ruling 7).

### D14. The file's own tab, and the three spellings a line carries

**Decision.** The file's own Instruments tab is held by the source key `jefferson.custom` — mirroring the
prefix the definitions themselves are normalized under — and labelled `Configuration`. Key and label are
kept apart, as part 1's `ReferenceSource` keeps `name` apart from `label`; an extension name is
`[A-Za-z0-9_]+` and never `jefferson`, so no registration can take the key, and `Configuration` is
spellable as an extension name, so the label-collision test is buildable.

A line carries and copies, per source:

- Jefferson's: the bare shipped name, `model`;
- the file's: the bare definition key, `pomodoro`;
- an extension's: `<ext>.<name>`, `taiknr.recallRunning`.

`jefferson.default.` and `jefferson.custom.` are never shown and never copied, and the spelling is
computed in `registration.ts`, where `normalizeName` already owns the reverse direction — no builder
splits a name at its dot. The file's own tab reads its definitions from the read that installed the
footer, never from the registry, and a label column is blank for a definition; the tab shows and copies
each definition's bare `key`, which D2's `Definition` carries beside the full `name` the read keys it by.

Jefferson's tab label and each extension's come from that file too, from its exported `sourceLabel`,
which this builder and the Variables builder both call. The file tab's key `jefferson.custom` and its
label `Configuration` stay in `reference-instruments.ts`, their one reader.

`registration.ts`'s one store becomes `Map<string, { readonly extension: string; readonly declaration:
InstrumentDeclaration }>`, keyed by full name: `accept` records the extension it was called with beside
each declaration, `instrument(name)` keeps its signature and answers `.declaration`, and two new
`Registry` members read the same map.

- `instrumentSets(): readonly InstrumentSet[]` answers, per registered extension in first-registration
  order (Jefferson's first, because its payload is the first registration), an `InstrumentSet` of
  `{ readonly extension: string; readonly instruments: readonly ListedInstrument[] }`, where a
  `ListedInstrument` is `{ readonly spelling: string; readonly declaration: InstrumentDeclaration }`.
  The extensions come in the order they first registered, which is the order of `registered` and
  therefore `variableSets()`'s order; an extension with no declarations gets no set; and `spelling`
  comes from `writtenName(full: string): string`, the reverse of `normalizeName`, exported from that file
  beside it: it answers the part after `jefferson.default.` for a shipped name and the name itself
  otherwise, so `normalizeName(writtenName(full)) === full`, and a listed line has
  `normalizeName(spelling) === declaration.name`. Its two readers are this listing's `spelling` and the
  read's default row (D2). The builder reads each default label and default format off `declaration`;
  neither is copied.
- `instrumentExtension(name: string): string | undefined` answers the extension recorded for a full name,
  read from the same entry `instrument()` reads.

So `instrument()` and the listing are two reads of one store, a name `instrumentExtension()` answers is
listed under exactly one extension, and D3's branches are exhaustive by that structure rather than by a
claim. `clearProvided` is unchanged, dropping a provider's entries as it does today.

Neither `lead` nor `sentence` is set on any Instruments tab — Jefferson's, the file's or an extension's
— so the tab strip's row draws the sources' labels there, as in Variables (D1), and the row beneath
draws blank, as Jefferson's Variables tab's already does. An extension's tab would gain nothing from a
sentence: its label already names the source and the `Instrument` column already shows the
`<ext>.<name>` spelling, so a sentence would say it twice. Variables keeps part 1's `sentence` — the
extension's own words, and none on Jefferson's tab — with `lead` undefined.

**Reason.** Ruling 18's three spellings, ruling 20's order, and ruling 21's key. The order is the one
`variableSets()` already uses, so "in registration order" means one thing in both sections. The two
orders can genuinely differ — an extension that registers variables only, then a second that registers an
instrument, then the first again — which is why the read names the order it means.

**Rejected.** Holding the file's tab by its label, which an extension named `Configuration` could shadow.
Showing the full registered name for a shipped instrument, which no user writes and no warning prints. A
sentence on an extension's Instruments tab, which nothing asks for.

### D15. The command's description, and where each piece of text lands

**Decision.** `startup.ts`'s description reads, literally:

`Show the footer's variables, instruments and rows, over the transcript`

and a test asserts it, which is a new assertion: no test reads a command's description today. Every other
string is one home: the outcome sentences in `placement.ts`, the source statement's words in
`reference-rows.ts`, the hints in the view, the column headers in `reference-sections.ts`, the
unreadable phrase in `configuration.ts` as the exported `UNREADABLE`, the read's not-drawn mark in
`reference-sections.ts` as the exported `NOT_DRAWN`, the sections' letters and labels in the same file's
`SECTIONS` record, the `Row ` heading prefix, which `reference-rows.ts` writes once as one
constant and draws as `Row <N>`, and Jefferson's tab label in `registration.ts` behind its exported
`sourceLabel`.

**Reason.** The old description says the command shows every variable and what each one shows now, which
this change makes false (`michael-orientation.md` trap 17), and ruling 16 leaves the description as code
that a test pins.

**Rejected.** Describing the overlay's keys in the description, which the overlay's own hints already do.

### D16. The two ADRs

**Decision.** Two ADRs, both written in the docs pass:

- `docs/adr/0034-the-reference-is-a-list-of-sections.md` — that the reference's sections are data, each
  with one entry carrying its letter, label, sources flag, column headers and its own width rule, and one
  builder of its own, so a new section is an entry and a builder rather than a new view.
- `docs/adr/0035-a-placements-facts-stay-off-the-footer-s-row.md` — that the facts the reference shows
  about a placement live in the configuration read's own result, and the footer's row type keeps only what
  it needs to draw, even though the reference is now a consumer that knows a placement's name.

The numbers follow part 1's `0033`; the docs pass confirms both, as part 1's does.

**Reason.** Each is a choice between alternatives with a reason a later reader will not recover from the
living specs, which state behaviour and not structure: the section record's alternative is a view per
section, and the row type's is a cell that knows its own name. The other decisions need no ADR — the
outcome rule's behaviour is a living requirement, the value's plainness is part 1's D10 and a
requirement, and ADR 0009 already states where the builders sit — and an ADR restating one of those would
give one fact a second home.

**Rejected.** One ADR covering both, which would break one decision per file. An ADR for the binding's
no-expiry read, whose constraints are already two living requirements (`instrument-registration`'s
boundary requirements and part 1's "The overlay leaves the store's readings alone") and whose shape is
the binding's own code.

## Risks / Trade-offs

| Concrete case | Mitigation |
|---|---|
| A provider's `defaultLabel` carries an OSC 52 sequence: the terminal interprets it while the Instruments tab draws. | The builder collapses and trims every label, key and format from a provider or the file before the view sees it, through part 1's one `plainText` helper, never a second one (ruling 6, and `format.ts`, which now holds it beside `collapse`). |
| A later change stops `resolveFormat` collapsing a variable's text, and a raw C1 CSI reaches `drawn`'s text, which `stripTerminalSequences` leaves in place. | `plainText` runs after the strip (D5), so the line stays plain whatever `resolveFormat` does. No input reaches that case today, so `tests/reference-content.test.ts` pins the observable (no escape byte, one line) and no test is written for the step on its own. |
| A row places one instrument twice: `j` freezes on the first line and the second is unreachable. | The highlight is held by the placement's coordinates in Rows and by the copy text elsewhere (D9), and a view test walks two identical names. |
| An extension registers while Rows is open, changing a line's outcome: a column reflows under the reader. | Widths come from the tab's fixed facts only (D6); the reason takes the width the plan gives it and clips. |
| Rows builds every placement's value on every frame: about one extra pass over the footer's instruments per frame while the section is open. | Accepted: the footer already renders every placement on every frame, and a cache is what part 1's D10 forbids. Only while Rows is the open section, and then for every placement with a holder on the page, whether or not it is scrolled into view; a placement past its row's tenth asks for nothing. |
| A placement past its row's tenth names a provider's variable whose resolver throws: the overlay records a fault for an instrument nobody sees. | Such a line is never bound and never read, so no provider code runs and no fault is recorded (D7, ruling 12). |
| A definition's format names a variable its extension does not publish, or two composed variables one of them a provider's: the file would fail whole and the user lose every row. | `settingsFor` refuses that instrument alone on the `instrument` channel, judged at the read or at the late join; Rows carries the refusal's sentence and the specs' third refusal scenario covers it (D3). A definition whose extension never registers is never refused: it stays pending, so no row is lost. |
| The startup warning's text drifts while its sentences move into the rule. | The warning's text stays pinned in `tests/configuration.test.ts`, where a new mixed warning joins the accepted-file pins before the extraction and after it, and `tests/placement.test.ts` pins the rule's outcomes, sentences and completion predicates (ruling 4). |
| Something throws while Rows builds or draws, and the user needs to know which failure they are looking at. | A provider's throw shows the fault ledger's existing sentences (D4). A refusal shows its sentence once in the transcript, and on its line while Rows is open (D3). An exception from Jefferson's own builder or view code is not caught, which is part 1's council ruling for the view's render, because a catch-all would hide a defect the tests must catch. |
| With no live sample, Rows asks a provided instrument to draw and its fields read as empty, not unknown. | The builder calls no `drawn` when `sampledAt` is undefined, as part 1's builder already does, so no line draws a value, a line past its row's tenth keeps `not drawn`, a line the footer draws carries its top level's written format, and `From` still answers (D7). |
| A terminal of 22 rows with the menu bar: the art cannot show with 8 body lines. | The art is left out whole below 23 terminal rows (D11); the hints and the highlighted line stay, and the look is on Joel's live-check list. |
| `terminal.rows` is undefined and the menu bar's row is forgotten: a line count of 8 draws one line too few. | The undefined case is 9 usable rows (D11), and both tests that pinned 8 lines before pin 9. |
| An Instruments tab is offered for an extension that registered `instruments: []`. | The read lists only declarations, so such an extension gets no tab; both known providers register an empty list today, so only a test proves the tab. |
| Two extensions' registration orders differ from their first instruments' registration order. | The read names first-registration order, and a test separates the two orders (D14, ruling 20). |
| A path longer than the statement's row at 76 columns. | The outcome is drawn first, so a clip keeps it, and the path is shortened for the home case by pi's own rule, which `components/variables/path.ts` holds once as `homeRelative` (D13); that home case is the only one the measured numbers fit. |
| A pad after a value that ended in an open style. | The escape sequences are stripped before the value is drawn (D5), and the pad is computed from the clipped text with `visibleWidth`, after a reset, as part 1's D2 has it. |
| Any edit to a part 1 requirement after `3a0cc31` is overwritten by this change's MODIFIED block at archive, because a MODIFIED block replaces the whole requirement. | Ruling 24's two steps: carried in the same series of commits, and diffed against part 1's delta by the conductor after the docs pass and before this change archives, which also dry-runs the archive order in a scratch copy (Migration Plan). |

## Migration Plan

No data migration, no configuration change, no published path removed, and no dependency. The package
keeps `exports["./instruments"]` at its source path and ships `extensions/` whole, so the new files pack
with no edit to `package.json`.

**1. Build on the stack.** This change is branch `reference-instruments-and-rows`, off `reference-overlay`
at `3a0cc31` (R6). Part 3 branches from this change. Nothing in part 1 depends on either.

**2. Keep the MODIFIED blocks true while building.** Any edit, on any branch after `3a0cc31`, to a part 1
requirement this change modifies is carried into this change's matching MODIFIED block in the same series
of commits. Part 1's delta is not edited: a `## RENAMED Requirements` block carries the singular-to-plural
title change inside this change, the MODIFIED block sits under the plural title, and a MODIFIED block is
matched by its header (ruling 25's consequence; ruling 24).

**3. Implementation gate.** `pnpm typecheck` and `pnpm test` green, and
`openspec validate reference-instruments-and-rows --strict` green, before Michael's approval. Until part 1
archives, that validation is valid with INFO lines saying archive would refuse; that is the expected
state, because part 1 archives first.

**4. The docs pass, on the same branch.** `README.md`, `docs/instruments.md` and `ARCHITECTURE.md` gain the
two sections and the read's new facts; the two ADRs (D16) are written; `AGENTS.md` gains the one
convention a contributor can get wrong — adding a section is one entry in the section record and one
builder — if the docs pass's own pass finds it belongs there rather than in `ARCHITECTURE.md`'s shape.

**5. The final check before archive, after the docs pass.** The conductor runs this check after the docs
pass and before step 7's archive; it is not a coder task, and `tasks.md` carries no task for it. The
conductor diffs every MODIFIED block's text and scenarios against part 1's delta as it then stands
(ruling 24), then runs the archive order in a `mktemp -d` copy of branch 1 holding all three changes. Each of these four steps must exit 0 there, in
this order:

1. `openspec archive reference-overlay --yes`
2. `openspec validate reference-instruments-and-rows --strict`
3. `openspec archive reference-instruments-and-rows --yes`
4. `openspec validate --specs --strict`

A header mismatch and a strict over-500-character warning on a MODIFIED block show only once part 1 is
archived, both of them measured, so nothing short of the archive order catches them. Running the order
there is also what catches a fix Joel's live check lands on branch 1 with all three changes present.

**6. Joel's live check, on branch 1.** Part 1's task 7.3's one check of the combined release, watching for
the menu bar and its accent and muted words; the art showing from 23 terminal rows; Rows' statement with
no file and with a rejected file; Rows' values moving while a turn streams; the file's own Instruments tab;
and a page whose eleventh instrument is marked as not drawn.

**7. Archive on branch 1, in the order 1, 2, 3**, after the live check, with
`openspec archive <change> --yes`.

**8. Merge and release.** Part 3 merges into part 2, part 2 into part 1, and one pull request takes
branch 1 to `main`: one release with all three (R6). Nothing in this change edits the version or `files`.

**Rollback.** Revert the merge commit on `main`. Nothing is installed, no state is written, no
configuration key exists, no published path is removed and no data changes shape, so a revert restores the
previous behaviour whole: `/jefferson` draws its one section again, `i` and `r` do nothing, the read's new
fields stop being read, and the archive commit — which moved the deltas into the living specs — reverts
with the same commit. A provider needs no change, because the published contract and every registered name
are untouched. Reverting part 2 while part 3 sits on top is not a supported step: part 3 branches from it
and is reverted with it, and all three revert together.

**Post-merge hand-offs.**

- Nothing else waits on the merge. The living specs move at the archive, which happens on branch 1 before
  the pull request, and the two ADRs land in the docs pass before it.
- Joel's own configuration file is read and never written by this change
  (`michael-orientation.md` §2).

## Open Questions

None. Every question the council left the design is answered above with its reason: the mechanism that
removes a value's styling and the width it renders at (D5), the mechanism's export across the pi range
(recorded once in Context), each column's numbers and give-way order (D6,
D8), the file tab's key and label (D14), the two heights and the hints literals (D11, D12), the statement's
words and the width at which the reason shows whole (D13), a line's identity (D9), where the outcome rule
lives (D3), and whether a definition can be refused alone (D3, and `specs/`'s third refusal scenario).
The two documentation questions belong to the docs pass: the ADR numbers follow part 1's `0033` and are
confirmed there, as part 1's own ADR number was.
