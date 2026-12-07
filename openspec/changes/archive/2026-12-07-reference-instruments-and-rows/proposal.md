# Proposal

## Why

The reference is an overlay with one section, Variables. Joel asked for the other two views of the
footer a reader cannot otherwise get: Rows, "a bit of a guide for 'why you see that there and where
it's coming from'", and "an instruments reference" (`owner-rulings.md` R1, R2). The sections, the
frame and the table ship as one release, so the two views are asked for now (`owner-rulings.md`
R6).

## What Changes

Each bullet names the requirement that states it, in `specs/`.

- The header gains a menu bar carrying the sections with their letters, `v`, `i` and `r` (R3).
  `reference-overlay`'s "The header shows the sections with their letters".
- Instruments on `i` and Rows on `r` become sections of their own, and the overlay still opens on
  Variables (R3). "A section is chosen by a letter key", "Each section remembers its tab and its
  highlight".
- Instruments is one table per source, and a line carries the name a row writes for the instrument,
  the default label its declaration gives and the default format it draws with (R2, R3). "Each
  Instruments tab is one table per source".
- An Instruments tab exists for each source that provided instruments, in one stated order, and the
  file's own tab is held by a key no registration can take (R3, R4). "Instruments' tabs are the
  sources that provided instruments, in order", "The file's tab is held by a key no registration can
  take".
- The file's own tab lists what the file that installed the footer defines, read from that read and
  never from the registry, and a file that is absent, unreadable or rejected has no such tab (ADR
  0026, R4). "The file's own tab lists the file's own definitions".
- Rows is one page, one heading line per footer row and one selectable line for every instrument that
  row writes, carrying the format of the state in force (R1). "Rows lists each footer row and the
  instruments it places", "A Rows line carries the format in force".
- Each line says whose the instrument is or, where the footer draws the blank instrument in its
  place, why: in the words the startup warning uses for that placement, or in the refusal's own words
  where the file's settings for it were refused, one rule deciding the outcome for the warning and
  Rows alike (R1). "One rule decides what a placement says", "An instrument in Rows says whose it is,
  or why it renders the blank instrument".
- Rows states where the footer comes from once, on two rows: the outcome and the path, then the
  reason (R1). "Rows states where the footer comes from, once".
- Rows shows what each placed instrument draws now, live, as plain text in the default foreground,
  and shows the blank instrument's placeholder where a placement names nothing the footer can draw
  (R13). "Rows shows what each placed instrument draws now", "Rows' columns and their widths come
  from its fixed facts".
- An instrument a row writes past the tenth is listed and marked as not drawn, and Rows calls no
  instrument for it (`michael-orientation.md` trap 15). "An instrument past the tenth is listed and
  marked as not drawn".
- The tab strip, the highlight and copy follow the open section: each section's sources are read on
  every frame, a highlight is held by an identity unique within its tab so one name placed twice is
  still two lines, and every section copies the text its own requirement names (R3, R5, R9). "The
  tab strip is read every frame, and the tab follows its source's name", "The highlighted line is
  marked as pi's select list marks its own", "Enter or c copies the highlighted line's name".
- Rows' live value reaches neither the store's expiry nor its commit, and drawing an instrument whose
  formats name a provider's variable is contained as the footer's render is, whoever declared the
  instrument (`instrument-registration`, "The boundary follows the variable" and "A provider
  variable's fault is reported for the variable"). "The overlay leaves the store's readings alone",
  "A provided instrument Rows draws is contained".
- Every string from a provider or from the file that the two sections draw is collapsed and trimmed,
  as a variable's group and a meaning already are (part 1's design D9). "A provider's or the file's
  text is drawn as plain, single-line text".
- The two part 1 rules the sections extend are modified in place: the columns' fixed-facts rule keeps
  Variables' four columns and its give-way order, and liveness covers every line the overlay draws
  (R6, R13). "The columns and their widths come from fixed facts", "The values update while the
  overlay is open".
- The height budget gains the menu bar's row, so the wordmark's threshold moves with it
  (`michael-orientation.md` trap 6). "The keys and the highlighted line stay in view", "The wordmark
  shows only when the rows can hold it".
- Each section's content builder sits with the reference's own, directly under
  `extensions/jefferson/`, and `components/reference/` stays out of the configuration and
  `format.ts` (`michael-orientation.md` §5 open 14). `extension-source-layout`'s "The reference's
  content builders sit directly under extensions/jefferson/".
- The no-states-column rule is narrowed to the Variables tables, because what Rows shows of an
  instrument is not a column for `active` and `inactive` (`michael-orientation.md` trap 10).
  `statusline`'s "The Shows column is the variable's own text".
- Docs: `README.md`, `docs/instruments.md` and `ARCHITECTURE.md` gain the two sections, in the docs
  pass after the implementation is approved.

### Not this change

- The `m` section, Modifiers: a fourth section with a builder and columns of its own, which the
  section machinery must take by adding one entry (`owner-rulings.md` R6).
- A live preview of each instrument, a one-line meaning per instrument, and any statement about a
  project file skipped because the project is not trusted (`michael-orientation.md` §4).
- Any new configuration key, and any change to a warning, to the footer, to the store or to the
  registered names (`michael-orientation.md` §2).
- An expander for a clipped reason, or any change to copy's timing: the startup warning prints the
  whole reason in the transcript, and part 1 settles when a confirmation shows (`council.md`,
  ruling 23).
