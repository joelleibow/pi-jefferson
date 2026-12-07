# Michael's orientation: reference-modifiers

This is the orientation for part 3 of the three stacked changes. The branch is `reference-modifiers`, cut from `reference-instruments-and-rows` at `667a41f`. It is a consult: it approves nothing, and every gate still runs. I edited nothing. This is the complete artifact for `openspec/changes/reference-modifiers/michael-orientation.md`.

**Read in full:**
- This change's `owner-rulings.md` (R1–R4), `plan-context.md` and `research-eleanor.md`.
- Part 2's:
  - `owner-rulings.md` (R1–R7), `proposal.md` and `design.md` (all 1,250 lines);
  - its three spec deltas, `michael-orientation.md` and `michael-council-rulings.md`;
  - `.pi/marbleization/reference-instruments-and-rows/validate-adjudication.md`.
- Part 1's:
  - `owner-rulings.md` (R1–R17) and `michael-orientation.md`;
  - `design.md`: Context, Goals, Module & File Placement, and D1–D12 (D3 from its rejected alternatives onward);
  - the `reference-overlay` delta's requirement list and every requirement parts 2 and 3 touch;
  - the `statusline` and `extension-source-layout` deltas;
  - `research-chidi.md` with its 1.8.0 addendum.
- All 23 archived `owner-rulings.md`.
- ADRs 0021, 0028 and 0034.
- `docs/formats.md`'s Modifiers, Colours and bar sections.
- The brain note `report-commands-as-overlays.md`, which holds the exact proposal behind R1.

**Read in code:**
- `format.ts`, `number-format.ts`, `thresholds.ts` and `registration.ts`;
- `configuration.ts`'s `Configuration` and its locale read;
- the bar hand-off in `instrument-binding.ts`;
- the four reference builders and the seam, `reference-lines.ts`, `reference-sections.ts` and `reference-view.ts`;
- `components/visuals/bar.ts` and `timed.ts`;
- the variables named below;
- `tests/fake-theme.ts`, `tests/session-harness.ts`, `tests/reference-content.test.ts`'s input helpers, and `tests/jefferson.test.ts`'s pins.

**Measured** in a clone under `mktemp -d`, since removed. The project checkout is untouched: `git status` shows only the untracked change directory that was already there.
- Baseline at `667a41f` on Node 26.13.1: `pnpm typecheck` is clean, and `pnpm test` passes 1194 of 1194.
- `openspec validate reference-instruments-and-rows --strict` is valid, with its three expected INFO lines.
- The probes are cited in the traps below.

---

## 1. The decisions that bind this change

### Joel's rulings for this change

| Decision | Source |
|---|---|
| A fourth section, **Modifiers on `m`**, "laid out like the variables table", with **each modifier applied to a live example**, in groups **String**, **Text attributes**, **Number** and **Colours**. | R1 (part 1 R12); brain note, Janet's proposal, Joel: "Yes. m" |
| **Colours** is "every foreground colour name in the theme you're running". "The overlay can ask the running theme and draw each name in its own colour." | R1 |
| Every row copies as written: `enter` on `group` gives `\|group`. | R1 |
| A last **Visuals** group (Joel: "Yes"): `$bar(contextPercent)` drawn small with the live value; `$timed(notice, 8)` described as "shows 8s, then hides" and not timed live. Each copies as written. The accepted sketch gives three columns: what you write, what it draws or a description, and a meaning ("Fills to the number's share", "Shows after each change"). | R1 |
| "The section lists whatever modifiers the code defines, so a modifier added later appears without a change here." R1's list is the 2026-12-03 snapshot, not an order. | R1 |
| Modifiers has no tabs, and joins the menu bar part 2 built. | R2 (part 1 R5; part 2 R3) |
| Laptop and monitor widths; one table with group heading rows; arrows and `j`/`k` move, `enter` or `c` copies; live values. Review loops stop at the first clean round, capped at 10. | R3 (part 1 R4, R6, R9, R13; part 2 R7) |
| Stacked delivery. This branch merges into 2, 2 into 1, and the three changes archive in order 1, 2, 3 after Joel's single live check. One pull request then takes branch 1 to `main`. | R4 (part 1 R17) |

