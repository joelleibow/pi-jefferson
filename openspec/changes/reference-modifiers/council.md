# Council Synthesis

## Question and Scope

How to design and specify part 3 of the three stacked `/jefferson` reference overlay changes
(`reference-modifiers`, branched from `reference-instruments-and-rows` at `667a41f`): adding the
fourth section **Modifiers** on `m` (`String`, `Text attributes`, `Number`, `Colours` and `Visuals`)
using the section-as-data machinery built in part 2.

**Constraints and evidence inputs:**
- **Joel's rulings:** `owner-rulings.md` R1–R4 (Modifiers on `m`, one page with no tabs, live
  examples, dynamic theme foreground `Colours`, `Visuals` with `$bar(contextPercent)` and static
  `$timed(notice, 8)`, copy ready to paste, code-defined modifiers, stacked delivery in order 1, 2,
  3), plus part 1's R1–R17, part 2's R1–R7, and the archived rulings (`2026-11-25` ADR 0021 theme
  colours, `2026-11-06` variable modifiers, `2026-12-01` number modifiers, `shared-variables`
  visuals, `2026-11-08` <500-char requirements, ADR 0015 user-facing words `row` and `instrument`).
- **Research and orientation:** `research-eleanor.md`, `plan-context.md`, `michael-orientation.md`
  (including measured probes at `667a41f` and the 2026-12-03 pi 1.8.0 addendum from part 1's
  `research-chidi.md`), part 1 and part 2 `design.md` and `specs/reference-overlay/spec.md`, ADR
  0009, ADR 0021, ADR 0028, ADR 0034, and `AGENTS.md`.
- **Change artifacts reviewed by the council:** `proposal.md` and `specs/reference-overlay/spec.md`
  (2 MODIFIED and 9 ADDED requirements).
- **Seven council reports:** `council-zoom-out.md`, `council-critic.md`, `council-structural.md`,
  `council-readiness.md`, `council-codebase.md`, `council-comprehension.md`, and
  `council-catalyst.md`.
- **Michael's binding council rulings:** `michael-council-rulings.md` (all 22 disputes settled).

## Lens Findings & Trade-offs

Across the seven reports, the council converged that the overall architecture — one `SectionKey`
member, one `SECTIONS` entry, one builder file under `extensions/jefferson/`, one `BUILDERS` entry,
building `remembered` from `SECTIONS`, exporting a read from `format.ts`, and exposing `locale` on
`Configuration` — fits existing boundaries without new dependencies or furniture rows. No lens
recommended halting; 50 findings (1 blocking, 17 major, 32 minor — overlapping across lenses)
surfaced concrete gaps in responsibility placement, proofability, boundary specs, and responsive
edge cases:

- **Zoom Out (`council-zoom-out`):** Zero findings. Recommends proceeding to design; endorses
  reusing `instrumentBindings` / `drawn`, `SECTIONS`, `foregroundCheck`, `$model` plus one totals
  numeric variable named in the statement area, code-point colour sort, and meanings stored with the
  existing modifier entries.
- **Codebase (`council-codebase`, `CB-01`–`CB-09`):**
  - `CB-01` (blocking): The proposal's `reference-view.ts` Impact bullet assigned part 1 D10's
    default-foreground revision to the view, which contains no such rule (`tableRow` already passes
    SGR through and reopens selection after `RESET`); adding a view flag or branch would reintroduce
    per-section view code forbidden by part 2 D1 and ADR 0034.
  - `CB-02`, `CB-03`, `CB-04`, `CB-05` (major): `fakeTheme()` lacks `.colors` and `themeFor(mode)`
    normalizes to all 56 tokens, making the drafted `"No hardcoded copy"` scenario untestable as
    written (`CB-02`); `SectionFacts.widest` includes theme colour names rather than fixed constants
    (`CB-03`); `"running theme on each frame"` could invite an `onThemeChange` subscription (`CB-04`);
    and `theme.colors` has no host-pin comment or stated uncaught-error behavior (`CB-05`).
  - `CB-06`–`CB-09` (minor): Unlisted `reference-sections.ts` export pin (`CB-06`), unsettled shape of
    `format.ts` export(s) (`CB-07`), only one admissible home for meanings inside table entries
    (`CB-08`), and missing `AGENTS.md` step 4 `plainText`/strip exception in the docs-pass list
    (`CB-09`).
