# Proposal

## Why

The `/jefferson` overlay shows variables, instruments and rows, leaving format authors without an
in-editor reference for the modifiers, running-theme colours and visuals a format can write
(`owner-rulings.md` R1). Joel asked for Modifiers on `m` as part 3 of the three stacked overlay
changes so all four sections ship together as one release (`owner-rulings.md` R2, R4).

## What Changes

Each bullet names the requirement that states it, in `specs/`.

- The header's menu bar gains `m modifiers`, and pressing `m` opens Modifiers (`reference-overlay`'s
  "The header shows the sections with their letters" and "A section is chosen by a letter key"; R1,
  R2).
- Modifiers is one page with no tabs and five group headings — `String`, `Text attributes`,
  `Number`, `Colours` and `Visuals` — names once on its statement row each group's Jefferson variable
  and unmodified live text (or only the variables with no sample), and reads the three modifier
  groups and their one-line meanings from `format.ts`'s one modifier table so later additions
  appear automatically ("Modifiers is one page with five group headings", "Modifiers reads its
  modifier groups from the format language's one table"; R1, R2; council rulings 3–6).
- Each modifier and colour line applies `|<name>` through the format language to a Jefferson
  variable (never a provider's) with no hand-applied modifier, styled with that modifier's effect
  (writing no background code or full reset so every reset on the highlighted row reopens the
  selection while `inverse` swaps the pair inside its span), and an unregistered or valueless
  example variable draws empty without throwing ("Modifiers draws each live example through the
  format language"; R1, part 1 R7; council rulings 3, 10, 16).
- The `Number` group's examples format in the installed configuration's `locale`, else the
  platform's default (including an accepted configuration file that writes none) ("Number examples
  use the configuration's locale"; `number-modifiers` R5; council ruling 14).
- The `Colours` group reads the running theme on each frame and lists its foreground colour names
  minus any name in Jefferson's modifier table (keeping `dim` under `Text attributes` and holding no
  list of pi's colour names in Modifiers), in one order that does not depend on how the theme
  enumerates them, drawing both each colour's `|<name>` and its live example in that colour
  ("Colours lists the running theme's foreground colours"; R1, ADR 0021; council rulings 7, 8).
- The `Visuals` group lists `$bar(contextPercent)` drawn at one fixed small width matching a placed
  instrument with default thresholds (`Fills to the number's share`), and `$timed(notice, 8)` drawn
  from constants without binding or resolving `$timed`, showing `shows 8s, then hides` and
  `Shows after each change` ("Visuals shows a live bar and a static timed description"; R1; council
  rulings 15, 16).
- Every line copies ready to paste — `|<name>` for modifiers and colours, and
  `$bar(contextPercent)` or `$timed(notice, 8)` for visuals — regardless of which columns show, while
  the written column shows that text, clipped with `…` where the width is short ("Modifiers copies
  each line ready to paste in a format"; R1; council rulings 12, 16).
- Modifiers is one table whose column header names the written text, the example or description, and
  the meaning — never `Shows` — with widths from fixed facts (the written column from
  `SectionFacts.widest`, the example and meaning columns capped, and each `Colours` line's meaning
  empty), dropping meaning first, example next and written text last ("Modifiers' columns and
  widths come from fixed facts"; R1, R3; council rulings 4, 11).
- Without a live sample, Modifiers reads no example, leaves live examples empty and names only the
  example variables on its statement row, while drawing its groups, copy texts, theme colour names
  in their colours, the timed description and its meanings as with a sample ("Modifiers draws without
  a live sample"; R3; council rulings 3, 4, 12).

### Not this change

- Any new modifier, visual or configuration key, or any change to the format language's parsing,
  lookup precedence, number formatting, locale rules, or the bar's rules (`michael-orientation.md`
  §2).
- Any change to the footer, the store's timing, warnings, the published contract
  (`exports["./instruments"]`), or registered names (`michael-orientation.md` §2).
- Any placeholder or per-provider modifier: extensions cannot register modifiers
  (`michael-orientation.md` §2).
- Adding furniture rows or changing part 2's height budget (`michael-orientation.md` §5 settled 1).
- Any modification to `statusline` or `extension-source-layout` (`michael-orientation.md` §5
  settled 12).
- Live countdowns for `$timed(...)`, or `dim` listed under `Colours` (R1; `michael-orientation.md`
  §4).
- taiknr, any provider repository, or Joel's `~/.pi/agent/pi-jefferson.json` (`michael-orientation.md`
  §1, §2).

## Capabilities

### New Capabilities

None. `reference-overlay` already owns the `/jefferson` overlay and its sections.

### Modified Capabilities

- `reference-overlay`: two requirements change — "A section is chosen by a letter key" and "The
  header shows the sections with their letters" gain `m` and `m modifiers` — and nine are added for
  the Modifiers page, reading modifiers from the code's table, live examples through the format
  language, the configuration's locale, theme foreground colours, visuals, copy texts, fixed-fact
  columns and no-sample rendering.

## Impact

- **Added (named by the design):** one section builder directly under `extensions/jefferson/`
  (following ADR 0034 and `extension-source-layout`'s "The reference's content builders sit directly
  under extensions/jefferson/") — which supplies the format language's styled output in `texts`
  (keeping `id`, `name` and `shownName` unstyled, succeeding part 1's D10 default-foreground rule for
  Modifiers' example column and Colours' written text while every other section stays plain; council
  ruling 1) — and its tests under `tests/`.
- **Changed:**
  - `extensions/jefferson/format.ts`: adds a required `meaning` field to every modifier entry in
    `MODIFIERS`, and exports one read of its modifier table (each modifier's name, kind and meaning
    in table order, keeping `Modifier`, `MODIFIERS`, `mutate` and `fills` private and exporting no
    predicate; `MODIFIERS.get` stays untouched and `Colours` excludes modifier names with `Set.has`;
    `michael-orientation.md` §5 settled 2, 3; council rulings 4, 5).
  - `extensions/jefferson/reference-variables.ts`: its private `writeNumber` moves out, and it
    imports the one rule from `reference-sections.ts`.
  - `extensions/jefferson/configuration.ts`: exposes required `locale: string | undefined` on
    `Configuration` (returned from `normalizeDocument`, and `undefined` wherever the footer uses the
    platform's default) with Modifiers as its one reader (`michael-orientation.md` §5 settled 9;
    council ruling 14).
  - `extensions/jefferson/components/reference/reference-lines.ts`, `reference-sections.ts`, and
    `extensions/jefferson/reference-content.ts`: add `"modifiers"` to `SectionKey`, its
    `SectionSpec` in `SECTIONS` (alongside Modifiers' bar width, plus
    `writeNumber` beside the Number column's width, exported from `reference-sections.ts`), and its
    builder in `BUILDERS` (ADR 0034; part 2 D1; council ruling 11).
  - `extensions/jefferson/components/reference/reference-view.ts`: its one edit is building
    per-section remembered state from `SECTIONS` rather than a three-section literal
    (`michael-orientation.md` §5 settled 10, trap 12; council ruling 1), with no per-section styling
    branch or `SectionSpec` flag.
  - `extensions/jefferson/startup.ts`: updates `/jefferson`'s command description to name the
    reference's four sections rather than `"the footer's"`, and adds `theme.colors` token
    enumeration to the existing theme pin comment at `startup.ts:75-78` (`michael-orientation.md`
    trap 13; council rulings 9, 18).
- **Changed, tests (as stated changed expectations):**
  - `tests/reference-view.test.ts`: `redgreen S4`'s menu bar literal gains `m modifiers`, plus
    Modifiers view, width-threshold, narrow-width copy and truecolor escape-state (`inverse`
    included) assertions (`michael-orientation.md` §5 settled 11, trap 12; council rulings 10–12).
  - `tests/jefferson.test.ts`: `redgreen S9`'s command description expectation and retitling; the
    export pin for the new builder, the one `format.ts` export and the `reference-sections.ts`
    export pin (naming `writeNumber` among its new exports); the string-mutation pin updated for the
    required `meaning` field; plus pins scoped to the Modifiers builder file for modifier names and
    pi theme colour names (`michael-orientation.md` §5 settled 11, trap 2; council rulings 4–7, 11,
    18).
  - `tests/reference-content.test.ts` (and/or new builder tests): uses pi's real `Theme` via
    `themeFor(mode)` in `tests/fake-theme.ts` (leaving `fakeTheme()` unchanged), plus differential
    tests for modifier groups, `parseFormat` colour parity, bar parity (69/70, 89/90, no context
    usage, null percent) and en-US/de-DE locale formatting (`tests/fixtures/machine-locale.ts` for
    platform default; `michael-orientation.md` traps 5, 7; council rulings 6, 7, 14, 15).
  - `tests/format.test.ts`: three deep-equality parse expectations gain their modifier's meaning, as
    a stated changed expectation.
  - `tests/configuration.test.ts`: `Configuration.locale` across the four file states.
  - `tests/fake-theme.ts`: exports `FOREGROUNDS` and `BACKGROUNDS`, with `fakeTheme()` unchanged.
- **Docs pass (after implementation approval, never blocking):** `README.md` ("three sections"),
  `docs/formats.md` (colours paragraph and Effect columns), `ARCHITECTURE.md` (builder list),
  `AGENTS.md` (`"v, i, r are taken"` and adding the Modifiers exception clause to "Adding a reference
  section" step 4's `plainText`/strip rule), and ADR `0036` (design D10; `michael-orientation.md` §5
  settled 14; council rulings 4, 18, 22).
- **Untouched:** `openspec/specs/statusline`, `openspec/specs/extension-source-layout`,
  `openspec/specs/instrument-registration`, `openspec/specs/session-data-store`, configuration keys,
  warnings, the footer, the store's timing, the published contract, registered names, `fakeTheme()`,
  and Joel's configuration file (`michael-orientation.md` §2, §5 settled 12; council ruling 7).
- **Dependencies:** none added.

## Settled, and what the design still names

The council (`council.md` and `michael-council-rulings.md`) settled every policy choice across the
open items; the design states the concrete names, literals, numbers and measurements:

1. **Example evaluation mechanism (settled):** bind every modifier, colour and bar row through
   `instrumentBindings` once per builder call, reading `drawn(sample, width, theme)` (at width 0
   for modifier and colour rows, and at the fixed bar width for the bar), with `$timed` never bound.
   Design names the one `expireAt` no-op with its comment, sets synthetic declaration shape
   (`name`, `defaultFormat`, `options`), and records frame times on Node 22 and Node 26.
2. **Example variables and statement row (settled):** one shared Jefferson variable per group, named
   once with its unmodified live text on the statement row (`$model` for String, Text attributes and
   Colours; one totals-based Number variable present from the first frame). Design picks the Number
   variable and states whether the statement also prints the number via `writeNumber` moved from
   `reference-variables.ts`.
3. **Columns, widths and constants (settled):** written column sized from `SectionFacts.widest`;
   example and meaning columns take constant caps; the bar width lives in `reference-sections.ts`,
   read by both the plan and the builder; the seconds is one builder constant deriving both
   `$timed(notice, 8)` and `shows 8s, then hides`. Design names the three column header literals
   (never `Shows`) and gives the numbers table.
4. **Modifier meanings (settled):** required `meaning` field on every entry in `format.ts`'s table,
   none on `Colours`, R1's accepted words on `Visuals`. Design lists the 20 literals (drafted from
   `docs/formats.md`, each number meaning naming its expected input, within the column cap) and says
   how `docs/formats.md`'s Effect columns are handled in the docs pass.
5. **Colour ordering (settled):** code-unit order (`[...names].sort()` with no comparator).
6. **`format.ts` export shape (settled):** one read returning name, kind (closed 3-member union via
   exhaustive switch) and meaning in table order; no predicate exported. Design names the export,
   its type and the kind literals.
7. **Command description (settled in direction):** names the reference's four sections instead of
   `"the footer's"`. Design writes the exact literal.