### Part 1's rulings that bind here too

- **R7, read at the breadth of Joel's words** ("if the user doesn't have it installed it shouldn't have variables listed"): an example must not lean on a provider that may not be installed.
- **R14** ("Run with what you have. We'll edit if need be.") is scoped to Jefferson's 33 meanings. I cite it only as the precedent for drafting reference copy from existing prose.
- **R16:** modes outside pi's terminal are unchanged.

### Archived rulings, read at the full breadth of Joel's words

**Colours as modifiers** (`2026-11-25-theme-colors-as-modifiers`; ADR 0021):
- Every foreground colour is a modifier, and no background colour is.
- Names and slots come "from what pi provides", never from a theme file, and Jefferson holds no copy of the names.
- **"we shouldn't let any foreground slot color from pi reading the theme clobber something that is a reserved word"**: `|dim` is the attribute.
- Colours stack with the other modifiers.

**Modifiers** (`2026-11-06-variable-modifiers`):
- A `|name` follows a variable or plain text.
- `capitalize` changes the first letter only.
- String mutations come from lodash.
- "keep our implementation clean and simple".

**Number modifiers** (`2026-12-01-number-modifiers`):
- R3: a number modifier does nothing where there is no number.
- R4 and R13: a Boolean is no number.
- R5: **"machine default, override setting"**, so the locale is the configuration file's, else the platform's.
- R7 and R11: two decimals.
- R8: `percent` reads the 0–100 scale.
- R10: `compact` follows the locale.
- R12: `accounting` writes parentheses.

**Visuals** (`shared-variables` / `custom-instruments`):
- `$bar(x)`: a value that is no number draws 0, and a value outside 0–100 clamps.
- `$timed(variable, seconds)` is spelled as in `$timed(notice, 8)`, and only that piece hides.

**Other archived rulings:**
- The timed visual is reusable and never baked into an instrument (2026-11-10).
- "names … not hardcoded and strewn about" (2026-11-05). "Don't invent what we don't have to" (2026-11-03). pi is the source of truth.
- Words: users read "row", "instrument" and "configuration file", and never "cell", "entry" or "document" (ADR 0015; 2026-11-16).
- Joel's `~/.pi/agent/pi-jefferson.json` is never edited (2026-11-06). His live observation comes before the archive, and the merge waits for his go (2026-11-08).
- User docs get a complete editorial pass on Opus 5.5 with what-the-fork, my-voice and clear-prose. Markdown is not hard-wrapped (2026-11-16).
- "Measure each spec requirement paragraph under 500 characters before syncing" (2026-11-08). `openspec --strict` enforces the same limit.

### What I approved, which binds this work

**Part 1's design:**
- **D2:** widths come from fixed facts, and a text column clips with `…`.
- **D3:** the height budget.
- **D8:** one sample per frame, the overlay is never handed the store, and only the visible tab is read.
- **D10's last rule:** every table line is drawn in the default foreground except the highlight, the tab strip, the hints and the confirmation.
- **D11 and D12:** no timer and no subscription.

**My part 1 council rulings:**
- Ruling 17, the stacking mechanics: a MODIFIED block carries the latest text with every scenario, and requirement text states the present shape.
- No line cache.
- No catch-all around the view's own code.

**Part 2's design:**
- **D1:** sections are data. The approved text is explicit: "Adding part 3's `m`: one member of `SectionKey`, one `SECTIONS` entry carrying its headers and its own rule, one builder file, one entry in the builder record."
- **D5:** Rows' value is plain.
- **D9:** a line is `id`, `name`, `shownName` and `texts`.
- **D10:** each section remembers its tab and its highlight.
- **D11:** seven furniture rows, with the menu bar drawn from `SECTIONS`.
- **D12:** the hints are picked by `hasSources`.
- **D15:** the description is a literal pinned by a test, and every string has one home.
- **Migration Plan steps 2 and 5:** MODIFIED blocks are kept true, and the archive order is dry-run.