- **Structural (`council-structural`, `S-01`–`S-11`):**
  - `S-01`, `S-02` (major): The spec assumed a three-column table with meanings while proposal item 4
    still presented meanings as open (`S-01`), and the proposal placed the D10 revision in
    `reference-view.ts` (`S-02`).
  - `S-03`–`S-11` (minor): Binding every row passes an `expireAt` no-op (`S-03`); enumerating today's
    20 names in a scenario goes false on addition (`S-04`); impossible theme in `"No hardcoded copy"`
    (`S-05`); four ADDED requirements restate rules owned by Part 1/Part 2 requirements (`S-06`); a
    second `format.ts` predicate invites touching the parse path (`S-07`); naming example variables on
    the statement row needs a spec requirement (`S-08`); stale line numbers in `plan-context.md` and
    `research-eleanor.md` (`S-09`); stale 4-step dry-run in part 2's Migration Plan (`S-10`); and
    `docs/formats.md` Effect-column duplication (`S-11`).
- **Readiness (`council-readiness`, `RD-1`–`RD-13`):**
  - `RD-1`–`RD-9` (major): Unprovable `"A modifier added to the table"` without a test-only hook and
    unpinned number modifier names (`RD-1`); nonexistent view code in D10 bullet plus byte-only
    `inverse` selection check (`RD-2`); open example evaluation mechanism leaves exports, no-op
    `expireAt`, declaration shape, and per-frame timing unsettled (`RD-3`); impossible `Theme` double
    needed for `"No hardcoded copy"` (`RD-4`); unsettled modifier meanings (`RD-5`); missing boundary
    scenarios (`usage` undefined, `percent` null, valueless example variable, rejected file holding
    a valid `locale`, and Node 22/26 ICU differential test) (`RD-6`); `$contextTokens` turns null
    after compaction (`RD-7`); unquantified width scenarios and homeless constants (`RD-8`); and
    required vs optional `Configuration.locale` typing (`RD-9`).
  - `RD-10`–`RD-13` (minor): Specify `[...names].sort()` (`RD-10`); extend part 2's Migration Plan
    (`RD-11`); write the exact `/jefferson` description literal and retitle S9 (`RD-12`); and rewrite
    `Visuals` expiry-negative assertions to constant-row observability (`RD-13`).
- **Critic (`council-critic`, `CR-1`–`CR-10`):**
  - `CR-1`, `CR-2` (major): Without showing the unmodified input, `lower`, `round` and `accounting`
    appear unchanged and `percent`/`duration`/`currency` look broken (`CR-1`, posed as one owner
    question); and `instrumentBindings` runs 3 parses per bind (~210 parses/frame) vs ~70 for
    `resolveFormat` (`CR-2`).
  - `CR-3`–`CR-10` (minor): Over-broad `"fixed facts"` list (`CR-3`); D10 view attribution (`CR-4`);
    `inverse` visually swapping selection foreground/background (`CR-5`); `theme.colors` peer-range
    behavior (`CR-6`); unstable theme colour ordering (`CR-7`); bar threshold test points 75/95 missing
    70/90 boundaries (`CR-8`); missing `"accepted file with no locale"` fallback (`CR-9`); and
    projection-only export from `format.ts` (`CR-10`).
- **Comprehension (`council-comprehension`, `C1`–`C5`):**
  - `C1`–`C3` (major): Hidden input variables and unmodified values (`C1`); unstated scrolling,
    order, and highlight fallback for long/theme-changing lists (`C2`); and tension between drop rules
    and unconditional display of copy text and timed description (`C3`).
  - `C4`, `C5` (minor): Modifier/colour copy texts are suffix fragments (`C4`), and `$timed`
    description doesn't explain what changes (`C5`).
- **Catalyst (`council-catalyst`, `CAT-1`, `CAT-2`):**
  - `CAT-1` (major): Genuine `inverse` preview conflicts with unbroken selection background on the
    same cells unless specified as an escape-state / preview-span exception.
  - `CAT-2` (minor): Separate exact clipboard payload from column visibility and add a narrow-width
    copy test.

## Synthesis & Recommendation

Proceed to `design.md` with all structural, contractual, and proof ambiguities resolved by Michael's
22 binding rulings:

1. **Pure section-as-data addition with builder-side styling:** `reference-view.ts` changes solely
   to build `remembered` from `SECTIONS` (closing part 2's `remembered` debt). Modifiers emits
   styled `texts` directly from the format language (keeping `id`, `name`, `shownName` unstyled),
   succeeding part 1 D10's last rule in the design's rules while all other builders stay plain.
2. **Unified, fresh per-frame evaluation via `instrumentBindings`:** Measure shows both paths under
   3% of a 16 ms frame (0.39–0.41 ms vs 0.30–0.33 ms), so the Modifiers builder builds one fresh
   binder per call with one named `expireAt` no-op, evaluating modifier/colour rows at width 0 and
   `$bar(contextPercent)` at the fixed bar width through `drawn`, while never binding or resolving
   `$timed`.
3. **One canonical home for modifier data and table read:** `MODIFIERS` in `format.ts` gains a
   required `meaning` field on every entry. `format.ts` exports one read projecting `(name, kind,
   meaning)` in table order via an exhaustive switch over `Modifier`; `Modifier`, `MODIFIERS`,
   `mutate` and `fills` stay private, no predicate is exported, and `parseFormat`'s `MODIFIERS.get`
   is untouched.
4. **Live inputs visible once on the statement row, locale plumbed cleanly:** Each group reads one
   Jefferson variable (`$model` for String, Text attributes, Colours; one non-compactable totals-based
   numeric variable for Number), named with its unmodified text once on Modifiers' statement row (or
   names alone without a live sample). `Configuration` adds required `locale: string | undefined`
   from `normalizeDocument`.
5. **Deterministic, provable, non-duplicative specs:** `Colours` sorts by UTF-16 code unit
   (`[...names].sort()`); `inverse` specifies escape-state preservation (`no background/full reset`,
   reopening selection after resets, swapping inside its span); widths read `facts.widest` for the
   written column and constant caps in `reference-sections.ts` for example and meaning; and specs
   cite owning Part 1/Part 2 requirements instead of restating navigation, reset, copy-key, or
   store-isolation rules.

## Accepted & Rejected Feedback

### Accepted (adopted into `specs/reference-overlay/spec.md`, `proposal.md`, and design requirements)

- **D10 placement (`CB-01`, `S-02`, `RD-2`, `CR-4`):** Split the `reference-view.ts` Impact bullet;
  keep `remembered` in the view and put styled `texts` in the Modifiers builder and design rules.
- **Show example inputs on statement row (`CR-1`, `C1`, `S-08`, `RD-7`):** Adopted option 1 — show
  each group's Jefferson variable and unmodified live text once on Modifiers' statement row, require a
  totals-based numeric variable present from the first frame, and add an empty-example scenario.
- **Modifier meanings inside `format.ts`'s table (`S-01`, `RD-5`, `CB-08`, `S-11`):** Require
  `meaning` on every `MODIFIERS` entry, narrow proposal item 4 to words only, fix `"its meanings"`
  and empty `Colours` meanings in specs, and update the string-mutation pin.
- **Single projection export in `format.ts` (`CR-10`, `CB-07`, `S-07`):** Export one read (name,
  kind, meaning), derive Colours exclusion with `Set.has`, export no predicate, and leave
  `MODIFIERS.get` untouched.
- **Table-driven & builder-scoped proofs (`RD-1`, `S-04`, `RD-4`, `S-05`):** Rewrite modifier-group
  and colour scenarios around differential tests, a kind-keyed heading record, `FOREGROUNDS` oracle,
  and builder-scoped quoted-name pins; retire the 20-name list and impossible-theme scenarios from the
  delta.
- **Code-unit colour order (`CR-7`, `RD-10`):** Add deterministic order requirement and scenario,
  implemented with `[...names].sort()`.
- **Escape-state property for highlighted `inverse` (`CAT-1`, `CR-5`, `RD-2`):** Rewrite the
  highlighted-example requirement and scenario around byte-level selection preservation and `inverse`
  pair swapping, tested in truecolor; visual look goes on Joel's live check.
- **Fixed-facts cleanup & quantified width thresholds (`CR-3`, `CB-03`, `RD-8`, `CB-06`):** Keep
  only Modifiers-specific layout rules in its width requirement, cite Part 2's general rule, use
  quantified +/-1 threshold scenarios, place shared constants in `reference-sections.ts`, derive
  both `8`s from one constant, and list `reference-sections.ts` in the `tests/jefferson.test.ts`
  Impact.
