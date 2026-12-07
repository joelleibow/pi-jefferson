# Design Review

## Stage 1: Initial Zoom Out

`council-zoom-out` (`design-review-1-zoom-out.md`) audited `design.md` against `zoom-out-standard.md`
and found responsibility placement and reuse sound: the builders/view split, shared footer layout
under `components/row/`, and single reference palette introduced no unnecessary layers or
abstractions. It raised **2 findings** (`1` major, `1` minor) and recommended changes:

- **`ZO-1` (major, `D5` wrapping caps & `D6` physical-row height budget):** The physical-row budget
  allocated only one highlighted physical row in tier 1 while `D6`'s scroll contract promised that
  every physical row of a wrapped highlighted item remains visible inside the body. At usable
  heights below `BODY_FLOOR` (for example, width `78` and usable height `4`, leaving one body row),
  a `MEANING_ROW_CAP = 4` item could not fit. Recommended defining one explicit compact-table
  contract in `reference-view.ts` for heights below the item's wrapped height and adding multi-row
  selected-item tests at small heights (`1`–`4` and around the first height holding the full item).
- **`ZO-2` (minor, `D5` `wrapCapped` helper recipe):** `D5` dropped below the observable wrapping
  contract into helper implementation mechanics by prescribing `wrapCapped`'s arguments, array
  results, `cap - 1` indexing, and remaining-text joining before truncation. Recommended keeping
  the cap constants, empty-text behavior, terminal-column safety, and ellipsis guarantees in `D5`,
  and moving the helper name and array recipe into `tasks.md` or tests.

Michael triaged both findings as `propose_fix` in `dr-s1-resolve.md` (patched into `design.md`, and
for `ZO-1` also `specs/reference-overlay/spec.md` and `proposal.md`).

## Stage 2: Comprehension Test

**What this proposes (naive paraphrase):**
The design restyles the existing reference overlay with a shared palette, light-theme adaptations, wrapped text, source-tab windowing, and revised copy feedback. It replaces the Rows table with a live picture made using the footer’s own layout, plus a selectable instrument card and configuration-source statement. The implementation keeps footer behavior and configuration unchanged and ships with the earlier overlay work in one release.

**How the existing system works, per design.md:**
The existing /jefferson overlay has a wordmark and four letter-keyed sections showing live Variables, Instruments, Rows, and Modifiers; Rows is currently a four-column text table. Its view remembers selection and scroll state and serializes copy operations, while configuration and footer components provide placement and rendering information. The document says the current appearance is cramped, clips descriptions, hides source tabs, and makes Rows difficult to understand.

`council-comprehension` (`design-review-2-comprehension.md`) reviewed `design.md` doc-only and
flagged **5 findings** (`4` major, `1` minor) around undefined contracts, terms, empty states, and
inconsistencies:

- **`C1` (major, `D4` & `D7`):** `D4` named `sampleReadings`, `readText`, and `FooterPicture<T>`
  without specifying their types, `readText` arguments/return contract, or how returned `anchor` and
  `squeezed` records map back to placements and picture lines.
- **`C2` (major, `Module & File Placement: reference-rows.ts` & `D7` Card fields):** `D7` cited
  `placementOutcome.text`, `source`, `fallback`, `unknown`, `pending`, `refused`, `contained`, and
  `live` without explaining how each state arises or what the card's `from` and `format` fields say.
- **`C3` (major, `D3`, `D6`, `D7`):** `ReferencePictureBody` allowed `items: []` and
  `pictureLines: []`, while the layout and pointer formulas assumed a picked item, `pickedLine`, and
  row label without stating a nonempty invariant or empty-state rendering, navigation, and copy rules.
- **`C4` (major, `D1` Dark vs Light element table & Note on light-terminal contrast):** `D1` claimed
  every readable text on a light terminal uses `text`, `muted`, or `error`, conflicting with keeping
  group-heading titles in painting colours (some documented below `4.5:1` on white, such as `sea`
  at `2.58:1`) and leaving unclear whether those titles (and the card title) were deliberate
  exceptions or misclassified.