**Part 2's council rulings:**
- 9: the store's expiry is unreachable by construction.
- 16: the description is code.
- 17: what causes a frame.
- 24: MODIFIED drift.

**Part 2's validate adjudication:** V1 and M1–M4 are verified present at `667a41f`. `rowsPlan` ends `from + spare`, the section header reads "imports constants from it", and the `sourceNames` comment is corrected.

### Standing records, with their provenance checked

- **ADR 0009 and the builders requirement:** a builder sits directly under `extensions/jefferson/`, and `components/reference/` imports neither `format.ts`, the registry nor the configuration.
- **ADR 0021:** asks the theme and holds no copy.
- **ADR 0028:** the locale is the file's, else the platform's.
- **ADR 0034:** sections are data.
- **`AGENTS.md`:**
  - "Adding a reference section";
  - the `|` lookup order: form, then Jefferson's name, then a theme colour;
  - Node 22 and Node 26, with ICU strings pinned only where both agree;
  - a pad needs a reset.

### Not decisions, tested rather than defended

- **`plan-context.md`'s "`MODIFIERS` is private, `format.ts:70`".** It is private, but now sits at `format.ts:75`, because part 2 added `Parsed.written`. A minor citation drift.
- **Eleanor's "theme enumeration … needs confirmation".** Settled by measurement (trap 3).
- **My part 1 orientation's "48 names".** That orientation was a consult, and 48 is a count over a set pi can move. The specs state the rule, not the number.
- **ADR 0021's context line "pi publishes no runtime list of the names".**
  - At pi 1.4.0 and 1.8.0, `theme.colors` is a public getter whose keys are all 56 tokens, both slots mixed (`theme.d.ts:67`).
  - Filtering those keys through the existing foreground accessor still "asks the theme" and keeps no copy, so ADR 0021's *decision* holds.
  - Its context sentence is historical, and ADRs are not rewritten.
- **ADR 0034's "Adding a section means … without touching view drawing or key dispatch".** Measured false at one site (trap 12).

---

## 2. What the change must not touch or foreclose

- **The format language's behaviour.**
  - Parsing, the `|` lookup order, number-spec assembly, the locale rule and the bar's rules stay as they are.
  - A new read of the modifier table must keep the three "spelled once" pins green in intent (trap 2).
- **The footer, the store's timing and the configuration surface.**
  - No new configuration key, and no warning text changes.
  - Exposing the read's existing `locale` on the result is a field, not a key.
  - Joel's file stays untouched.
- **The store's readings.**
  - Nothing the Modifiers section draws hands the store an instant.
  - `$timed(...)` is never resolved, because R1 says it is described, not live.
  - The overlay is still never handed the store.
- **Variables, Instruments and Rows.**
  - Unchanged except for the menu bar and section memory.
  - Rows' plain-text rule (part 2 D5 and its requirement) stays Rows'.
  - No furniture row is added, so D11's budget, E6 and V25 do not move.
- **The published contract** (`exports["./instruments"]`), the two channels and the registered names. Providers cannot add modifiers.
- **Future growth.**
  - A modifier added to `format.ts`'s table must appear with no edit here (R1).
  - A fifth section must still cost one entry, so this change must not add per-section code to the view (trap 12).
- **taiknr and any provider repository.**

---

## 3. The traps, measured