- **Copy independence & minimal no-sample diff (`C3`, `CAT-2`):** Qualify copy display by column
  visibility, add a narrow-width copy scenario, and rewrite the no-sample requirement around what
  differs (`no example read`, `empty examples`, `variables alone on statement row`).
- **Locale fallback, parity, and required typing (`CR-9`, `RD-6`, `RD-9`):** Add accepted-file-with-no-locale
  fallback and scenario, ensure the rejected-file scenario carries a valid `locale`, require
  `Configuration.locale: string | undefined`, and prove with en-US/de-DE differential tests plus
  `machine-locale.ts`.
- **Bar parity & boundary samples (`CR-8`, `RD-6` items 1–3):** State parity with a placed
  `$bar(contextPercent)` in the scenario and test 69/70, 89/90, no usage, and null percent in design.
- **Non-restatement & constant `$timed` (`RD-13`, `S-06`):** Rewrite `$timed` THEN to constant
  equality before/after 8 seconds with no bind/resolve, strip store-expiry clauses from Visuals, cite
  owning Part 1/Part 2 titles for heading skipping, pad resets, and copy keys, and keep all
  requirement bodies under 500 characters.
- **Stacking dry-run, command description literal, measured citations, and `AGENTS.md` step 4
  (`RD-11`, `S-10`, `RD-12`, `S-09`, `CB-09`):** Carried into proposal/design/docs-pass lists.

### Rejected / Set Aside (with Michael's reasons)

- **`CR-2` / `S-03` (`parseFormat`+`resolveFormat` for 69 rows plus new expiry-free binding read):**
  Set aside. Measured frame times are 0.39–0.41 ms (bound) vs 0.30–0.33 ms (direct), both under 3%
  of a 16 ms frame; binding every row keeps one path (`drawn`) and keeps the store unreachable via
  `ReferenceInputs`, whereas a new binding export adds mechanism with no reader.
- **`CR-1` option 2 (per-modifier example inputs in `format.ts`) & option 3 (nothing extra):** Set
  aside. Option 2 violates `"live example"`, adds per-name data, and still lacks duration/byte
  variables; option 3 leaves rows misleading.
- **`CB-02` (add `colors` getter to `fakeTheme()`):** Refused. `fakeTheme` must not let tests build
  themes pi cannot construct (`splitThemeColors` throws on unknown tokens); tests use `themeFor(mode)`.
- **`CB-03` option 1 (fixed constant width for written column):** Refused. Sizing from
  `facts.widest` avoids clipping a longer colour name a later pi release adds.
- **`CB-04` (`onThemeChange` / reword `"running theme"`):** Rejected. Pi passes `custom()` its live
  global `theme` Proxy, so per-frame reads already follow `/theme`; Part 2's living requirement already
  bars subscriptions.
- **`CB-05` (`vanishes with no log` premise & new guard/third pin comment) & `CR-6` (declare `^1.4.0`
  floor):** Partly set aside. Uncaught render throws reach `uncaughtCrash`, no catch-all is added per
  Part 1's ruling, no peer floor is declared (matching Part 2's 1.4.0/1.7.0/1.8.0 acceptance), and
  `theme.colors` joins `startup.ts:75-78`'s existing pin comment rather than a third comment block.
- **`CAT-1` effective-colour render interpreter / suppressed `inverse` preview:** Refused. Suppressing
  `inverse` re-applies a modifier by hand, and the repo has no terminal emulator; byte-level assertions
  suffice plus Joel's live check.
- **`C2` (new scrolling, order, and highlight fallback spec rules):** Set aside for scrolling and
  fallback (already owned by living Part 1/Part 2 requirements `"The keys and the highlighted line
  stay in view"`, `"The highlighted line is marked as pi's select list marks its own"`, and `"Each
  section remembers its tab and its highlight"`, keyed by `id`); only deterministic Colour order
  needed a delta change.
- **`C4` (suffix labels / paste example in spec) & `C5` (reword `Shows after each change`):** Set
  aside. R1 already fixes the copy text, leading `|` denotes a suffix, the statement row shows a full
  variable, and `Shows after each change` is Joel's accepted R1 wording (any edit is Joel's at live
  check).

## Michael's Rulings

All 22 items in `michael-council-rulings.md` are settled by Michael against owner rulings, standing
architecture/ADRs, and measured code/runtime probes:

1. **D10 default-foreground revision (`CB-01`, `S-02`, `RD-2`, `CR-4`):**
   - *Ruling:* The revision belongs to the Modifiers builder (emitting styled `texts`, with `id`,
     `name`, `shownName` unstyled) and the design's rules, not `reference-view.ts` (whose only edit
     is `remembered` from `SECTIONS`; no `SectionSpec` flag or view branch). Rows/Variables/Instruments
     stay plain.
   - *Decided by:* Part 2 D1, ADR 0034, Part 1 D10's last rule, `owner-rulings.md` R1.
   - *Landed in:* `proposal.md` (Impact — split `reference-view.ts` bullet and moved D10 note to the
     builder); design rule and non-restatement rule carry into `design.md` (Modifiers spec keeps no
     restatement about other sections).

2. **Example evaluation mechanism (`CR-2`, `S-03`, `RD-3`):**
   - *Ruling:* Bind every modifier, colour and bar row per builder call through `instrumentBindings`
     with one named `expireAt` no-op and read `drawn` (width 0 for modifiers/colours; fixed bar
     width for `$bar`), never caching the binder across calls and never binding `$timed`.
   - *Decided by:* Measured timings (0.39–0.41 ms bound vs 0.30–0.33 ms direct on Node 22/26), Part 2
     D4, Part 2 `"The overlay leaves the store's readings alone"`, Part 1 no-cache ruling.
   - *Landed in:* `proposal.md` (`Settled, and what the design still names` item 1); exact no-op name,
     declaration shape (`name`, `defaultFormat`, `options`), and both Node measurements land in
     `design.md`.

3. **Example variables and statement row (`CR-1`, `C1`, `S-08`, `RD-7`):**
   - *Ruling:* Settled as option 1 (not an owner question): each group reads one shared Jefferson
     variable (`$model` for String, Text attributes, Colours; one first-frame totals-based Number
     variable, not `$contextTokens`), named once with its unmodified text on Modifiers' statement
     row (variables alone with no live sample), plus an empty-example scenario when a variable has no
     value.
   - *Decided by:* `owner-rulings.md` R1, Part 1 R13, 2026-11-05 ruling, no-second-list rule, Part 2
     Rows statement precedent.
   - *Landed in:* `specs/reference-overlay/spec.md` (`"Modifiers is one page with five group
     headings"` + `"Statement names the example variables"`, `"Modifiers draws without a live sample"`,
     and `"Modifiers draws each live example through the format language"` + `"An example variable
     with no value"`); `proposal.md` (`What Changes` bullets 2, 3, 9 and `Settled` item 2); exact
     Number variable choice and `writeNumber` placement land in `design.md` and Joel's live check.

4. **Modifier meanings (`S-01`, `RD-5`, `CB-08`, `S-11`):**
   - *Ruling:* Each modifier's one-line meaning is a required field of its own entry in `format.ts`'s
     `MODIFIERS` table; `Colours` carries none; `Visuals` carries R1's accepted words; string-mutation
     pin updates as a stated expectation. `docs/formats.md`'s Effect columns are handled in the docs
     pass.
   - *Decided by:* `AGENTS.md` step 1, ADR 0023, no-second-list rule, R1, standing non-blocking docs
     ruling.
   - *Landed in:* `specs/reference-overlay/spec.md` (`"Modifiers reads its modifier groups from the
     format language's one table"` + `"Every modifier carries a meaning"`, `"Modifiers' columns and
     widths come from fixed facts"`, `"Modifiers draws without a live sample"`); `proposal.md` (`What
     Changes` bullets 2, 8, 9, `Impact` on `format.ts`, `tests/jefferson.test.ts`, docs pass, and
     `Settled` item 4); the 20 drafted meaning literals and `docs/formats.md` disposition land in
     `design.md`.

5. **Shape of `format.ts`'s new export (`CR-10`, `CB-07`, `S-07`):**
   - *Ruling:* `format.ts` exports one read (name, closed 3-kind union via exhaustive switch, and
     meaning in table order); `Modifier`, `MODIFIERS`, `mutate`, `fills` stay private; no predicate
     is exported (`Colours` uses `Set.has` over that read); `MODIFIERS.get` is untouched; export pin
     gains that one name.
   - *Decided by:* No-hand-reapplication & no-second-list rules, `proposal.md` Not-this-change,
     orientation trap 1.
   - *Landed in:* `proposal.md` (`Impact` on `format.ts` and `tests/jefferson.test.ts`, plus
     `Settled` item 6); exact export name, type, and kind literals land in `design.md`.