- **`C5` (minor, `D5` & `D6`):** `D6` did not specify whether a multi-row extension sentence
  (`sentenceRows` wrapped rows) renders all-or-nothing or clips when only part of its wrapped
  height fits alongside higher-priority furniture and the reserved body row.

Michael triaged all 5 findings as `propose_fix` in `dr-s2-resolve.md` and applied the patches to
`design.md`.

## Stage 3: Critic Review Loop

- **Outcome:** Stopped after **Round 1** (`dr-s3`: `round: 1`, `findings: 17`, `fixes: 11`,
  `patch: true`, `clean: true`, `streak: 1` — review loops stop at the first clean round, capped at
  10). In `dr-s3-r1-resolve.md`, Michael disposed the 17 findings as **11 `propose_fix`** (patched
  into `design.md`), **5 `contest`**, and **1 `decline`**, with **0 `escalate`** and **0
  `prototype`**.
- **`council-critic` findings (`dr-s3-r1-council-critic.md` — 7 findings: 3 major, 4 minor):**
  - **`CR-1` (major, `D4` Band + underline reopen):** Matching any SGR parameter list containing `0`,
    `24`, or `49` treated extended colour channels (`38;2;...`, `48;2;...`, `38;5;...`, `48;5;...`)
    as closes, causing the selection band to reopen over an instrument's own background (for example
    `#003060` → `\x1b[48;2;0;48;96m`).
  - **`CR-2` (major, `D4` Band + underline reopen):** Saying `"after zero-width frames at col ===
    anchor.start"` allowed opening the band after an instrument's own codes instead of ahead of all
    codes at the anchor's first column, putting the band over `banded`'s 9 columns.
  - **`CR-3` (major, `D1` `PALETTE`, `256-colour pillBg deviation`, `Rejected`, `Risks`):** Replaced
    mock `#241d36` `pillBg` with `#26262e` in every mode (breaking dark truecolor mock parity under
    `owner-rulings.md` R4 Q1 B) and cited an unrecorded `"conductor ruling (A)"` instead of making
    `pillBg` mode-conditional (`#241d36` in truecolor, index `235` in 256-colour mode).
  - **`CR-4` (minor, `Context`, `D1`, `Risks`):** Cited non-existent `openspec/changes/reference-look/`
    `research-chidi` measurements and bare `research-chidi.md §7` instead of
    `reference-overlay/research-chidi.md §7`, left `light.json` contrast figures uncited, and
    repeated those figures in three sections.
  - **`CR-5` (minor, `D3`, `D5`, `Module & File Placement: reference-view.ts`):** Modifiers'
    `ReferenceNote` carried live text with no wrap-or-clip rule or row cap, risking mid-read jitter
    or clipping `$model`, and `reference-view.ts`'s bullet falsely stated the selection band crosses
    sentence/note rows.
  - **`CR-6` (minor, `D7`):** Rows' source-statement lead (`<outcome> · <path>`) and card top-border
    title lacked overflow rules even though `D7`'s 12-row core arithmetic and `ROWS_BODY_FLOOR = 18`
    count each as one row.
  - **`CR-7` (minor, `D6` tier 9, `Migration Plan` step 5):** Omitted per-section/per-tab
    header-band thresholds (`24`–`33` usable / `26`–`35` terminal rows), the resulting band toggling
    when switching sections or tabs between `26` and `34` terminal rows, and section switching
    inside that range in `Migration Plan` step 5.