1. **The modifier table is private, and its kinds are R1's groups.**
   - `type Modifier` (`format.ts:65-68`) has exactly three kinds:
     - `{ style }`: the six attributes, R1's **Text attributes**;
     - `{ mutate }`: `capitalize`, `upper` and `lower`, R1's **String**;
     - `NumberFilling`: the eleven, R1's **Number**.
   - `MODIFIERS` (`:75-99`) lists attributes first. R1's group order (String, Text attributes, Number, Colours, Visuals) must therefore be written by the builder and not derived from the table.
   - A `Record` keyed by the kind makes the compiler demand a heading for any new kind, which is what keeps "a modifier added later appears without a change here" true.

2. **Three tests pin the table as the one home of the names** (`tests/jefferson.test.ts:1529-1556`).
   - No quoted `"bold"`, `"dim"`, `"capitalize"`, … may appear in any file under `extensions/jefferson/` but `format.ts`.
   - Each number name appears once as `["name", {`.
   - Each string mutation's entry is matched **exactly** by `\["capitalize", \{ mutate: upperFirst \}\]`.
   - Measured: adding any member to that entry (I added `meaning: "x"`) turns that test red. So any per-modifier datum (a meaning, an example) is either:
     - a stated changed expectation of that pin, keeping its intent that the binding is named in the entry;
     - or held where it does not touch the entry.
   - A second name-keyed record outside `format.ts` is a second home of the names. Unquoted keys would slip past the literal check, but not past its intent.

3. **The Colours list, measured.**
   - On pi 1.4.0 (the repository's pin) and 1.8.0 (Joel's), with the built-in `dark`, `light` and `system` themes, plus `forest-brass-dark`, `forest-brass`, `cursor-dark` and `dark-contrast` on 1.8.0:
     - `Object.keys(theme.colors)` gives 56 names;
     - filtering through `foregroundCheck(theme)` (`format.ts:512`) gives 49;
     - the only one a modifier shadows is `dim`.
   - So the rule is: the theme's keys, foreground only, minus every name the table holds. That is the parse's own precedence (`format.ts:398-399`).
   - Listing `|dim` under Colours would advertise a colour that `|dim` never applies, against the 2026-11-24 ruling.
   - The 49 agrees with `startup.ts:75-78`'s pinned fact.

4. **The theme's key order is not stable.**
   - `dark`, `light` and Joel's `forest-brass-dark` enumerate in pi's token order.
   - The `system` theme enumerates concrete colours first and terminal-default tokens last, in an order with no meaning (measured). The getter builds `{ ...concreteColors }` and then appends the default tokens (`theme.js:166-185`).
   - "In the theme's order" would change with the theme, so the order needs a stated rule.

5. **The test themes.**
   - `fakeTheme()` has no `colors` and no `fg` (`tests/fake-theme.ts:5-30`).
   - `tests/reference-content.test.ts:266` and `:278` hand builders `fakeTheme()`, so a Modifiers builder case must use `themeFor(mode)`, pi's real `Theme` (`:105`).
   - The harness's overlay already uses `themeFor("truecolor")` (`tests/session-harness.ts:189`).
   - `FOREGROUNDS` there is pinned by `satisfies Record<ThemeColor, string>`. It is an oracle independent of the code's list.

6. **The read discards the locale.**
   - `locale` is a local in the read (`configuration.ts:957`) handed only to `instrumentBindings` (`:960`). `Configuration` (`:151-183`) carries none.
   - Measured, the same example differs by locale: `$contextTokens|group` reads `125,000` in en-US and `125.000` in de-DE, and `|compact` reads `125K` and `125.000`.
   - A Modifiers page that ignores the file's `locale` would show something other than what the user's formats write (number-modifiers R5).
   - An unreadable, rejected or absent file has no locale, so the platform's default applies, as in the footer.

7. **Number strings come from ICU.**
   - CI runs Node 22 and Node 26 (`AGENTS.md`; `number-format.ts` header).
   - Tests must set a locale explicitly and pin only strings both ICU builds write, or assert structure instead.