6. **Proofs for table-derived groups and single home (`RD-1`, `S-04`):**
   - *Ruling:* Rewrite `"The three modifier groups"` against the table by kind in table order, rewrite
     `"A modifier added to the table"` around export parity and kind-keyed heading record proofs, and
     narrow `"One home for modifier names"` to no file outside `format.ts` holding a list of the
     table's names (proved by a builder-scoped pin).
   - *Decided by:* R1, implementation-readiness standard, `tests/jefferson.test.ts:1529-1558` pins.
   - *Landed in:* `specs/reference-overlay/spec.md` (`"Modifiers reads its modifier groups from the
     format language's one table"` body and all three scenarios); `proposal.md` (`Impact` on
     `tests/jefferson.test.ts` and `tests/reference-content.test.ts`); differential and pin tests land
     in `design.md` / `tasks.md`.

7. **Proofs for Colours and `fakeTheme()` (`RD-4`, `CB-02`, `S-05`):**
   - *Ruling:* Keep `accent`/`selectedBg`/`dim` with `themeFor`; replace impossible-theme scenario with
     `FOREGROUNDS` oracle + `parseFormat` differential parity; add builder-scoped quoted-colour pin
     scenario; narrow requirement from `"Shipped source"` to `"Modifiers holds no list of pi's colour
     names"`; leave `fakeTheme()` unchanged.
   - *Decided by:* ADR 0021, 2026-11-25 ruling, `startup.ts:75-78` pi validator fact,
     implementation-readiness standard.
   - *Landed in:* `specs/reference-overlay/spec.md` (`"Colours lists the running theme's foreground
     colours"` body and scenarios); `proposal.md` (`What Changes` bullet 5, `Impact` on tests, and
     `Untouched` `fakeTheme()`); theme-helper signature and oracle/differential/pin tests land in
     `design.md`.

8. **Order of Colours names (`CR-7`, `RD-10`):**
   - *Ruling:* Code-unit order (`[...names].sort()` with no comparator), independent of theme
     enumeration; add sentence and multi-theme order scenario.
   - *Decided by:* Orientation trap 4, Node 22/26 CI (`AGENTS.md`), feature-spec standard §1.
   - *Landed in:* `specs/reference-overlay/spec.md` (`"Colours lists the running theme's foreground
     colours"` body + `"Two themes with different key orders"`); `proposal.md` (`What Changes` bullet
     5 and `Settled` item 5); `[...names].sort()` lands in `design.md`.

9. **Live `theme.colors` read & error boundary (`CB-04`, `CB-05`, `CR-6`):**
   - *Ruling:* Keep `"read the running theme on each frame"` (pi passes its live global Proxy); no
     subscription sentence needed; design states 1.4.0/1.7.0/1.8.0 measurement, reads `colors` with
     no guard/catch, declares no peer floor, and appends `colors` token enumeration to `startup.ts`'s
     existing pin comment.
   - *Decided by:* Pi source reading, Part 2 `"The overlay leaves the store's readings alone"`, Part 1
     no-catch-all ruling, Part 2 accepted pi range.
   - *Landed in:* `proposal.md` (`Impact` on `startup.ts` pin comment); pi versions, unguarded read,
     and pin comment text land in `design.md`.

10. **`inverse` on the highlighted line (`CAT-1`, `CR-5`, `RD-2`):**
    - *Ruling:* Replace `"selection background MUST hold across it"` with escape-state invariants (no
      background code or full reset from examples; every reset inside the highlighted row reopens the
      selection; `inverse` visibly swaps the pair inside its own span), proved in truecolor bytes;
      visual look goes on Joel's live check.
    - *Decided by:* `owner-rulings.md` R1, Part 1 D10, measured pi closing SGR codes.
    - *Landed in:* `specs/reference-overlay/spec.md` (`"Modifiers draws each live example through the
      format language"` body + `"Highlighting a styled example"`); `proposal.md` (`What Changes` bullet
      3 and `Impact` on `tests/reference-view.test.ts`); byte assertions and live-check entry land in
      `design.md`.

