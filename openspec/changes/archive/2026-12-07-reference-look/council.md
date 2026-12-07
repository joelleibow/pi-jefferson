# Council Synthesis

## Question and Scope

How to apply Janet's Joel-approved visual mock (`handoff/jefferson-mock.ts.txt`,
`owner-rulings.md` R2) and light-terminal / Instruments choices (R4 Q1 B, Q2 B) to the
`/jefferson` reference overlay across `reference-overlay`, `statusline` and
`instrument-registration`, without losing live store readings, fixed-fact column plans, store
non-expiry, footer byte-parity, ADR 0009/0034/0035 module boundaries, or single-release delivery
into PR #33 (R3).

**Evidence inputs:**

- Owner rulings: `openspec/changes/reference-look/owner-rulings.md` (R1–R4), plus parts 1–3
  `owner-rulings.md` where unreplaced.
- Context, codebase research and orientation: `plan-context.md`, `research-eleanor.md`,
  `michael-orientation.md` (§1–§6, T1–T17).
- Prototype evidence: `prototype-p1-derek.md` (Prototype P1 run in a clean clone at `7e505a9`, plus
  Michael's independent reproduction in `michael-council-rulings.md`).
- Seven council lens reports: `council-zoom-out.md` (`ZO-1`–`ZO-2`), `council-critic.md`
  (`CR-1`–`CR-12`), `council-structural.md` (`S-1`–`S-9`), `council-readiness.md`
  (`RDY-1`–`RDY-15`), `council-codebase.md` (`CB-1`–`CB-9`), `council-comprehension.md`
  (`C1`–`C5`), and `council-catalyst.md` (`CAT-1`–`CAT-3`).
- Settled council rulings: `michael-council-rulings.md` (21 settled rulings).
- Earlier deltas and living specs: parts 1–3 deltas (`reference-overlay`,
  `reference-instruments-and-rows`, `reference-modifiers`) and living `openspec/specs/*`.

## Lens Findings & Trade-offs

- **Prototype P1 & footer-tree reuse (`CR-1`, `RDY-1`, `RDY-2`, `RDY-3`, `CR-7`, `S-2`, `CR-10`,
  Zoom-Out unverified assumptions):** At initial council submission, P1 had not been run while the
  specs already committed to drawing Rows with the footer's layout, underlining each placement, and
  reopening bands across internal closes (`0m`, `24m`, `49m`). Readiness flagged that part 2's
  unmodified `The overlay leaves the store's readings alone` still claimed Rows never draws an
  instrument, and Critic noted that keeping `createFooter`'s `texts` tree across frames would break
  the no-cache rule. Derek then built P1 (`prototype-p1-derek.md`) and Michael reproduced it,
  proving byte parity, zero `expireAt` calls, exact column spans at 78/100/140, the three-code
  reopen set, and parity cost (~0.2 ms for Joel's 12 placements, ~0.6 ms at 30).
- **View vs builder seams & ADR boundaries (`CR-2`, `S-1`, `S-2`, `S-3`, `S-4`, `CB-5`, `CB-8`,
  `CB-9`):**
  - `components/reference/` cannot import `components/row/` or `components/variables/` (ADR 0009,
    L1 test), while `reference-view.ts` holds the highlight (`CR-2`).
  - Specifying view-painted colour roles collides with ADR 0036 ("the view has no styling switch")
    and part 3 D2 unless explicitly superseded (`S-1`).
  - `ReferenceLine.texts[]` and table-row blank filler / entry-based scroll cannot express Rows'
    picture, card, wrapped rows or physical-row scroll (`S-4`, `CB-8`).
  - `lead` in `reference-lines.ts` is orphaned once Rows' statement moves under the card and
    Modifiers drops its tab-strip row (`S-4`).
  - Hex values in four requirements duplicate `owner-rulings.md` R2 and `WORDMARK_STOPS` (`S-3`), and
    `HEADINGS` (`components/variables/headings.ts`) is export-pinned as eight plain strings (`CB-9`).
  - Passing render width and adding the picture entry point touch `startup.ts`, `row.ts`,
    `row-renderer.ts` and `configuration.ts`, while leaving `footer-setup.ts` untouched (`CB-5`).
- **Short terminals, wrapped text & tab overflow (`ZO-1`, `ZO-2`, `CR-3`, `CR-4`, `CR-6`, `RDY-6`,
  `RDY-7`, `C1`, `C3`, `CAT-1`, `CAT-2`, `CAT-3`, `S-9`):**
  - Unbounded provider meanings, long extension names and tall cards make simultaneous whole-item +
    hints visibility impossible; Catalyst/Zoom-Out offered partial-visibility scrolling (`ZO-1`,
    `CAT-1`) while Critic/Readiness offered row caps ending in `…` (`CR-4`, `RDY-7`).
  - Ranking breathing rows above source tabs (`CR-6`) drops extension tabs at short heights,
    repeating R1's visibility bug; `S-9` noted the priority list must be section-data-driven.
  - Rows' body (caption, picture, pointer, card, source statement) exceeds the old 8-row floor so a
    rejected file's reason could fall out of reach (`CR-3`, `RDY-6`, `CAT-2`).
  - Tab strips with many sources or a 45-character extension name clip active tabs and `tab ⇥ for
    more` (`ZO-2`, `CAT-3`, `C3`).
- **Light themes & palette classification (`CR-5`, `RDY-4`, `CB-2`, `CB-7`, Critic Q1):** R4 Q1 B
  left tab labels, tagline words, hint labels, toast words, headers, Rows caption/card/`read from`,
  inactive tab rules, selection band and heading fade tails (which fade to dark `ink` `#16121f`)
  unclassified. `tests/fake-theme.ts` (`themeFor`) defaulted to light appearance without explicit
  control (`CB-2`).
- **Missing literals, geometry, edge cases & copy feedback (`CR-8`, `CR-9`, `CR-11`, `CR-12`,
  `RDY-5`, `RDY-8`, `RDY-9`, `RDY-10`, `RDY-13`, `RDY-14`, `CB-1`, `CB-3`, `CB-4`, `CB-6`, `C2`,
  `C4`, `C5`):**
  - Extension group colour rule was unspecified (`CR-11`, `RDY-8`).
  - Instruments column order, drop order between `in your footer` and `default format`, and exact
    placement cell literals were unstated (`CB-1`, `RDY-9`, `CR-12`).
  - Four Rows source-state wordings (`CB-3`), `Placement.align` + `center` wording (`CB-4`, `CR-9`,
    `RDY-10`), zero-width/past-10th/empty/no-sample pointer targets (`CR-9`, `RDY-10`, `C2`), `76` vs
    `78` art indent width (`RDY-5`), lowercase header threshold shifts (`CB-6`), mock pill/fade/tab
    literals (`RDY-14`), narrow slot clipping / `rowGap` (`CR-8`), and refusal/toast display (`C4`,
    `C5`, `RDY-13`) required resolution.
- **Process, citations & packaging (`S-5`, `S-6`, `S-7`, `S-8`, `RDY-11`, `RDY-12`, `RDY-15`,
  `CR-12`):** Cross-change `Source:` citations pointed to wrong changes; `proposal.md` omitted
  changed-expectation/MODIFIED details and mixed settled vs open items; `statusline` and
  `instrument-registration` deltas were header-case syncs (`S-7`); Readiness raised a peer-range
  owner question (`RDY-11`: `"*"` vs `>=1.4.0`).

## Synthesis & Recommendation

Proceed to design on a cleanly bounded architecture settled across all 21 council rulings:

1. **Stateless footer-tree picture (`row-renderer.ts`, `row.ts`, `configuration.ts`):** Reuse
   `planRow` + `HStack` through a single new stateless entry point in
   `components/row/row-renderer.ts` that builds, renders once, and discards the tree per call
   (guaranteeing no cache by construction and leaving `createFooter` and `footer-setup.ts`
   untouched). Parameterize `Cell<T>` and `Row<T>` in `row.ts` (default `Instrument`), typing read
   rows as `Row<DrawnInstrument>` in `configuration.ts` so zero casts are needed. Record each
   placement's anchor from its clipped text arithmetic (not its padded slot), document `HStack`'s
   render order with a `shortcut:` rule, and reopen `\x1b[0m`, `\x1b[24m` and `\x1b[49m` over
   picked spans.
2. **ADR 0009 / 0034 / 0036 separation between builders and view:** `reference-rows.ts` builds the
   picture and card data and passes a generic body shape declared in `reference-lines.ts` (with
   physical-row heights and section-owned blank filler) to `reference-view.ts`. The view holds the
   highlight, draws the underline/pointer/card with no Rows branch, paints table roles declared on
   `SECTIONS` and cells (superseding part 3 D2 and ADR 0036's no-switch clause while passing
   Modifiers' format-language examples through untouched), windows overflowed source tabs around the
   open source, and maps dark/light tokens via `theme.appearance`.
3. **Bounded wrapping, section-data budget & deterministic styling:** Cap wrapped descriptions,
   extension sentences, card fields and statement reasons with `…` (hard-breaking overlong words by
   column) so every highlighted item fits the body floor without adding scroll keys; place Rows'
   unit (picked row, pointer, bounded card, source statement) inside Rows' section-record body
   floor with picture windowing around the picked row; drop breathing rows as one block before
   section furniture and drop the whole header band last; keep hex values once in a palette module
   under `components/reference/` reading `WORDMARK_STOPS`; attach group colours in
   `reference-variables.ts`, `reference-modifiers.ts` and a stable collapsed-title hash for
   extensions.
4. **Low migration/rollback risk:** The overlay persists no data across sessions, PR #33 lands all
   four parts as one release, and rollback is a single revert.

## Accepted & Rejected Feedback

**Adopted:**

- `CR-1`, `RDY-1`, `RDY-2`, `RDY-3`, `CR-7`, `CR-10`: Prototype P1 run and independently
  reproduced; stateless one-call picture entry point + `Cell<T>`/`Row<T>` + `shortcut:` rule +
  text-column anchors + three-code reopen + `The overlay leaves the store's readings alone` moved
  into `MODIFIED` with footer parity and no-expiry tests.
- `CR-2`, `S-1`, `S-2`, `S-3`, `S-4`, `S-5`, `S-6`, `S-7`, `S-8`, `S-9`, `CB-5`, `CB-8`, `CB-9`:
  Option (a) generic body shape; explicit ADR 0034/0035/0036 expectations; unconditional deletion of
  `lead`; single palette home using `WORDMARK_STOPS` and role-based specs; view-painted colour
  roles; full `proposal.md` capability sync, settled/open split, header-case sync labels for
  `statusline` and `instrument-registration`, and corrected `Source:` citations.
- `CR-3`, `CR-4`, `CR-6`, `RDY-6`, `RDY-7`, `ZO-1`, `ZO-2`, `CAT-3`, `C3`: Wrapped row caps ending
  in `…`; section-data 9-tier budget ranking tabs above breathing rows; Rows unit + body floor +
  windowed picture; tab windowing preserving the active tab and `tab ⇥ for more`.
- `CR-5`, `RDY-4`, `CB-2`, `CB-7`: Complete light-theme element classification (all readable text
  to theme text tokens, inactive rules/fade tails to quiet border tokens, band to theme selection
  background, named furniture in painting colours) and explicit `appearance` in `tests/fake-theme.ts`.
- `CR-8`, `CR-9`, `CR-11`, `CR-12`, `RDY-5`, `RDY-8`, `RDY-9`, `RDY-10`, `RDY-13`, `RDY-14`,
  `RDY-15`, `CB-1`, `CB-3`, `CB-4`, `CB-6`, `C2`, `C5`: Deterministic extension group hash;
  Instruments column & give-way order + placement literals; 5 source-state literals; `Placement.align`
  + `center` wording + `row N` pointer fallback for zero-width/past-10th/empty/no-sample picks;
  78-column whole-art width (76-column narrow render) and Variables threshold shifts; error-row
  refusal look; mock padding/fade/underline literals + 256-colour role-distinction check;
  narrow slot-clipping scenario + `rowGap` blank lines; docs pass and Joel's live checks kept out
  of `tasks.md`.

**Set aside / rejected:**

- **Partial-visibility continuation scrolling (`ZO-1`, `CAT-1`):** Rejected because reaching hidden
  continuation rows requires a new scroll state/key, conflicting with part 1 R9's fixed keys.
- **Separate picture/card scroll affordance (`CAT-2`):** Rejected because no free-scroll key exists
  beyond `j`/`k`; Rows' body floor instead holds the picked unit and `j`/`k` windows the picture.
- **Derek's P1 `createFooter` parameters and `DrawnInstrument` cast (`prototype-p1-derek.md`):**
  Replaced by a separate one-call entry point (structural no-cache guarantee, `footer-setup.ts`
  untouched) and parameterized `Cell<T>`/`Row<T>` (no cast).
- **Option (b) highlight passed to `content()` (`CR-2`):** Rejected to preserve single-per-render
  content calls, zero `handleInput` calls and view-owned highlight fallback.
- **Builder-painted SGR (`S-1`):** Rejected because highlighted names change colour in the view.
- **Single fixed extension group colour (`CR-11`, `RDY-8`):** Rejected against R1's requirement
  that groups stand apart.
- **Clipboard race complaint (`C4`):** Contested; part 1's `Copies run in the order the keys were
  pressed` and `A copy the clipboard refuses shows a message and changes nothing else` remain
  living and unmodified.
- **Bumping `package.json` `peerDependencies` from `"*"` to `>=1.4.0` (`RDY-11`):** Set aside;
  package version policy is out of bounds (`michael-orientation.md` §3). Design records pi 1.4.0 as
  the tested floor and the final task group verifies used symbols exist in the pinned devDependency.
- **Changing the Rows caption (`CR-8`) and testing `equal` rows (`prototype-p1-derek.md`):**
  Caption stays as Joel approved (`owner-rulings.md` R2 item 8); `distribution` is retired so no
  `equal` row exists.

## Michael's Rulings

All 21 disputes in `michael-council-rulings.md` are **settled**. Where each landed:

1. **Prototype P1 & footer layout reuse** (`CR-1`, `RDY-1`, `S-2`, `CR-10`; decided by
   `prototype-p1-derek.md`, R2 item 8, `extension-source-layout`, `AGENTS.md`, no-cache rule):
   Confirmed stateless one-call entry point in `row-renderer.ts`, `Cell<T>`/`Row<T>` in `row.ts`,
   `DrawnInstrument` rows in `configuration.ts`, text-column anchors, `shortcut:` rule for `HStack`
   render order, risk-table cost (2.25–3 calls, 0.2–0.6 ms), no `equal` row, unchanged
   `row-renderer.test.ts` / `footer-setup.test.ts`, two test-line expectations, and three-code
   band/underline reopen (`\x1b[0m`, `\x1b[24m`, `\x1b[49m`).
   - *Landed:* `proposal.md` (`What Changes`, `Not this change`, `Modified Capabilities`, `Impact`,
     `Settled at Council`); `specs/reference-overlay/spec.md` (`Rows draws each placed instrument
     live in the footer picture`, `Rows points to the picked instrument with a detail card` scenario
     `Band and underline reopen inside styled placements`).
2. **Specifying & proving Rows' picture and no-cache** (`S-2`, `RDY-2`, `RDY-3`, `CR-7`; decided by
   part 2's store requirement, one fact/one place, P1): Observable picture requirement, `The overlay
   leaves the store's readings alone` moved into `MODIFIED` with updated scenario reason and new
   showing-`$timed` proof, footer byte-identity & stripped row parity scenario, stateless one-call
   no-cache guarantee.
   - *Landed:* `proposal.md` (`What Changes`, `Modified Capabilities`);
     `specs/reference-overlay/spec.md` (`The overlay leaves the store's readings alone`, `Rows draws
     each placed instrument live in the footer picture`).
3. **Rows body seam, width & filler** (`CR-2`, `S-2`, `S-4`, `CB-5`, `CB-8`; decided by ADR 0034,
   ADR 0009, L1, part 1 D10, P1): Option (a) generic body shape in `reference-lines.ts` built by
   `reference-rows.ts`; view draws pick/pointer/card with no section branch; physical-row heights and
   section filler; `startup.ts`, `row-renderer.ts`, `row.ts`, `configuration.ts` in file boundary,
   `footer-setup.ts` untouched.
   - *Landed:* `proposal.md` (`What Changes`, `Modified Capabilities`, `Impact`, `Remaining Design
     Choices`).
4. **Deleting `lead` & Modifiers' statement placement** (`S-4`; decided by R2 items 3 & 8, mock
   `render`/`tabs`/`heading`, part 3 statement): `lead` deleted unconditionally; Modifiers' example
   variables move into Modifiers' body (design picks group headings vs top body line).
   - *Landed:* `proposal.md` (`What Changes`, `Impact`, `Remaining Design Choices`);
     `specs/reference-overlay/spec.md` (`Modifiers is one page with five group headings` and
     scenario `Statement names the example variables`).
5. **Who paints table cell colour roles** (`S-1`; decided by R2 item 7, part 1 D10, R4 Q1 B): View
   paints column and cell role names (`SECTIONS` + cell role, never colour bytes); Modifiers'
   format-language examples pass through untouched; supersedes part 3 D2 and ADR 0036's no-switch
   clause (docs pass updates ADR 0036 and `AGENTS.md` step 4).
   - *Landed:* `proposal.md` (`What Changes`, `Modified Capabilities`, `Impact`);
     `specs/reference-overlay/spec.md` (`Table rows use the painting's palette roles`, `Colours
     lists the running theme's foreground colours`).
6. **Budget priority order** (`CR-6`, `S-9`; decided by R1, orientation §2 row 13, ADR 0034):
   Section-data 9-tier order placing tab strip, sentence, column header and body floor before the
   breathing-rows block, with the whole header band last; two new threshold scenarios.
   - *Landed:* `proposal.md` (`What Changes`); `specs/reference-overlay/spec.md` (`The keys and the
     highlighted line stay in view` incl. `Dropping the breathing rows` and `Dropping the tab
     strip`, `The header band shows only when the rows can hold it`).
7. **Wrapped-text caps** (`ZO-1`, `CAT-1`, `C1`, `CR-4`, `RDY-7`; decided by `instrument-registration`
   "one line", part 1 R9, R1): Meanings, extension sentence, wrapped card fields and rejection reason
   wrap up to design-named caps ending in `…`, hard-breaking overlong words by column (`meaning`
   cap `>=` longest shipped meaning and `<=` body floor). Partial visibility rejected.
   - *Landed:* `proposal.md` (`What Changes`, `Remaining Design Choices`);
     `specs/reference-overlay/spec.md` (`A group and a meaning are drawn as plain text` incl. `A
     4,000-character meaning with no spaces` and `An empty meaning`, `An extension's tab lists only
     what it published` incl. `A very long extension name hits the sentence cap`, `Rows points to the
     picked instrument with a detail card`, `Rows states where the footer comes from, once`).
8. **Rows on a short terminal** (`CR-3`, `RDY-6`, `CAT-2`, `C1`; decided by R2 item 8, part 2 R1,
   ADR 0034): Rows' highlighted unit (picked row, pointer, bounded card, source statement) fits
   Rows' section-record body floor; tall pictures window around the picked row inside picture edges
   keeping caption, moved by `j`/`k`.
   - *Landed:* `proposal.md` (`What Changes`, `Modified Capabilities`);
     `specs/reference-overlay/spec.md` (`Rows keeps the picked unit together and windows tall
     pictures` with `At Rows' floor` and `Rejected file with picked placement in row 1`, replacing
     `Scrolling a tall picture and card`).
9. **No-anchor pointers, `Placement.align` & walk order** (`C2`, `RDY-10`, `CB-4`, `CR-9`, `CAT-2`;
   decided by R2 item 8, `row.ts` `ALIGNMENTS`, T12, mock `rows()`, P1 spans): No anchor on
   past-10th, empty/spacer, zero-column squeeze, or unknown with no live sample (`blank` keeps
   anchor); pointer drops from `row N`, card states why; `Placement.align` added at both push
   sites; `center` wording drafted in design; walk follows row's written/left-to-right order;
   repeated `blank`s distinguished by underline.
   - *Landed:* `proposal.md` (`What Changes`, `Impact`, `Remaining Design Choices`);
     `specs/reference-overlay/spec.md` (`Rows shows the footer picture and walks its placements`,
     `Arrows or j and k move the highlight`, `Rows points to the picked instrument with a detail
     card` scenarios for past-10th, `spacer`, squeezed-to-zero, no-live-sample, and centre).
10. **Source tab overflow** (`ZO-2`, `CAT-3`, `C3`; decided by R1, R2 item 3): Open source's `◆`
    label and `tab ⇥ for more` always visible; other labels window around open source with overflow
    mark; open label clips by column only if wider than strip; underline matches visible spans;
    source list/cycling order unchanged.
    - *Landed:* `proposal.md` (`What Changes`); `specs/reference-overlay/spec.md` (`Source tabs
      show markers over an underline` incl. `Overflow keeps the active tab and cycling cue
      visible`).
11. **Light-theme element classification & test helper** (`CR-5`, `RDY-4`, `CB-2`, `CB-7`; decided by
    R4 Q1 B, orientation §5 Q1, T2, T11): Full split between theme text tokens, quiet border tokens
    (`muted`/`borderMuted`, never quoted `"dim"`), theme selection background, and painting
    furniture; `theme.appearance` signal; `tests/fake-theme.ts` extended with explicit appearance;
    light-terminal legibility marked for Joel's live check.
    - *Landed:* `proposal.md` (`What Changes`, `Impact`, `Remaining Design Choices`);
      `specs/reference-overlay/spec.md` (`Light themes adapt row text while keeping the painting's
      furniture` and scenario `A light theme`).
12. **Group heading colours** (`CR-11`, `RDY-8`, `CB-9`; decided by ADR 0009, L1, R1, R2 item 4):
    Colour name carried on heading lines; Jefferson colours keyed by `HEADINGS` in
    `reference-variables.ts` (Jefferson tab only); Modifiers colours keyed by kind + Colours/Visuals
    in `reference-modifiers.ts`; extension groups take one of the eight group colours by stable hash
    of collapsed title.
    - *Landed:* `proposal.md` (`What Changes`, `Remaining Design Choices`);
      `specs/reference-overlay/spec.md` (`Group headings stand apart with a star and fading rule`,
      `Jefferson and Modifiers groups take their painting colours`).
13. **Removing hex literals from specs** (`S-3`; decided by one fact/one place, §6, T10): Specs name
    palette roles/names and cite R2 items 2, 4, 5, 7; hex values live once in one palette module
    under `components/reference/` reading `WORDMARK_STOPS`.
    - *Landed:* `proposal.md` (`What Changes`, `Impact`); `specs/reference-overlay/spec.md` (`The
      header shows the sections with their letters`, `Jefferson and Modifiers groups take their
      painting colours`, `Table rows use the painting's palette roles`, `The highlighted item
      carries the star cursor`).
14. **Instruments table columns & literals** (`CB-1`, `RDY-9`, `CR-12`; decided by R4 Q2 B, part 2
    R2, mock `instruments()`): Order `instrument`, `in your footer`, label, `default format`; drop
    order label → `in your footer` → `default format` → name; placement states (`● row N` teal,
    multiple rows, past-10th not drawn faint, `○ not placed` faint) matched by full identity.
    - *Landed:* `proposal.md` (`What Changes`, `Remaining Design Choices`);
      `specs/reference-overlay/spec.md` (`Each Instruments tab is one table per source` incl.
      `Footer placement drops before default format` and `Placement states in the footer column`).
15. **Rows' five source-state wordings** (`CB-3`; decided by R2 item 8, part 2 R1 & D13): Design
    tabulates all five states starting from `read from <path>`, outcome before path, reason beneath,
    and lists moved pins as stated changed expectations.
    - *Landed:* `proposal.md` (`What Changes`, `Impact`, `Remaining Design Choices`);
      `specs/reference-overlay/spec.md` (`Rows states where the footer comes from, once`).
16. **Lowercase headers move Variables thresholds** (`CB-6`; decided by fixed-facts rule, T15):
    `name` shrinks floor from 10 to 6 and shifts width thresholds; design states new floor/thresholds
    and lists moved `tests/reference-view.test.ts` pins as changed expectations.
    - *Landed:* `proposal.md` (`What Changes`, `Impact`, `Remaining Design Choices`);
      `specs/reference-overlay/spec.md` (`The columns and their widths come from fixed facts`).
17. **Overlay minimum width: 78 whole-art vs 76 narrow render** (`RDY-5`; decided by part 1 D1, R2
    item 1): 2-column inset yields 78-column minimum whole-art width (`±1`: 77/79); 76-column
    minimum narrow render (`The statement at 76 columns`) stays.
    - *Landed:* `proposal.md` (`What Changes`); `specs/reference-overlay/spec.md` (`The header frames
      the approved wordmark`, `A section is chosen by a letter key`, `An extension's tab lists only
      what it published`, `Rows states where the footer comes from, once`).
18. **Integer constants & moved test pins** (`RDY-5`; decided by T15, changed-expectation rule):
    Design tabulates all integer constants from formulas with `±1` tests and lists all moved pins
    (T15 + `tests/jefferson.test.ts:344-353`).
    - *Landed:* `proposal.md` (`Impact`, `Remaining Design Choices`); deferring scenarios kept intact
      in `specs/reference-overlay/spec.md`.
19. **Mock look details & 256-colour distinction** (`RDY-14`; decided by `plan-context.md`, R2):
    Pill padding/gaps/empty caps, `━`/`─` tab underlines, 35%/70% heading fade proportions, and
    256-colour role-distinction check (`band`, `pillBg`, `faint`).
    - *Landed:* `proposal.md` (`What Changes`); `specs/reference-overlay/spec.md` (`The header shows
      the sections with their letters`, `Source tabs show markers over an underline`, `Group
      headings stand apart with a star and fading rule`, `The overlay's colours follow the running
      theme` scenario `Distinct palette roles in 256 colours`).
20. **Copy feedback & refusal look** (`C4`, `C5`, `RDY-13`; decided by part 1 copy requirements, R2
    item 9, T16): `C4` contested (part 1 queue & refusal requirements remain unmodified); refusal
    draws in toast's row in theme error colour without star until next key; budget clarifies hints
    row holds toast while shown.
    - *Landed:* `proposal.md` (`What Changes`); `specs/reference-overlay/spec.md` (`Enter or c
      copies the highlighted item's name` incl. `A refused copy draws in the toast row`, `Key hints
      appear as key badges`, `The keys and the highlighted line stay in view`).
21. **Picture faithfulness, `rowGap` & slot clipping** (`CR-8`; decided by R2 item 8, part 1 D1, §6):
    Caption stays; picture lays out at frame-allowed width (re-flow accepted); `rowGap` renders as
    unlabelled blank lines; `A row wider than the picture` replaced by narrow slot clipping.
    - *Landed:* `proposal.md` (`What Changes`, `Settled at Council`);
      `specs/reference-overlay/spec.md` (`Rows shows the footer picture and walks its placements`,
      `Rows draws each placed instrument live in the footer picture` scenario `Slots clip at a
      narrow picture width`).

**Additional structural & spec-hygiene fixes landed in the same pass:**

- Retired and re-added `The highlighted line is marked as pi's select list marks its own` → `The
  highlighted item carries the star cursor`, `Enter or c copies the highlighted line's name` → `Enter
  or c copies the highlighted item's name`, `Rows lists each footer row and the instruments it
  places` → `Rows shows the footer picture and walks its placements`, and `A Rows line carries the
  format in force` → `A Rows placement carries the format in force` so no scenario title stands false
  (`The highlighted line disappears`, `Copying a line of Rows`, `Copying a line of the default row`,
  `The default row's lines`, `A line the footer does not draw`).
- Fixed cross-change `Source:` citations (`CR-12`, `S-6`), grouped `proposal.md`'s Modified
  Capabilities (`S-5`), labelled `specs/statusline/spec.md` and
  `specs/instrument-registration/spec.md` as behaviour-unchanged header-case syncs (`S-7`), and
  enforced `< 500`-character requirement bodies and ADR 0015 vocabulary (`row`, `instrument`).

## Owner Decisions Required

None. No owner decisions are required.