8. **`parseFormat` throws for a Jefferson name the registry does not answer.**
   - `format.ts:295`: "names a variable Jefferson does not provide". Measured: `$model|upper` against an empty registry throws.
   - Part 2 rules that an exception from Jefferson's own builder code is not caught.
   - Variables already handles "nothing has registered" (`reference-variables.ts:47-55`), and the Modifiers builder needs the same guard.

9. **The bar cannot be drawn by the format language alone.**
   - Measured: `resolveFormat` on `$bar(contextPercent)` with no `options.bar` returns `""` (`format.ts:754`).
   - The number (`percentDrawn`) and the fill (`DEFAULT_THRESHOLDS`, `thresholds.ts:31-34`, through `stateAt`) come from the binding's per-sample pick (`instrument-binding.ts:540-600`).
   - Re-running those steps in a builder is the second copy part 2's D4 rejected for Rows.
   - Measured too: both visual examples, `$bar(contextPercent)` and `$timed(notice, 8)`, parse against the real registry.

10. **`$timed` resolved live would hand the store an instant.**
    - `resolveFormat` returns the expiry of every timed piece that shows (`format.ts:777`).
    - R1 already says the row is described, so the row must never be resolved. That keeps "The overlay leaves the store's readings alone" true by construction.

11. **The default-foreground rule versus R1.**
    - Part 1's D10 last rule draws every table line in the default foreground. Part 2's D5 kept Rows plain on the premise that "the selection style could not hold across an instrument's own SGR".
    - R1 needs styled output: an attribute or a colour cannot be "applied to a live example" in plain text, and names are "drawn in [their] own colour".
    - Measured through the real view (`themeFor("truecolor")`, a highlighted line holding an accent span, a bold span and an inverse span):
      - the selection background (`48;2;1;100;101`) **holds** across the theme's `\x1b[39m`, `\x1b[22m` and `\x1b[27m` closes;
      - only the foreground after a coloured span falls back to the terminal default until the cell's pad, where the view's existing `RESET` re-open (`reference-view.ts`, `tableRow`) restores `text`.
    - So a styled example is safe in a cell that holds only the example.
    - Every closing code pi's `Theme` writes for a modifier leaves the background alone (`fg` closes `\x1b[39m`, `bold` and `dim` close `\x1b[22m`, `inverse` `\x1b[27m`; measured on `dark`, `light` and `system`), and no modifier is a background.

12. **A fourth section is a fifth edit, not four.**
    - Measured: adding `"modifiers"` to `SectionKey`, a `SECTIONS` entry and a `BUILDERS` entry fails `pnpm typecheck` with TS2741 at `reference-view.ts:174`. `remembered` is a literal `Record<SectionKey, Remembered>` with three keys.
    - Part 2's D1, ADR 0034's Consequences and `AGENTS.md`'s "Adding a reference section" all say four places. The narrow correction is in the code: build the view's memory from `SECTIONS`. That keeps the approved claim true, and the documents need no edit.
    - With that site filled, one test fails: `redgreen S4` pins the menu bar literal `v variables · i instruments · r rows` (`tests/reference-view.test.ts:737`).
    - The menu bar with `m modifiers` is 50 columns, against an inner width of 72 at the 76-column minimum.

13. **The command's description becomes false.**
    - `startup.ts:134` reads "Show the footer's variables, instruments and rows, over the transcript". `redgreen S9` pins it (`tests/jefferson.test.ts:156-160`).
    - Modifiers are not "the footer's", so the new words need care.

14. **A column headed `Shows` would contradict a living rule.**
    - Part 2's MODIFIED statusline requirement says "The `Shows` column MUST keep showing the text the variable hands out".
    - A Modifiers column headed `Shows` that draws `$model|upper` would read as breaking it.
    - Choose another header rather than narrow that requirement again.

15. **The letter-key requirement is near the 500 limit.**
    - Part 2's MODIFIED "A section is chosen by a letter key" is 472 characters (measured).
    - Adding Modifiers under `m` must be measured under 500, which `--strict` and the 2026-11-08 ruling both require. "The header shows the sections with their letters" is 328.