11. **Column widths and shared constants (`CR-3`, `CB-03`, `RD-8`, `CB-06`):**
    - *Ruling:* Written column sized from `facts.widest`; example and meaning columns take constant
      caps; keep only Modifiers' own rules in its width requirement and point to `"The columns and
      their widths come from fixed facts"`; use quantified +/-1 width scenarios; put shared constants
      in `reference-sections.ts` (one constant for the 8 seconds); list `reference-sections.ts` in
      changed export pins.
    - *Decided by:* Part 2 `"The columns and their widths come from fixed facts"`, `AGENTS.md` step 3,
      traps 17–18, Part 2 `DRAWN_TEXT` precedent.
    - *Landed in:* `specs/reference-overlay/spec.md` (`"Modifiers' columns and widths come from fixed
      facts"` body and 4 quantified width-threshold scenarios); `proposal.md` (`What Changes` bullet 8,
      `Impact` on `reference-sections.ts` and `tests/jefferson.test.ts`, and `Settled` item 3);
      numbers table and column header literals land in `design.md`.

12. **Narrow-width copy independence & no-sample diff (`C3`, `CAT-2`):**
    - *Ruling:* Copy text sits on `ReferenceLine` independently of column visibility; narrow-width
      copy scenario added; `"Modifiers draws without a live sample"` states only what differs without
      a sample (`no example read`, `empty examples`, `variables alone on statement row`).
    - *Decided by:* Part 1 R4, Part 1 D2, Part 2 D9, Part 2 `"Enter or c copies the highlighted
      line's name"`.
    - *Landed in:* `specs/reference-overlay/spec.md` (`"Modifiers copies each line ready to paste in a
      format"` + `"Copying when the written column drops"`, and `"Modifiers draws without a live
      sample"`); `proposal.md` (`What Changes` bullets 7, 9 and `Impact` on
      `tests/reference-view.test.ts`).

13. **Long-list scrolling & highlight fallback (`C2`):**
    - *Ruling:* No spec change needed; scrolling, first-line fallback, per-section memory, `id`-based
      highlight identity, and deterministic Colour order already govern long or theme-changed pages.
    - *Decided by:* Part 2 MODIFIED requirements (`"The keys and the highlighted line stay in view"`,
      `"The highlighted line is marked as pi's select list marks its own"`), `"Each section remembers
      its tab and its highlight"`, Part 2 D9.
    - *Landed in:* Recorded here; no `proposal.md` or `specs/` edit required.

14. **Locale fallback, required typing & differential proof (`CR-9`, `RD-6` items 4–5, `RD-9`):**
    - *Ruling:* Reword fallback to cover accepted files without `locale`, add that scenario, give the
      rejected-file scenario a valid `locale` rejected for another reason, make `Configuration.locale`
      required `string | undefined` returned by `normalizeDocument`, and prove with en-US/de-DE
      differential reads plus `tests/fixtures/machine-locale.ts`.
    - *Decided by:* `number-modifiers` R5, Node 22/26 CI (`AGENTS.md`), trap 6.
    - *Landed in:* `specs/reference-overlay/spec.md` (`"Number examples use the configuration's
      locale"` body and scenarios); `proposal.md` (`What Changes` bullet 4 and `Impact` on
      `configuration.ts` and tests); `readConfiguration` wiring and tests land in `design.md`.

15. **Live bar parity & boundaries (`CR-8`, `RD-6` items 1–3):**
    - *Ruling:* `"The live bar at a small fixed width"` states parity with a placed
      `$bar(contextPercent)` with no thresholds at the same width and sample; design tests sample at
      69/70, 89/90, no context usage, and null percent; spec does not restate `$bar` rules.
    - *Decided by:* Visuals ruling, `thresholds.ts:31-34`, Part 2 D4.
    - *Landed in:* `specs/reference-overlay/spec.md` (`"Visuals shows a live bar and a static timed
      description"` scenario `"The live bar at a small fixed width"`); `proposal.md` (`What Changes`
      bullet 6 and `Impact` on tests); boundary samples land in `design.md`.