- **`council-structural` findings (`dr-s3-r1-council-structural.md` — 10 findings: 6 major, 4 minor):**
  - **`S3-1` (major, `D10` `tests/instrument.test.ts:426`):** Contended `:426` is an unannotated
    destructure (`const { rows } = configuration;`) and that the missing-members typecheck error under
    `Row<DrawnInstrument>[]` requires updating `:444-448`'s fake holder instead.
  - **`S3-2` (major, `D5`, `Module & File Placement: reference-sections.ts`, `D10`):** Named
    `"one canonical set in reference-view.ts and reference-sections.ts"` while listing literals
    `ART_COLUMNS = 72` and `ART_ROWS = 6` alongside `WORDMARK_COLUMNS`/`WORDMARK_ROWS` and leaving
    `HEADER_INSET`'s export home unclear for `pictureWidthOf`.
  - **`S3-3` (major, `D7` `format`, `Module & File Placement: reference-rows.ts`, `Risks`):**
    Flagged `reference-rows.ts` calling `holder.current.drawn(sample, 0, theme).format` separately
    from `renderFooterPicture` as computing `format` twice and adding one `drawn` call beyond
    `michael-council-rulings.md` ruling 1 item 5's `2.25`–`3.0` cost.
  - **`S3-4` (major, `D1`, `D2`, `Module & File Placement: palette.ts` & `reference-lines.ts`):**
    Flagged `GROUP_COLOURS` as a second hex table keyed by the same eight names as `PALETTE`, leaving
    `"no hex literal appears twice"` true only of `WORDMARK_STOPS` and omitting `owner-rulings.md`
    R2 item 4 as the source of `sun`/`sea`/`gold`.
  - **`S3-5` (major, `specs/reference-overlay/spec.md` `Colours lists the running theme's foreground
    colours` & `Table rows use the painting's palette roles`):** Contended that drawing `Colours`
    names bright reversed part 3 R1 without a recorded owner ruling in `owner-rulings.md`.
  - **`S3-6` (major, `D3`, `D10`, `Module & File Placement: reference-modifiers.ts`):** Changed
    Modifiers' statement prefix from `"Examples: "` to `"✦ examples on "` without listing the 8
    moved `tests/reference-content.test.ts` lines and `tests/jefferson.test.ts:1678` in `D10`, and
    mis-restated part 3's per-part fallback omission rule.
  - **`S3-7` (minor, `D6` tier 1, `D10`):** Contended `D10` updated `E6` (`:344-353`) for heights
    `6, 4, 3, 2` without stating the 3-row and 2-row line contents.
  - **`S3-8` (minor, `D10`):** Flagged that replacing part 2's 76-column sentence clip with `D5`'s
    78-column wrap was omitted from `D10` (pointing at `tests/reference-content.test.ts`).
  - **`S3-9` (minor, `D9`, `Migration Plan` step 3):** Noted `AGENTS.md:55` (`"move the pin in all
    three comments"`) also becomes false beside `AGENTS.md:53` (`"Three files copy a rule of pi's"`).
  - **`S3-10` (minor, `D6` tab strip, `D8` hints):** Contended `D8` sized hints against `<= 72`
    (76-column inner width) rather than `74` (78-column minimum) and `D6` lacked a worked tab-strip
    width at `78`.

## Stage 4: Intermediate Zoom Out

`council-zoom-out` (`design-review-4-zoom-out.md`) audited the revised `design.md` after Stages 1–3
and confirmed that architecture and scope pass: no extra layers, dependencies, caches, or
neighbouring features were added; `palette.ts` remains the only new source file; and Stage 1's
short-height wrapping conflict (`ZO-1`) and `wrapCapped` helper recipe (`ZO-2`) are resolved. It
raised **1 minor finding**:

- **`ZO4-1` (minor, `D4` Band + underline reopen, `design.md:393-412`):** The expanded ANSI
  highlighting clarification in `D4` drops into implementation mechanics by prescribing a
  visible-column walk (`col === anchor.start`) and a particular regex (`/\x1b\[(?:0|24|49)m/g`),
  rather than keeping `D4` at the behavioral contract (open before same-column escapes, reopen only
  after complete reset/underline-off/background-off codes, preserve instrument backgrounds, leave
  neighbouring columns unchanged). Recommended retaining the observable contract and `D10`'s
  regression tests in `D4` and moving the regex and scanner mechanics to `tasks.md` or
  implementation without adding a module or parsing abstraction.

Stage 4 produces no Michael triage because Stage 4 goes to Michael only for findings above `minor`;
`ZO4-1`'s trim is left for `tasks.md` / implementation and `design.md` was not patched after
Stage 4.

## Michael's Resolutions