16. **Example variables carry their own behaviour.**
    - `$thinking` and `$notice` each own a foreground (`thinking.ts:18`, `notice.ts:37`), so a string-modifier example on them is coloured on every row. `$model` owns none.
    - `$thinking` is absent on a model with no reasoning.
    - `$contextTokens`' number is `null` after a compaction, and its text is then `?` (`context.ts:11-12`). Number modifiers then do nothing (R3 there), which is honest but empty.
    - Measured through parse and resolve:
      - `$model|upper` reads `CLAUDE-OPUS-5-5`;
      - `$model|capitalize` reads `Claude-opus-5-5`;
      - `$model|bold` and `$model|accent` carry their SGR;
      - `$contextTokens|duration` reads `1d 10h 43m 20s`;
      - `$contextTokens|percent` reads `125000%`.

17. **One fact in two places.** `$timed(notice, 8)` and "shows 8s, then hides" both write the 8.

18. **Widths.**
    - The widest written texts are `$bar(contextPercent)` at 20 columns, `|customMessageLabel` at 19, `$timed(notice, 8)` at 17 and `|strikethrough` at 14.
    - An example's text changes live, so it must be capped like Variables' `SHOWS_MAX`, never measured.

---

## 4. The questions only Joel can answer

**None.** Nothing needs Joel before the council, so the conductor does not stop.

I checked each candidate against this change's R1–R4, part 2's R1–R7, part 1's R1–R17 and all 23 archived rulings. Each one below could look like his, but a recorded decision or the evidence settles it. They are stated as a user sees them.

- **Does `|dim` appear under Colours?** No.
  - R1 says "every foreground colour name", but his 2026-11-24 ruling says no theme colour "clobber[s] something that is a reserved word".
  - R1's own purpose is that each row copies something "ready to paste".
  - A `|dim` row under Colours would paste the attribute, not the colour. The two rulings together settle it: `dim` is listed once, under Text attributes.
- **Do the number examples follow my configuration file's `locale`?** Yes.
  - Number-modifiers R5 ("machine default, override setting") and R1's "live example" together mean the page shows what your formats write.
- **Does the `$timed` row count down?** No. R1: "described, not timed live".
- **Does the Modifiers section have tabs, or list anything from an extension?** No. R2 and part 1 R5 say no tabs, and extensions cannot add modifiers.
- **Which variable each example uses, the order of the colour names, the columns' headers, and whether a modifier carries a one-line meaning.**
  - These are presentation inside R1's accepted proposal, not product scope.
  - The design settles them with the recommendations in §5, and they go on Joel's live-check list, where he "edit[s] if need be".

**The ticket against the plan.**
- R1–R4 agree with part 1's R5, R12 and R17, and with part 2's R3 and R7.
- R1's Number list differs from the code's order only in presentation, and R1 itself says the code decides.
- `plan-context.md`'s line citation for `MODIFIERS` is stale (`:70` against `:75`), which is minor.

---

## 5. Settled, and open

### Settled

The evidence or a decision settles each of these.

1. **The section.**
   - `m` opens Modifiers, labelled `modifiers`, last in `SECTIONS`, so the menu bar reads `v variables · i instruments · r rows · m modifiers`, at 50 columns.
   - `hasSources: false`, so the hints are the 40-column one-page literal, and `tab` and `shift+tab` do nothing.
   - An uppercase `M` does nothing.
   - Each section's memory carries over: Modifiers remembers its highlight (part 2 D10).
   - No furniture row is added, and D11's numbers do not move.
2. **One table, five headings**, in R1's order: String, Text attributes, Number, Colours, Visuals.
   - Group membership comes from each table entry's kind, read from `format.ts` through one new export. No name is written outside `format.ts`.
   - Within a group, the table's own order holds.