16. **Observability & non-restatement across delta requirements (`RD-13`, `S-06`):**
    - *Ruling:* Rewrite `"The timed visual is described, not live"` THEN to constant-row equality
      before/after 8s with no `$timed` bind/resolve; strip store-expiry clauses from Visuals; keep
      only Modifiers-specific facts and cite owning requirements (`"Arrows or j and k move the
      highlight"`, `"A column's text clips in columns, and a pad carries a reset"`, `"Enter or c
      copies the highlighted line's name"`, `"The overlay leaves the store's readings alone"`);
      re-measure all requirement bodies under 500 characters.
    - *Decided by:* Part 1 and Part 2 living requirements, Part 2 ruling 16, 2026-11-08 500-char
      ruling.
    - *Landed in:* `specs/reference-overlay/spec.md` (all edited requirements and scenarios,
      verified under 500 characters via `openspec validate reference-modifiers --strict`);
      `proposal.md` (`What Changes` bullets 3, 6, 7).

17. **Stacking, Migration Plan, and `remembered` debt (`RD-11`, `S-10`):**
    - *Ruling:* This change's `design.md` carries its own Migration Plan (carry-over edits after
      `667a41f`, 6-step scratch dry-run superseding Part 2's step 5 list without editing Part 2's
      `design.md`, `remembered` fix making Part 2's 4-place claim true, and merge-commit rollback).
    - *Decided by:* `owner-rulings.md` R4, Part 2 Migration Plan steps 2 & 5, Part 1 ruling 17.
    - *Landed in:* Carried to `design.md`'s Migration Plan.

18. **`/jefferson` command description (`RD-12`):**
    - *Ruling:* Design writes the exact literal naming the reference's four sections (not `"the
      footer's"`); task updates `startup.ts:134` plus S9 expectation and title; README `"three
      sections"` stays in the docs pass.
    - *Decided by:* Part 2 ruling 16, Part 2 D15, trap 13.
    - *Landed in:* `proposal.md` (`Impact` on `startup.ts`, `tests/jefferson.test.ts`, and
      `Settled` item 7); exact literal and S9 retitling land in `design.md` and `tasks.md`.

19. **Fragment copy texts (`C4`):**
    - *Ruling:* No spec change needed; R1 fixes `|<name>`, leading `|` denotes suffix syntax, the
      statement row shows a full example variable, and the written-column header literal is for
      `design.md`.
    - *Decided by:* `owner-rulings.md` R1.
    - *Landed in:* Recorded here; column header literal lands in `design.md`.

20. **`Shows after each change` wording (`C5`):**
    - *Ruling:* No spec change needed; `shows 8s, then hides` and `Shows after each change` are R1's
      accepted sketch words matching `AGENTS.md` step 6, subject only to Joel's live check.
    - *Decided by:* `owner-rulings.md` R1, `AGENTS.md` step 6.
    - *Landed in:* Recorded here and noted for Joel's live check in `design.md`.

21. **Stale research line citations (`S-09`):**
    - *Ruling:* `design.md` cites measured `667a41f` lines (`format.ts:65-68`, `:75-99`, `:398-399`,
      `:512`, `components/visuals/`); `plan-context.md` and `research-eleanor.md` are left as-is.
    - *Decided by:* Orientation `"Not decisions"` entry.
    - *Landed in:* Carried to `design.md`.

22. **`AGENTS.md` step 4 docs-pass update (`CB-09`):**
    - *Ruling:* Docs pass (never blocking): add Modifiers' styled-examples exception clause to
      `AGENTS.md` step 4 (`plainText` / strip rule), and list it in proposal and design docs-pass
      lists alongside `AGENTS.md`'s `"v, i, r are taken"`, `README.md`, `docs/formats.md`, and
      `ARCHITECTURE.md`.
    - *Decided by:* Standing non-blocking docs ruling, D10-revision ruling (ruling 1).
    - *Landed in:* `proposal.md` (`Impact — Docs pass`), and carried to `design.md`.

## Owner Decisions Required

None are required. All seven council lenses and Michael's 22 settled rulings converge against
`owner-rulings.md` and measured evidence, so `design.md` can proceed without stopping at the PL2
owner gate.

*(Items remaining purely for `design.md` to specify concretely — exact `format.ts` export/type/kind
names, exact totals-based `Number` variable and `writeNumber` usage, the `expireAt` no-op identifier,
the 20 drafted meaning literals, column headers and width numbers table, the `/jefferson` description
literal, and Node 22/26 frame timings — are implementation-design choices inside settled scope, with
the visual appearance of `forest-brass-dark`, `inverse` highlight, live bar fill, `|group` copy, and
wording placed on Joel's single live check.)*