- taiknr, or any other provider repository, and its own report (`owner-rulings.md` R1).

## Capabilities

### New Capabilities

None. Every capability this change touches already exists: `reference-overlay` is the reference's
own, and the other two are living specs.

### Modified Capabilities

- `reference-overlay`: eleven requirements change — the section keys, the tab strip, the highlight,
  copy, the store's readings, the values' liveness, the columns' fixed facts, the height budget, the
  wordmark's threshold, an extension's Variables tab and a provider variable's containment in
  Variables — and sixteen are added for the menu bar, each section's memory, the two new sections,
  their sources, their lines, the rule behind their reasons and the plain text the sections draw.
- `statusline`: "The Shows column is the variable's own text" is narrowed to the Variables tables,
  so no other section's column is read as a column for the two states.
- `extension-source-layout`: "The reference's content builders sit directly under
  extensions/jefferson/" is renamed to the plural and modified: it names the reference's builders, and
  names the configuration among what `components/reference/` may not import.

## Impact

- **Changed:** `configuration.ts`, whose read's result gains each placement's static facts with the
  entries past each row's tenth included, each pending entry's full name beside its spelling, the
  definitions in force, the file's state with its one reason and each refused name's own part
  (`council.md`, rulings 2, 4, 8 and 12).
- **Changed:** `registration.ts`, whose one store gains the extension that registered each
  declaration, and which gains two reads of it — `instrumentSets()`, listing each extension's
  declarations in the order the extensions first registered (ruling 20), and `instrumentExtension()`,
  answering a declaration's extension by its full name — beside the one home of Jefferson's tab
  label, `sourceLabel`, which both content builders call, and the one rule for the spelling a row
  writes for a full name, `writtenName`, which the listing and the read's default row both call.
- **Changed:** `components/instruments/instrument-binding.ts`, whose new read gives Rows the value
  and the format in force, read from the chosen state's `Parsed`, whose new static member gives it the
  top level's written format with no sample read and no provider call, which forwards no expiry and is
  wrapped by the containment as `render` and `fills` are (rulings 1, 9, 10 and 19).
- **Changed:** `startup.ts`, which calls the rule's two completion predicates and hands the accepted
  file's warning composer the lists they filter, calls the file-state warning's composer where it
  reads a warning today, builds the content function over the read it installs, and stops describing
  the command as variables alone (rulings 4 and 16).
- **Changed:** `format.ts`, which gains part 1's `plainText` helper, moved there from the reference's
  content builders rather than copied, so a builder need not import the file that imports it, and whose
  `Parsed` gains `written`, the text it was parsed from, so each state's written format travels with
  its parse.
- **Changed:** `components/variables/path.ts`, whose home-relative rule (pi's, copied) is exported once
  as `homeRelative`, so Rows writes a path the way the path variable does, with no second copy of the
  rule.
- **Changed:** the reference's content builders and the overlay view's line types and state —
  sections, the menu bar, and a line's identity apart from what it copies.
- **Changed, tests:** `tests/configuration.test.ts`, `tests/registration.test.ts` and
  `tests/instrument.test.ts` for the files above, and `tests/footer-setup.test.ts`, whose
  `Configuration.warning` assertions move to the file-state warning's composer or to the read's file
  state with each literal unchanged; `tests/instrument.test.ts` also proves the top level's format is
  read with no sample and no provider call; `tests/jefferson.test.ts` (the export pin, the import
  rule, and the E6 height numbers as stated changed expectations) and
  `tests/reference-view.test.ts` (the hints literal, the section keys, the V25 height table and the
  height thresholds), with the no-height count, 8 lines to 9, stated changed in E6 and in V25;
  `tests/reference-content.test.ts`; `tests/configuration-source.ts`, exporting the shared
  `readThroughSource` fixture for file-backed reads; `tests/wordmark.test.ts`, whose `header()` tab
  literal gains `lead: undefined` with assertions unchanged.
- **Added, tests:** the assertion that the command's description is the new text the design writes;
  no test reads a command's description today, so this is a new assertion and not a changed
  expectation (ruling 11).
- **Added, and not by this proposal:** which files the change adds, source and tests alike, is the
  design's to state, in its New files table, with their export-pin entries and imports.
- **Read and unchanged:** the configuration surface, every warning's text, the footer, the store's
  timing, the published contract and the registered names (`michael-orientation.md` §2).
- **Dependencies:** none added.

## Settled, and what the design still names

`michael-orientation.md` §5 lists fifteen open points. The ones a user can see were the council's,
and `council.md` records Michael's ruling on each; `specs/` states them, so they are not settled
quietly here and are not restated:

- Rows reads a placed instrument's live value without reaching the store (open 4): rulings 1 and 9.
- A line's identity apart from what it copies (open 2): ruling 14.
- The read model carrying each placement, the definitions and the file's state (open 3): ruling 4.
- The menu bar's place in the height budget and the art's new threshold (open 6): the budget
  requirement names the menu bar's row, and the design states the numbers.
- Rows' columns, their widths and give-way order, and which of an instrument's formats a line shows
  (open 5, open 9): rulings 15 and 19.
- The words of the file's own tab's label and of Rows' source statement (open 10, open 11): rulings
  7, 8 and 21 settle the statement's rows and the tab's key, and the design writes the words.

Those rulings leave the design the numbers and the literals: each column's width, each section's
hints, the height thresholds, the file tab's key and label, and the width at which a measured reason
shows whole. Everything else in §5 is settled, and `specs/` states it.