3. **Colours.**
   - The running theme's `colors` keys that pass `foregroundCheck` and that the modifier table does not hold. The table-holds test is one predicate in `format.ts` beside the parse's precedence, so the list and the parse cannot disagree.
   - Read from `inputs.theme` every frame.
   - No list of pi's names is written anywhere (ADR 0021).
   - Specs state this rule and never a count.
4. **Every example is what a format writes.**
   - Each example goes through `format.ts`'s own pipeline, with the read's `locale`, and no modifier is re-applied by hand.
   - Examples read Jefferson's own variables only (part 1 R7, read at its breadth).
   - So no provider code runs and no containment or fault is needed.
   - An unregistered example variable draws an empty example and does not throw (trap 8).
5. **The examples are drawn styled, and only they.**
   - D10's last rule is revised for the Modifiers section alone, under R1. The example column carries the styling its modifier applies: an attribute, a colour, or a bar's fill and track.
   - A Colours line also draws its name in that colour. R1's two sentences ("applied to a live example"; "draw each name in its own colour") are both met.
   - Everything else in every section, Rows' values included, stays in the default foreground.
   - Measured: the selection background holds (trap 11). The design names this revision explicitly as a revision of part 1's D10.
6. **Copy.**
   - Modifier and colour lines copy `|name`; the two visual lines copy `$bar(contextPercent)` and `$timed(notice, 8)` exactly.
   - `id` is the copy text. It is unique because the colour rule excludes every table name.
   - `shownName` equals `name`.
7. **Visuals.**
   - Two rows, written once, each proved to parse by a test through `parseFormat`, so neither can drift from the grammar.
   - `$timed` is never resolved (trap 10). Its seconds are one constant behind both its copy text and its "shows 8s, then hides".
   - The bar is drawn at one fixed small width. Ten columns, the accepted sketch's own, is the natural constant, with one home.
8. **No live sample.**
   - No example is read, as part 1 D8 and part 2 D7 already have it.
   - The names, the colour names in their colours, the copy texts and the meanings still draw.
9. **The read gains `locale`** on `Configuration`, with this builder as its one reader (trap 6). It is undefined wherever the footer uses the platform's default.
10. **The view's memory is built from `SECTIONS`** (trap 12). This is a narrow code correction that makes part 2's D1, ADR 0034 and `AGENTS.md`'s four-place claim true.
11. **Tests that change, each as a stated changed expectation:**
    - `redgreen S4`'s menu literal;
    - `redgreen S9`'s description;
    - the export pin, for the new builder file and the `format.ts` export(s);
    - the string-mutation entry pin, if the design puts a meaning in the entry.
12. **Stacking.**
    - MODIFIED: "A section is chosen by a letter key" (part 2's text and all seven scenarios, measured under 500 characters) and "The header shows the sections with their letters" (part 2's ADDED text and all three scenarios).
    - ADDED: Modifiers' own requirements: groups from the code's table, examples through the format language in the file's locale, the Colours rule, the visuals, copy, columns from fixed facts, and no live sample.
    - Not touched: statusline (trap 14 says to choose another header) and extension-source-layout (the builders requirement already covers a fourth builder).
    - Part 2's Migration Plan steps 2 and 5 extend to this change:
      - an edit to a part 2 requirement after `667a41f` is carried into this change's block in the same series of commits;
      - the scratch dry-run adds `openspec validate reference-modifiers --strict` and `openspec archive reference-modifiers --yes` after part 2's archive, then `openspec validate --specs --strict`.
13. **Joel's single live check** (part 2 task 11.1, part 1 task 7.3) gains:
    - the four-section menu bar;
    - Modifiers in `forest-brass-dark`, with each colour name in its colour and the attribute examples;
    - the number examples in his locale;
    - the live bar's fill;
    - a copy of `|group`;
    - the meanings' words.