Across `dr-s1-resolve.md`, `dr-s2-resolve.md`, and `dr-s3-r1-resolve.md`, Michael triaged **24
findings** (`18` `propose_fix`, `5` `contest`, `1` `decline`, `0` `escalate`, `0` `prototype`):

### `propose_fix` items applied to `design.md` (18)

- **Stage 1 (`dr-s1-resolve.md`):**
  - `zoom-out:ZO-1` (`D5`, `D6`, `D7`, `Risks`, `D10`; plus `specs/reference-overlay/spec.md` and
    `proposal.md`): Narrowed `D6` tier 1 to hold the hints row and only the highlighted item's
    *first* physical row (protecting menu/tabs per `owner-rulings.md` R1 and preventing furniture
    flicker across `j`/`k`); capped every table line's wrapped cells at `Math.min(cap, layout.body)`
    in `D5` (noting shipped `$uncachedTokens` at 78 columns with `GUESSED_ROWS = 9` shows two
    meaning rows ending in `…`, and `"no shipped meaning is ever cut"` holds when
    `layout.body >= MEANING_ROW_CAP`); specified `D7`'s below-`ROWS_BODY_FLOOR` order (`(a)` core
    cut bottom-up keeping picked row → `(b)` 5-row connectors → `(c)` caption → `(d)` other picture
    rows); and added small-height, `$uncachedTokens`, stability, and below-floor tests in `D10`.
  - `zoom-out:ZO-2` (`D5`, `Risks`, `D10`): Replaced `wrapCapped` and its split-and-join recipe
    (measured in pi-tui `1.4.0` failing on `"abc de"` at width 5 / cap 1 when joined with `""`)
    with observable `wrapTextWithAnsi` guarantees in `D5`, deferred helper naming/mechanics to
    `tasks.md`, and added the `"abc de"` visible-column assertion (after ANSI stripping) to `D10`.
- **Stage 2 (`dr-s2-resolve.md`):**
  - `comprehension:C1` (`Module & File Placement`, `D4`, `D10`): Added explicit type-only contracts
    in `D4` (`CellText<T>`, `TextAnchor<T>`, `FooterPicture<T>`, `renderFooterPicture`), added the
    holder-identity mapping bullet (`Placement.holder === cell.holder`, `lineIndex`, `pictureLines`),
    made `reference-rows.ts`'s callback pure, and added anchor-line/`squeezed`/`spacer` tests in
    `D10` (verified in Michael's clean clone: `pnpm typecheck` clean, zero casts, 1218/1219 tests
    passing with the one failure being the stated `D10` export pin).
  - `comprehension:C2` (`D7`, `Module & File Placement`, `Risks`): Defined `from` via
    `plainText(placementOutcome(placement, configuration, registry).text)` citing `placement.ts` and
    the spec requirements; defined `'live'` as `sample.sampledAt !== undefined`; removed the
    `'contained'` branch (because `containProvided` already answers `topLevelFormat` at
    `instrument-binding.ts:420-424`); restricted `format` to `source` placements with a `holder`
    (live `drawn(sample, 0, theme).format`, else `topLevelFormat`, through `plainText`); and noted
    the extra `drawn` call in `Risks`.
  - `comprehension:C3` (`D3`, `D7`, `D10`): Stated `configuration.ts`'s nonempty picture guarantee in
    `D3` (`:805`, `:985-986`, `:1119`, `:1137`, `:1173`, `DEFAULT_CELLS = 10` `blank` placements),
    added `D7`'s generic `items: []` empty-core rule matching empty tables (`reference-view.ts:307`,
    `:239`, `:278`), and added assertions in `D10` (`reference-content.test.ts` and
    `reference-view.test.ts`).
  - `comprehension:C4` (`D1`, `D7 (b)`, `Risks`, `Migration Plan`, `D10`): Split `D1`'s card-title row
    and updated `D7 (b)` so the picked card's title name uses `theme.fg("text", ...)` bold on light
    themes (per `michael-council-rulings.md` ruling 11) while its border, `✦`, and pointer keep
    `cardColour`; corrected `D1`'s note, `Risks`, and `Migration Plan` step 5 to state that
    group-heading titles are the one readable text exception kept in painting colours by
    `owner-rulings.md` R4 Q1 B (only `purple` clears `4.5:1` on white; judged on Joel's live check);
    and added a light-theme card-title vs group-heading test to `D10`.
  - `comprehension:C5` (`D6`, `D7`, `D10`): Stated `D6`'s all-or-nothing tier rule ("Each tier is
    taken whole while it fits. At the first tier that does not fit, that tier and every tier after it
    are left out, and the body takes the rows left"), pointed `D7` there (retaining `D7`'s `(a)`
    cut-from-bottom exception), and added the 3-row extension-sentence usable `10` vs `9` test to
    `D10`.