14. **Docs pass**, never blocking:
    - `README.md`'s "three sections" (`:19`, `:25`);
    - `docs/formats.md`'s colours paragraph, which can now point at the reference;
    - `ARCHITECTURE.md`'s builder list;
    - `AGENTS.md`'s "`v`, `i`, `r` are taken".
    - An ADR only if the design judges the D10 revision a reason a later reader cannot recover from the specs.

### Open for the council and the design, with my recommendation on each

1. **The mechanism that draws the examples.** Three constraints hold whichever is chosen:
   - every example is the format language's own output;
   - the bar row draws what a placed `$bar(contextPercent)` draws, with no second copy of the binding's hand-off (trap 9);
   - nothing reaches the store's expiry.

   Two candidates, both measured:
   - **(a)** `parseFormat` plus `resolveFormat` in the builder, using `registry.variable`, `foregroundCheck(inputs.theme)` and the read's `locale`. Measured working for String, Text attributes, Colours and Number. The bar draws `""` this way.
   - **(b)** Bind each example through `instrumentBindings` with the read's `locale` and read `drawn`. That is part 2's no-expiry read, and it already does the bar hand-off and default thresholds.

   I recommend one path for every row. I lean to **(b)** if the design measures its per-frame cost of about 70 binds as negligible and can justify the `expireAt` argument `drawn` never calls, and otherwise (a) for the modifier rows plus (b) for the bar row alone. The design states the measurement either way. No prototype is needed.
2. **Which example each group reads.**
   - Recommend `$model` for String, Text attributes and Colours: it is always present with a model, and it owns no colour (trap 16).
   - Recommend one Jefferson number for the whole Number group, so the eleven rows compare like with like.
   - A per-modifier example would need per-entry data in the table (trap 2) for little gain, since no Jefferson variable is a duration or a byte count.
   - Name the example variables once, in the source statement's free row; Modifiers has no sources, so the tab-strip row and the sentence row are free, as in Rows.
3. **Columns.**
   - Three: what you write (the copy text), the live example, and a meaning. That is R1's visuals sketch and "laid out like the variables table".
   - The example header is not `Shows` (trap 14).
   - Give-way order: meaning first, example next, name last.
   - Widths come from fixed facts, with the example capped (trap 18).
   - The plan is the section's own function in `SECTIONS`, as D1 requires.
4. **A meaning per modifier.**
   - Recommend one line each, drafted from `docs/formats.md`'s existing Effect column, in the modifier table as the one home of a modifier.
   - The string-mutation pin then changes as a stated expectation (trap 2).
   - Colours carry none: the colour shown is its meaning, and the names are pi's.
   - The visuals carry the sketch's accepted words.
5. **The colour order.** Recommend sorting by name, by code point. pi's enumeration is unstable across themes (trap 4), and a sort clusters `md*`, `syntax*`, `thinking*` and `tool*` as pi's own order does.
6. **The command description.** The design writes the literal, for example naming the reference's four sections rather than "the footer's", and the S9 pin changes.

### Prototypes

None requested. Every behavioural question was answered by measurement:
- the theme's names and their order;
- the selection's look across styled text;
- the parse-and-resolve path;
- the bar's dependence on the binding;
- the locale's effect;
- the fifth edit site.

Open point 1's cost question is a design measurement, not a build.

---

## What this pass relies on later gates to check, and did not cover

- **I did not run pi interactively.** The colours' look in Joel's theme and the bar's fill are for his live check.
- **Node versions.** I measured the baseline on Node 26.13.1 only. Node 22 is CI's, and any ICU string the design pins needs it.
- **Options I did not measure:**
  - the per-frame cost of option (b);
  - the menu bar at a width other than the 76-column minimum's 72-column inner width.
- **Validation.** I did not run `openspec validate reference-modifiers`, because the change has no deltas yet.
- **Part 1 sections I did not read in full:**
  - part 1's design from D13 onward, and the part of D3 before its rejected alternatives;
  - part 1's `instrument-registration` delta;
  - the council lens reports of parts 1 and 2.

  I relied on my rulings and on the approved designs that record their outcomes.