- **Stage 3 Round 1 (`dr-s3-r1-resolve.md`):**
  - `council-critic:CR-1` (`D4`, `D10`): Restricted reopen matching to the three whole codes measured
    by Prototype P1 (`/\x1b\[(?:0|24|49)m/g`), explaining why extended `38`/`48` colour sub-parameters
    are never closes (`colors.js` `styleTextWithAnsi`, `truncateToWidth`, `SEGMENT_RESET`), and added
    the `#003060` `bg` test to `D10` (reproduced in Michael's clone).
  - `council-critic:CR-2` (`D4`, `Risks`, `D10`): Specified opening `${bandBg}\x1b[4m` at the byte
    where the walk first reaches `anchor.start` *before* every code at that column (both host frame
    and instrument opens) and closing `\x1b[24m\x1b[49m` at `start + width` before any code there;
    updated `Risks`; paired with `CR-1`'s test failing if opened after same-column codes.
  - `council-critic:CR-3` (`D1`, `Risks`, `Open Questions`, `D10`): Restored `pillBg: "#241d36"` in
    `PALETTE`, made `createPalette` render `pillBg` as `parseColor(235)` only when
    `theme.getColorMode() === "256color"` (verified via `rgbToAnsi256` in Michael's clone: `selBg`
    and `#241d36` both map to `17`, vs `235` distinct from `17`, `59`, `16`), deleted unrecorded
    `"conductor ruling (A)"`, updated `Rejected`/`Risks`/`Open Questions`, and added mode tests to
    `D10`.
  - `council-critic:CR-4` (`Context`, `D1`, `Risks`): Removed non-existent `research-chidi` /
    `"Chidi measured"` citations, fixed `§7` to `reference-overlay/research-chidi.md §7`, made `D1`'s
    note the one home for `light.json` WCAG contrast figures (adding `borderMuted` `2.59:1`,
    recomputed by Michael from pi `1.4.0` `light.json`), and cited `colors.js` `rgbToAnsi256`
    (`:199-214`).
  - `council-critic:CR-5` (`D5`, `D3`, `Module & File Placement`, `D10`): Added `D5`'s `One-row
    text` bullet (covering Rows' lead, Modifiers' note, card title, and group-heading title via
    `truncateToWidth`), pointed `D3`'s note there, corrected `reference-view.ts` in `Module & File
    Placement` so the sentence and note are never highlighted, and added the Modifiers note ±1 clip
    test to `D10`.
  - `council-critic:CR-6` (`D7`, `D10`): Applied `D5`'s one-row rule to Rows' source-statement lead
    and card top-border title (preserving `D7`'s 12-row core arithmetic and right-clipping paths
    while keeping outcome words whole), and added long-path and long-name tests to `D10`.
  - `council-critic:CR-7` (`D6`, `Migration Plan`, `D10`): Added `D6`'s per-section/per-tab
    header-band threshold table (`24`–`33` usable / `26`–`35` terminal rows) and noted band
    toggling across `26`–`34` terminal rows; updated `Migration Plan` step 5 with section/tab
    switching at `30` and `33` terminal rows and the remaining `michael-council-rulings.md` ruling 28
    live checks; added ±1 threshold assertions to `D10` (`tests/jefferson.test.ts`).
  - `council-structural:S3-2` (`D5`, `Module & File Placement`, `D10`): Placed each geometry constant
    in its single home (`reference-sections.ts` exported for `GAP`, `HEADER_INSET`, floors, caps,
    `pictureWidthOf`; `reference-view.ts` private for `FRAME`, `GUTTER`, `TABLE_INSET`,
    `GUESSED_ROWS`, `HEADER_BAND_ROWS`, `ART_ROWS = WORDMARK_ROWS.length`; referencing
    `WORDMARK_COLUMNS.length` for 78; dropping `ART_COLUMNS = 72`), exported `HEADER_INSET`, and
    listed the full `reference-sections.ts` export pin in `D10`.
  - `council-structural:S3-4` (`D2`, `D1`, `Module & File Placement`): Made `GROUP_COLOURS` the
    ordered 8-name tuple (`["sun", "sea", "teal", "sand", "gold", "pink", "magenta", "purple"] as
    const`) with `GroupColour` derived in `palette.ts` and hexes read via `PALETTE[name]` (citing
    `owner-rulings.md` R2 items 2, 4, 5, 7), imported as a type by `reference-lines.ts`.
  - `council-structural:S3-6` (`D3`, `D10`, `Module & File Placement`): Pointed `D3`'s Modifiers
    note to part 3's unchanged `statementOf`, `tokensPartOf`, and `modelPartOf`
    (`reference-modifiers.ts:68-99`) with `"✦ examples on "` (citing the extension sentence's `✦`
    lowercase intro and the mock), and listed all 8 moved `tests/reference-content.test.ts` lines
    (`:1266`–`:1314`) plus `tests/jefferson.test.ts:1678` in `D10`.
  - `council-structural:S3-8` (`D10`): Added `V12` (`tests/reference-view.test.ts:367-390`) to
    `D10`, recording both its current 76-column clip assertion and its new `SENTENCE_ROW_CAP = 3`
    whole-wrap behavior (`2` rows at `78`, `3` rows at `76`, `1` row for `taiknr`).

### `contest` items settled with evidence (5)

- **`council-structural:S3-1` (`tests/instrument.test.ts:426`):** Michael verified in a clean clone at
  `7e505a9` that annotating only `:426` (`const rows: Row[] = configuration.rows` with `import type
  { Row }`) passes `pnpm typecheck` and all `56` tests in `tests/instrument.test.ts` via covariance;
  no `drawn` or `topLevelFormat` is added to the fake holder at `:444-448`.
- **`council-structural:S3-3` (`D7` card `format` read):** Confirmed deliberate separation (`C1`,
  `C2`): recording `format` in `renderFooterPicture` would couple generic `components/row/` to
  `DrawnInstrument` against `ADR 0009`, revive an unstable recording callback, or misread
  squeezed/empty draws on a live sample. `Risks` records the extra per-frame `drawn` call beside
  P1's measured picture cost.
- **`council-structural:S3-5` (`Colours` bright names):** Confirmed `Colours` names drawing bright in
  the `name` role (with examples in theme colour) is Joel's approved mock (`handoff/jefferson-mock.ts.txt:339-340`,
  `owner-rulings.md` R2, newer than part 3 R1), recorded as revising part 3 R1 in
  `michael-orientation.md` §2 row 8 (cited by `specs/reference-overlay/spec.md`) and placed on
  Joel's live check (`Migration Plan` step 5).
- **`council-structural:S3-7` (`E6` heights `6, 4, 3, 2`):** Showed `E6`'s `6, 4, 3, 2` are
  terminal rows (usable rows `4, 2, 1, 1` after the `1`-row margin at `tests/jefferson.test.ts:323-353`),
  where `D6` tier 1 produces today's exact line lists with only marker and hint literals updated as
  `D10` already states.
- **`council-structural:S3-10` (`D8` hint bound `<= 72` & `D6` tab budget):** Verified `D8`'s hint
  widths (`51` with sources, `37` without, including the 2-column inset) hold inside the `72`-column
  inner width of `D5`'s `76`-column narrowest scenario render (and hold at `78` with `74` inner
  columns), while `D6`'s tab-strip budget is pinned by the overflow scenario.

### `decline` items (1)

- **`council-structural:S3-9` (`AGENTS.md:55` `"all three comments"`):** Accurate for the docs pass,
  but documentation never blocks a feature (Joel's standing ruling), `D9` and `Migration Plan`
  step 3 already send the docs pass to `AGENTS.md`'s `"pi's rules, copied"` section, and the
  implementation gate lists every Markdown sentence made false by the diff.

## Settled Findings

1. **`zoom-out:ZO-1` (no partial-visibility continuation):** Partial-visibility continuation scrolling
   (new keys or a separately scrolling continuation region) remains rejected
   (`michael-council-rulings.md`; `council.md`). An item taller than the body caps to `layout.body`
   rows ending in `…`, and `Rows` yields in `D7`'s stated order.
2. **`zoom-out:ZO-1` (`D6` tier-1 narrowing):** `D6` tier 1 holds only the highlighted item's first
   physical row (table marker-and-name row, or `Rows`' picked picture row), narrowing the tier-1
   wording of `michael-council-rulings.md` rulings 6 and 8 because `owner-rulings.md` R1 ranks the
   menu and tab strip above continuation rows and furniture must not shift across `j`/`k`. Do not
   reopen against ruling 6 unless `D6` changes.
3. **`comprehension:C4` (light-terminal group-heading colours):** Group-heading titles keep painting
   colours on light terminals by `owner-rulings.md` R4 Q1 B although only `purple` clears `4.5:1` on
   white (`sun` `2.59`, `sea` `2.58`, `teal` `1.86`, `sand` `1.82`, `gold` `1.42`, `pink` `3.63`,
   `magenta` `3.72`, `purple` `4.99`). Accepted exception judged on Joel's live check; do not reopen
   unless Joel revises R4.
4. **`council-structural:S3-1` (`tests/instrument.test.ts:426`):** `const rows: Row[] =
   configuration.rows` at `:426` (importing `type { Row }`) typechecks and passes all 56 tests in
   `tests/instrument.test.ts` with no `drawn` or `topLevelFormat` added to the fake holder.
5. **`council-structural:S3-3` (`Rows` card `format` read):** `reference-rows.ts` reads `drawn(sample,
   0, theme).format` per held `source`-outcome placement on a live sample (using `topLevelFormat`
   without a live sample) while `renderFooterPicture` / `CellText` stay a pure text read in generic
   `components/row/`, with the extra call recorded in `Risks`. Do not reopen unless `D4` or `D7`
   changes.
6. **`council-structural:S3-5` (`Colours` bright names):** `Colours` names draw bright in the row's
   `name` role with examples in theme colour (`owner-rulings.md` R2; `handoff/jefferson-mock.ts.txt:339-340`;
   `michael-orientation.md` §2 row 8), judged on Joel's live check. Do not reopen unless Joel
   revises R2.
7. **`council-structural:S3-7` (`E6` terminal heights):** `E6`'s `6, 4, 3, 2` are terminal rows
   (`4, 2, 1, 1` usable rows with 1-row margin), matching today's line lists under `D6` tier 1 with
   only marker and hint literals updated as `D10` states.
8. **`council-structural:S3-9` (`AGENTS.md:55` docs-pass note):** Updating `"all three comments"` in
   `AGENTS.md:55` belongs to the non-blocking docs pass (`D9`, `Migration Plan` step 3, and the
   implementation gate's false-sentence list).
9. **`council-structural:S3-10` (`D8` hint bound `<= 72`):** `D8`'s hint widths (`51` with sources,
   `37` without, including the 2-column inset) hold inside the `72`-column inner width of `D5`'s
   `76`-column narrowest scenario render (and at `78` with `74` inner columns).
10. **`council-critic:CR-7` (per-section header-band thresholds):** By `D6`'s tiers
    (`michael-council-rulings.md` rulings 6 and 8), the 10-row header band threshold is per section
    and per source tab (`26`–`35` terminal rows), toggling the band between `26` and `34` terminal
    rows. Accepted and placed on Joel's live check (`Migration Plan` step 5); do not reopen or
    propose a single threshold across sections unless `D6`'s tiers change.

## Owner Decisions Required

None. No findings were escalated to Joel across Stages 1–4.
