# Tasks

## File Boundary

### Create

- `extensions/jefferson/reference-modifiers.ts` — Modifiers section builder exporting `modifiersPage: SectionBuilder`: builds the statement row (`lead`), groups `listedModifiers()` (`String`, `Text attributes`, `Number`) in `owner-rulings.md` R1 order via kind-keyed records, renders live `Colours` sorted by UTF-16 code unit from `inputs.theme.colors`, renders live `$bar(contextPercent)` via per-call `instrumentBindings`'s `drawn`, and emits static `$timed(notice, 8)` from its own constants without binding or resolving `$timed` (`design.md` Module & File Placement, D2, D4, D5, D7, D8).

### Modify

- `extensions/jefferson/format.ts` — Add required `readonly meaning: string` to every variant of private `Modifier` (`:65-68`) and all 20 mappings in `MODIFIERS` (`:75-98`); add private exhaustive `modifierKind` (`satisfies never`); export `ModifierKind`, `ListedModifier`, and `listedModifiers()`. Keep `Modifier`, `MODIFIERS`, `mutate`, `fills`, and `MODIFIERS.get` (`:398`) private and unchanged (`design.md` D3).
- `extensions/jefferson/configuration.ts` — Add required `readonly locale: string | undefined` to `Configuration` (`:151-183`) and `NormalizedDocument` (`:902-911`), return validated `locale` from `normalizeDocument` (`:957`, `:1046-1048`), and set `locale: normalized.locale` on accepted reads and `locale: undefined` on the none, unreadable, and rejected returns of `readConfiguration` (`:1096-1169`) (`design.md` D6).
- `extensions/jefferson/components/reference/reference-lines.ts` — Add `"modifiers"` to `SectionKey` (`:10`) (`design.md` D1).
- `extensions/jefferson/components/reference/reference-sections.ts` — Move `writeNumber` directly under `NUMBER_TEXT`/`NUMBER_WIDTH` with its comment and updated file-header comment; export `MODIFIER_BAR_WIDTH` and `writeNumber` only; add `MODIFIERS_HEADERS`, `modifiersPlan`, and `SECTIONS.modifiers` (`:132-149`) (`design.md` D1, D5, D8, D9).
- `extensions/jefferson/reference-variables.ts` — Delete private `writeNumber` (`:175-182`) and import `writeNumber` from `./components/reference/reference-sections.ts` (`design.md` D5).
- `extensions/jefferson/components/reference/reference-view.ts` — Build `remembered` (`:174-178`) dynamically from `Object.keys(SECTIONS)` as `Record<SectionKey, Remembered>` instead of a three-key literal (`design.md` D1).
- `extensions/jefferson/reference-content.ts` — Import `modifiersPage` from `./reference-modifiers.ts` and add `modifiers: modifiersPage` to `BUILDERS` (`:40-44`) (`design.md` D1).
- `extensions/jefferson/startup.ts` — Update `/jefferson` command description (`:134`) to `"Show variables, instruments, rows and modifiers over the transcript"`, and append `theme.colors` token enumeration to the existing theme pin comment (`:75-78`) (`design.md` D7, D10).
- `tests/format.test.ts` — Import `listedModifiers`, add `meaningOf`, update the three parse expectations (`:199-203`, `:430-435`, `:468-472`) with `meaning` (`design.md` D3), and verify `listedModifiers()`.
- `tests/configuration.test.ts` — Assert `Configuration.locale` across the four `FileState` kinds and an accepted file with no `locale` (`design.md` D6).
- `tests/fake-theme.ts` — Export `FOREGROUNDS` and `BACKGROUNDS`, leaving `fakeTheme()` and `themeFor()` unchanged (`design.md` Module & File Placement).
- `tests/reference-content.test.ts` — Add Modifiers builder tests for groups/meanings, live examples, empty/valueless variables, no live sample, statement row, `locale` differential, `Colours`, and `Visuals` (`design.md` Module & File Placement).
- `tests/reference-view.test.ts` — Update `redgreen S4` (`:737`) menu bar literal and transitions; add Modifiers dispatch, hints, heading-skipping, `remembered`, truecolor escape-state (`inverse` included), width table, fixed-facts width stability, and narrow-width copy tests (`design.md` Module & File Placement).
- `tests/jefferson.test.ts` — Update export pins (`:670-673` and `:689-690`, plus builder insertion after `:695`) for `format.ts`, `reference-sections.ts`, and `reference-modifiers.ts`; update string-mutation pin regex (`:1563`); retitle and update `redgreen S9` (`:156-160`); add `writeNumber` single-home pin, builder-scoped quoted modifier/colour pins, and end-to-end `/jefferson` Modifiers test (`design.md` Module & File Placement, D3, D5, D7, D10).

### Delete

None.

## Spec Scenario Coverage

Each label `A<n>` that a task attaches to a new test names that test, whose title begins `redgreen M<n> ` (`A13b`, `A14b`, `A17b`, `A21`, `A22` included; for example, `A5` is `redgreen M5 …`), because the `A`, `redgreen A` and `E` prefixes already title other tests in `tests/` and `redgreen M` titles none at `667a41f`.

`A5` titles two tests: the `listedModifiers()` test in `tests/format.test.ts` (1.1) and the builder test in `tests/reference-content.test.ts` (4.1).

`A3` (4.3) and `A6` (1.2) name `pnpm typecheck` probes, not tests. `A19` stays the retitled `redgreen S9`.

| `specs/reference-overlay/spec.md` requirement & scenario | Task(s) | Proving test(s) & `redgreen-derek.md` label |
|---|---|---|
| **A section is chosen by a letter key** — Opening on Variables | 4.1, 4.2, 5.3 | `tests/reference-view.test.ts` (`V7`, `redgreen S4`, `redgreen S5`, Modifiers `A1`) & `tests/jefferson.test.ts` (`E1 the jefferson command opens the reference overlay on Jefferson's tab`, `A22`) |
| Each section's own letter | 4.1, 4.2, 4.5 | `tests/reference-view.test.ts` (`A1`, `redgreen S5`, `i`/`r`/`m` sequence) & `tests/jefferson.test.ts` (`A22`) |
| A letter no section takes | 4.2, 4.5 | `tests/reference-view.test.ts` (`A2` / unknown lowercase letter no-op) |
| A letter another key takes | 4.2, 4.5 | `tests/reference-view.test.ts` (`V14`, `V28`, `A2` `j` & `A18` `c`) |
| The letter of the section already open | 4.2, 4.5 | `tests/reference-view.test.ts` (`redgreen S5`, `A1`/`A2` `m` when Modifiers open) |
| The hints at the narrowest whole-art render | 4.2, 4.5 | `tests/reference-view.test.ts` (`V8`, `A2` at 76 columns) |
| The hints in Rows | 4.2, 4.5 | `tests/reference-view.test.ts` (`redgreen S6`, verified beside `A2`) |
| The hints in Modifiers | 4.2, 4.5 | `tests/reference-view.test.ts` (`A2` hints `esc close · j k arrows move · enter copy`) |
| An uppercase section letter | 4.2, 4.5 | `tests/reference-view.test.ts` (`A2` `M` does nothing) |
| **The header shows the sections with their letters** — The menu bar's letters | 4.2, 4.5 | `tests/reference-view.test.ts` (`redgreen S4`, `A1`) |
| Where the menu bar sits | 4.2, 4.5 | `tests/reference-view.test.ts` (`redgreen S4`, `A1`) |
| Moving the mark | 4.2, 4.5 | `tests/reference-view.test.ts` (`redgreen S4`, `A1` `i`/`r`/`m`) |
| **Modifiers is one page with five group headings** — Five groups in order | 4.1, 4.2, 4.5 | `tests/reference-content.test.ts` (`A5`) & `tests/reference-view.test.ts` (`A1`) |
| The tab keys in Modifiers | 4.2, 4.5 | `tests/reference-view.test.ts` (`A2` `tab` & `\u001b[Z`) |
| Headings are skipped | 4.2, 4.5 | `tests/reference-view.test.ts` (`A2` `j`/`k` across all 5 headings) |
| Statement names the example variables | 4.1, 4.5 | `tests/reference-content.test.ts` (`A11`) |
| **Modifiers reads its modifier groups from the format language's one table** — The three modifier groups | 1.1, 4.1, 4.5 | `tests/format.test.ts` & `tests/reference-content.test.ts` (`A5`) |
| A modifier added to the table | 1.1, 1.2, 4.1, 4.4 | `pnpm typecheck` (`A6` `satisfies never`, `Record<ModifierKind, string>` via 4.4's `| "probe"` probe on `GROUP_HEADINGS` and `EXAMPLE_VARIABLE`) & `tests/reference-content.test.ts` (`A5` table-order parity) |
| One home for modifier names | 1.1, 4.1, 4.4, 4.5 | `tests/jefferson.test.ts` (`A7`: modifier pins + `reference-modifiers.ts` quoted-name pin) |
| Every modifier carries a meaning | 1.1, 1.2, 4.1, 4.5 | `tests/format.test.ts` (`A5`, the `listedModifiers()` test), `tests/reference-content.test.ts` (`A5`), & `pnpm typecheck` (`A6`, 1.2's first probe) |
| **Modifiers draws each live example through the format language** — String and attribute examples | 4.1, 4.5 | `tests/reference-content.test.ts` (`A8`) & `tests/reference-view.test.ts` (`A4`) |
| Highlighting a styled example | 4.1, 4.2, 4.5, 6.1 | `tests/reference-content.test.ts` (`A8`, the builder's escape state), `tests/reference-view.test.ts` (`A4` byte-level truecolor/inverse) & Joel's live observation (`6.1`) |
| No provider variable | 4.1, 4.5 | `tests/reference-content.test.ts` (`A8`, `A9` with `OWN_EXTENSION` only) |
| Nothing has registered | 4.1, 4.5 | `tests/reference-content.test.ts` (`A9` empty `createRegistry()`) |
| An example variable with no value | 4.1, 4.5 | `tests/reference-content.test.ts` (`A10` `model: undefined` & `totals: undefined`) |
| **Number examples use the configuration's locale** — A configured locale override | 2.1, 4.1, 4.5 | `tests/configuration.test.ts` (`A13`), `tests/reference-content.test.ts` (`A13b`), `tests/jefferson.test.ts` (`A22`) |
| A rejected or absent configuration file | 2.1, 4.1, 4.5 | `tests/configuration.test.ts` (`A13`) & `tests/reference-content.test.ts` (`A13b`, `machine-locale.ts` parity) |
| An accepted file with no locale | 2.1, 4.1, 4.5 | `tests/configuration.test.ts` (`A13`) & `tests/reference-content.test.ts` (`A13b`) |
| **Colours lists the running theme's foreground colours** — Foreground colours without modifier collisions | 4.1, 4.5 | `tests/reference-content.test.ts` (`A14`) |
| Colours matches parsed theme foreground modifiers | 4.1, 4.5 | `tests/reference-content.test.ts` (`A14` oracle + `parseFormat` differential) |
| Two themes with different key orders | 4.1, 4.5 | `tests/reference-content.test.ts` (`A14b`) |
| Modifiers holds no list of pi's colour names | 4.1, 4.4, 4.5 | `tests/jefferson.test.ts` (`A15` `FOREGROUNDS` quoted-name & theme-file pin) |
| **Visuals shows a live bar and a static timed description** — The live bar at a small fixed width | 4.1, 4.5, 6.1 | `tests/reference-content.test.ts` (`A16` bar parity across `43.2`, `69`, `70`, `89`, `90`, `undefined`, `null`) & Joel (`6.1`) |
| The timed visual is described, not live | 4.1, 4.5, 6.1 | `tests/reference-content.test.ts` (`A16` notice at `0` vs `8_000` ms) & Joel (`6.1`) |
| Both visuals parse | 4.1, 4.5 | `tests/reference-content.test.ts` (`A16` `parseFormat`) |
| **Modifiers copies each line ready to paste in a format** — Copying a modifier | 4.2, 4.5, 6.1 | `tests/reference-view.test.ts` (`A18` `\|group` via `enter`), Joel (`6.1`) |
| Copying a theme colour | 4.2, 4.5 | `tests/reference-view.test.ts` (`A18` `\|accent` via `c`) |
| Copying each visual | 4.2, 4.5 | `tests/reference-view.test.ts` (`A18` bar via `enter`, timed via `c`) |
| Copying when the written column clips | 4.2, 4.5 | `tests/reference-view.test.ts` (`A18` render `27` bar line) |
| **Modifiers' columns and widths come from fixed facts** — One table's header | 4.2, 4.5 | `tests/reference-view.test.ts` (`A1` at render `120`) |
| A live example that changes length | 4.2, 4.5 | `tests/reference-view.test.ts` (`A17b` 48-col vs 1-col `texts[1]` at `76`) |
| The width where the meaning column drops | 4.2, 4.5 | `tests/reference-view.test.ts` (`A17` at render `60`) |
| One column either side of the meaning threshold | 4.2, 4.5 | `tests/reference-view.test.ts` (`A17` at renders `59` and `61`) |
| The width where the example column drops | 4.2, 4.5 | `tests/reference-view.test.ts` (`A17` at render `40`) |
| One column either side of the example threshold | 4.2, 4.5 | `tests/reference-view.test.ts` (`A17` at renders `39` and `41`) |
| **Modifiers draws without a live sample** — No live sample | 4.1, 4.5 | `tests/reference-content.test.ts` (`A12` `sampledAt: undefined`) |

---

## 1. Format table metadata and projection

- [x] 1.1 Write failing tests and stated pin updates for `format.ts` meanings and `listedModifiers` (`redgreen-derek.md` Base measurements / Gaps #1, `A5`, `A6`, `A7`):
  - **Failing tests before code:**
    - In `tests/format.test.ts`: import `listedModifiers` from `../extensions/jefferson/format.ts`, define `const meaningOf = (name: string): string | undefined => listedModifiers().find(one => one.name === name)?.meaning;`, and update the three existing deep-equality parse expectations (`a literal the trim empties is dropped and the trim goes on to the next segment` at `:199-203`, `that name after another modifier is the colour, not the form` at `:430-435`, and `dim keeps its meaning where the theme carries a dim colour too` at `:468-472`) to include `meaning: meaningOf("dim")` / `meaningOf("bold")` / `meaningOf("dim")` (`redgreen-derek.md` Base measurements / Gaps #1).
    - In `tests/format.test.ts`: add a test asserting `listedModifiers()` returns all 20 modifiers in `MODIFIERS` table order with exact `(name, kind, meaning)` matching `design.md` D3, every `meaning` is non-empty and `<= 40` columns, no predicate or raw `MODIFIERS` map leaks, and mutating the returned array does not mutate subsequent `listedModifiers()` calls (`A5`; the typecheck half, `A6`, is 1.2's probes).
    - In `tests/jefferson.test.ts`: update the `../extensions/jefferson/format.ts` export pin (`:670-673`, keeping alphabetical order) by adding `"listedModifiers"`, and update the string-mutation pin (`:1563`, inside the test opening at `:1557`) to match `new RegExp(\`\\["${name}", \\{ mutate: ${binding}, meaning: "[^"]+" \\}\\]\`)` (`A7`).
  - **Boundary cases:** none (all 20 static modifiers, returned array isolation).
  - **Verification:** Run `node --test tests/format.test.ts` and `node --test tests/jefferson.test.ts` and confirm the updated expectations, new `listedModifiers()` test, and export/mutation pins fail at base (`pnpm typecheck` also fails on `listedModifiers` missing).

- [x] 1.2 Add required `meaning` to `Modifier`/`MODIFIERS` and export `listedModifiers` in `extensions/jefferson/format.ts` (`design.md` D3; `redgreen-derek.md` `A5`, `A6`, `A7`):
  - **Production change (zero new logging; boundary behavior unchanged):**
    - Add `readonly meaning: string` to the two inline variants of `Modifier` (`format.ts:65-68`), and make the third member `NumberFilling & { readonly meaning: string }`, leaving `NumberFilling` itself (`:59-63`) unchanged.
    - Add the exact `design.md` D3 `meaning` literal to each of the 20 pairs in `MODIFIERS` (`:75-98`), with each entry written on one line as `{ <existing payload>, meaning: "..." }` (for the three string mutations, that puts `mutate` first, as task 1.1's regex expects):
      - `bold`: `"Adds the bold text attribute"`
      - `dim`: `"Adds the dim (faint) attribute"`
      - `italic`: `"Adds the italic text attribute"`
      - `underline`: `"Adds the underline attribute"`
      - `inverse`: `"Swaps foreground and background"`
      - `strikethrough`: `"Adds the strikethrough attribute"`
      - `capitalize`: `"Upper-cases the first character only"`
      - `upper`: `"Upper-cases the whole value"`
      - `lower`: `"Lower-cases the whole value"`
      - `group`: `"Adds locale separators to a number"`
      - `compact`: `"Short compact form of a number"`
      - `long`: `"Long word form of a number"`
      - `currency`: `"Formats US dollars in the locale"`
      - `percent`: `"Formats a 0–100 number as %"`
      - `bytes`: `"Formats bytes on a base-1000 scale"`
      - `duration`: `"Formats seconds into d, h, m, s"`
      - `round`: `"Rounds a number to nearest whole"`
      - `decimal`: `"Fixes a number to two decimals"`
      - `sign`: `"Shows + or - on a non-zero number"`
      - `accounting`: `"Locale accounting form on a number"`
    - Add private exhaustive `modifierKind(modifier: Modifier): ModifierKind` (`"style" in modifier` -> `"attribute"`, `"mutate" in modifier` -> `"string"`, `"fills" in modifier` -> `"number"`, ending with `return modifier satisfies never`, so omitting `meaning` or adding an unmapped `Modifier` variant fails `pnpm typecheck`, proving `A6`).
    - Export `ModifierKind` (`"string" | "attribute" | "number"`), `ListedModifier` (`{ readonly name: string; readonly kind: ModifierKind; readonly meaning: string }`), and `listedModifiers(): readonly ListedModifier[]`. Keep `Modifier`, `MODIFIERS`, `mutate`, `fills`, and `MODIFIERS.get` (`:398`) private and unchanged; export no predicate.
  - **Verification (Group 1 gate):** Run `pnpm typecheck` and full `pnpm test`; confirm `pnpm typecheck` is silent and every test passes (`tests/format.test.ts` and `tests/jefferson.test.ts` pins green). Also run two probes in `extensions/jefferson/format.ts`, reverting each afterwards:
    1. Write the `bold` entry without `meaning`; `pnpm typecheck` must fail at that entry.
    2. Add the union member `{ readonly pad: number; readonly meaning: string }` to `Modifier`; `pnpm typecheck` must fail at `modifierKind`'s `satisfies never`, with TS2322 and TS1360.

## 2. Configuration `locale` exposure

- [x] 2.1 Write failing test for `Configuration.locale` across the four `FileState` kinds and an accepted file with no `locale` (`redgreen-derek.md` `A13`):
  - **Failing test before code:**
    - In `tests/configuration.test.ts`: add a test asserting `configuration.locale` across the four `FileState` kinds and an accepted file with no `locale`, using `readDocument` (`:65`) for cases 1, 2, 4 (`readDocument("{")`, as `:4005`) and 5, and `readConfiguration(configurationSource({ agentPath: join(dir, "missing-agent.json"), projectPath: join(dir, "missing-project.json"), projectTrusted: true, theme: fakeTheme() }).source)` over a `mkdtempSync` directory for case 3 (as `:3997-4004` does):
      1. Accepted configuration setting `"locale": "de-DE"` (`readDocument`) -> `locale === "de-DE"`.
      2. Accepted configuration with no `locale` (`readDocument({ rows: [] })`) -> `locale === undefined`.
      3. Absent agent and project files (`file.kind === "none"`, `readConfiguration(configurationSource(...).source)`) -> `locale === undefined`.
      4. Unreadable configuration (`readDocument("{")`, `file.kind === "unreadable"`) -> `locale === undefined`.
      5. Rejected configuration setting valid `"locale": "de-DE"` alongside an invalid setting such as `rowGap: 99` (`readDocument`, `file.kind === "rejected"`) -> `locale === undefined`.
  - **Boundary cases:** absent file, unreadable JSON, rejected file carrying a valid `"locale"`, accepted file omitting `"locale"`, accepted file overriding `"locale"`.
  - **Verification:** Run `pnpm typecheck` and `node --test tests/configuration.test.ts`; confirm failure on missing `Configuration.locale` (`A13`).

- [x] 2.2 Expose required `locale: string | undefined` on `Configuration` (`extensions/jefferson/configuration.ts`; `design.md` D6; `redgreen-derek.md` `A13`):
  - **Production change (zero new logging; existing warning/rejection boundary behavior unchanged):**
    - Add required `readonly locale: string | undefined` to `Configuration` (`:151-183`) and `NormalizedDocument` (`:902-911`).
    - Include `locale` (computed at `:957`) in `normalizeDocument`'s return object (`:1046-1048`).
    - In `readConfiguration` (`:1096-1169`), return `locale: normalized.locale` on the accepted return and `locale: undefined` on the none, unreadable, and rejected returns (required typing forces compiler check on all four return sites).
  - **Verification (Group 2 gate):** Run `pnpm typecheck` and full `pnpm test`; confirm `pnpm typecheck` is silent and every test passes (`A13` green).

## 3. Shared reference constants and `writeNumber` relocation

- [x] 3.1 Update `reference-sections.ts` export pin and add `writeNumber` single-home pin (`tests/jefferson.test.ts`; `redgreen-derek.md` `A7`, `A16`, `A20`, Gap #5):
  - **Failing tests before code:**
    - In `tests/jefferson.test.ts`: update the pinned export array for `../extensions/jefferson/components/reference/reference-sections.ts` (`:689-690`, alphabetical order) to `["DRAWN_TEXT", "GAP", "MODIFIER_BAR_WIDTH", "NOT_DRAWN", "SECTIONS", "writeNumber"]` (`A7`, `A16`).
    - Add pin test `"redgreen M20 writeNumber has one home, and it is the reference's own table module"` scanning shipped files under `extensions/jefferson/` for `/\bfunction writeNumber\b/` (avoiding false matches like `function writeNumberOf`) and asserting it matches `["components/reference/reference-sections.ts"]` alone (`A20`, Gap #5).
  - **Boundary cases:** none.
  - **Verification:** Run `node --test tests/jefferson.test.ts`; confirm both tests fail at base (pointing at missing exports in `reference-sections.ts` and `function writeNumber` in `reference-variables.ts`).

- [x] 3.2 Move `writeNumber` and export `MODIFIER_BAR_WIDTH` (`extensions/jefferson/components/reference/reference-sections.ts`, `extensions/jefferson/reference-variables.ts`; `design.md` Module & File Placement, D5, D8; `redgreen-derek.md` `A16`, `A20`):
  - **Production change (relocation, with `return NOTHING;` written `return "";`, and `MODIFIER_BAR_WIDTH`; zero `Intl`, zero `format.ts` changes):**
    - In `extensions/jefferson/components/reference/reference-sections.ts`:
      - Update the file-header comment to note that builders import constants and `writeNumber` from it and that it admits the `Number` column's writing beside literals and arithmetic (`design.md` Module & File Placement).
      - Export `writeNumber(number: number | undefined): string` directly under `NUMBER_TEXT`/`NUMBER_WIDTH` (writing `return "";` where it returned `NOTHING`), with a comment naming it the reference's one plain writing of a number read by Variables' `Number` column and Modifiers' statement row, using no `Intl` and never a format-language rule since `|decimal` is the language's (`design.md` D5).
      - Export `MODIFIER_BAR_WIDTH = 10` (`design.md` D8).
    - In `extensions/jefferson/reference-variables.ts`: delete private `writeNumber` (`:175-182`) and import `writeNumber` from `./components/reference/reference-sections.ts` (`reference-variables.ts` keeps its own `NOTHING` for its other readers at `:132-144`).
  - **Verification (Group 3 gate):** Run `pnpm typecheck` and full `pnpm test`; confirm `pnpm typecheck` is silent and every test passes (`A20` and export pin green).

## 4. Modifiers section wiring, view memory fix, and builder

- [x] 4.1 Write failing builder, pin, and end-to-end tests and export theme token tables (`tests/fake-theme.ts`, `tests/reference-content.test.ts`, `tests/jefferson.test.ts`; `redgreen-derek.md` `A5`, `A7`, `A8`, `A9`, `A10`, `A11`, `A12`, `A13b`, `A14`, `A14b`, `A15`, `A16`; `A22`):
  - **Test fixture change:**
    - In `tests/fake-theme.ts`: export existing `FOREGROUNDS` and `BACKGROUNDS` constants without modifying their keys/values or `fakeTheme()`/`themeFor()`.
  - **Failing tests before code in `tests/reference-content.test.ts`:**
    - Import `Theme` from `@earendil-works/pi-coding-agent`, `instrumentBindings` from `../extensions/jefferson/components/instruments/instrument-binding.ts`, `OFFERED_OPTIONS` from `../extensions/jefferson/components/instruments/instrument.ts`, `MODIFIER_BAR_WIDTH` from `../extensions/jefferson/components/reference/reference-sections.ts`, `foregroundCheck`, `listedModifiers`, and `parseFormat` from `../extensions/jefferson/format.ts`, and `BACKGROUNDS`, `FOREGROUNDS`, `themeFor` from `./fake-theme.ts`; add a local helper `modifiersInputs(sample, registry, configuration = readThroughSource(undefined).configuration, theme = themeFor("truecolor"))` building `ReferenceInputs` with a no-op `record` (default configuration is no file, as `inputsOf` uses), and define one sample `numbered = { ...live, totals: { input: 100_000, output: 20_000, cacheRead: 5_000, cacheWrite: 0, cost: 0.5 } }` with totals summing to 125,000 and `live`'s own `model: "claude-opus-4"`. Every Modifiers case builds its inputs with `modifiersInputs`, never with `inputsOf` or `inputsFrom` (`:265-279`). Those hand `fakeTheme()`, which has no `colors`, so the builder's `Object.keys(inputs.theme.colors)` throws a `TypeError` (measured; design D7 keeps `fakeTheme()` unchanged).
    - **`A5` (five headings, groups, and meanings from `listedModifiers`):** call `referenceContent(..., "modifiers", undefined)`; assert headings equal `["String", "Text attributes", "Number", "Colours", "Visuals"]`; assert lines under `String`, `Text attributes`, `Number` equal `listedModifiers()` filtered by kind in table order and match a literal 20-item oracle of `design.md` D3 (`id === name === shownName === \`|${name}\`` and `texts[2] === meaning`).
    - **`A8` (live examples via format language):** on `numbered` with `readThroughSource({ locale: "en-US" }).configuration`, assert `|capitalize` (`Claude-opus-4`), `|upper` (`CLAUDE-OPUS-4`), `|lower` (`claude-opus-4`), `|group` (`125,000`), and `|percent` (`125000%`); for each `listedModifiers()` member of kind `attribute`, assert `texts[1] === themeFor("truecolor").style("claude-opus-4", { [name]: true })`; and assert that no line's `texts.join("")` matches `/\x1b\[(0|4[89])[;m]/`, which covers every example and every styled `Colours` name.
    - **`A9` (no provider variable & nothing registered):** assert `OWN_EXTENSION`-only registry draws every modifier, colour, and bar example from Jefferson's variables; assert empty `createRegistry()` draws every modifier, colour, and bar example `""` without throwing while keeping static `$timed(notice, 8)` description/meaning and `Examples: $totalTokens · $model`.
    - **`A10` (valueless example variables):** with live `sample` carrying `model: undefined` (and `totals` present), assert `String`, `Text attributes`, and `Colours` examples draw `""` without throwing while `Number` still reads `$totalTokens`; with `totals: undefined` (and `model` present), assert `Number` examples draw `""` without throwing while `$model` groups still draw, and assert `tab.lead === "Examples: $totalTokens · $model: claude-opus-4"`.
    - **`A11` (statement row):** assert `tab.sentence === undefined` and `tab.lead` formats `$totalTokens` before `$model` (`"Examples: $totalTokens: 125k (125000) · $model: claude-opus-4"` on `numbered` when distinct, `"Examples: $totalTokens: 0 · $model: claude-opus-4"` when `text === writeNumber`, `"Examples: $totalTokens: 0 · $model"` with `model: ""` and totals of `0`, `"Examples: $totalTokens · $model"` when unregistered, and assert `$totalTokens` index precedes `$model`).
    - **`A12` (no live sample):** with `sampledAt: undefined`, `totals: undefined`, `contextUsage: undefined`, `model: undefined`, assert statement row reads `"Examples: $totalTokens · $model"`, all modifier and `$bar` examples are `""`, while all five groups, copy texts, styled `Colours` names in their own foreground colours, `$timed` constant texts, and all modifier/bar meanings match the live-sample frame.
    - **`A13b` (`Number` locale differential):** pass each read's `.configuration` as `modifiersInputs`' third argument, with `registryOf(...own)` and `numbered`:
      1. `readThroughSource({ locale: "de-DE" })`;
      2. `readThroughSource({ locale: "en-US" })`, for non-vacuity (`|group` is `125,000`, against `de-DE`'s `125.000`);
      3. the four reads with no locale: `readThroughSource({ rows: [] })`, `readThroughSource(undefined)`, `readThroughSource("{")`, and `readThroughSource({ locale: "de-DE", rowGap: 99 })`.
      First assert each read's `file.kind` in the order above (`accepted`, `accepted`, `accepted`, `none`, `unreadable`, `rejected`), then compare all 11 `Number` rows' `texts[1]` against placed `$totalTokens|<name>` instruments bound through `instrumentBindings`: reads 1 and 2 against placed bindings built with that read's locale, and all four reads with no locale against a placed binding built with no `locale` argument (consistent with `tests/fixtures/machine-locale.ts` C10).
    - **`A14` & `A14b` (`Colours`):** under each `mode` (`"truecolor"` and `"256color"`), with `theme = themeFor(mode)`, assert `Colours` matches `Object.keys(FOREGROUNDS)` minus `listedModifiers()` names sorted by code unit, matches every `theme.colors` key where `parseFormat(lookup, \`$model|${key}\`, foregroundCheck(theme))` produces a segment with `colour === key`, includes `|accent` with `texts[0] === theme.style("|accent", { fg: "accent" })` and `texts[1] === theme.style("claude-opus-4", { fg: "accent" })`, omits `selectedBg` and `dim` (`dim` once under `Text attributes`), and has `texts[2] === ""`. For `A14b`, construct `themeA = themeFor("truecolor")` and `themeB = new Theme({ ...FOREGROUNDS, accent: "" }, BACKGROUNDS, "truecolor")`, assert `Object.keys(themeA.colors)` differs from `Object.keys(themeB.colors)` first, then assert Modifiers' `Colours` lines are identical on both.
    - **`A16` (`Visuals`):** assert `MODIFIER_BAR_WIDTH === 10`; compare `$bar(contextPercent)` `texts[1]` against placed `$bar(contextPercent)` (`OFFERED_OPTIONS`, width `MODIFIER_BAR_WIDTH`) at `43.2`, `69`, `70`, `89`, `90`, `contextUsage: undefined` (`""`), and `percent: null` (`\x1b[2m░░░░░░░░░░\x1b[22m`), with `texts[2] === "Fills to the number's share"`; verify `$timed(notice, 8)` with a sample carrying a showing `notice: { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } }` at `sampledAt: 0` and 8,000 ms later (`sampledAt: 8_000`, `instants.notice = 0`) keeps identical `name`, `texts[0] === "$timed(notice, 8)"`, `texts[1] === "shows 8s, then hides"`, and `texts[2] === "Shows after each change"`; assert `parseFormat` parses both `$bar(contextPercent)` and `$timed(notice, 8)` without error.
  - **Failing pin and end-to-end tests before code in `tests/jefferson.test.ts`:**
    - Export-pin entry: add `["../extensions/jefferson/reference-modifiers.ts", ["modifiersPage"]]` after `:695`. It is red while the file is missing.
    - **`A7` (`redgreen M7 …`, builder-scoped modifier-name pin):** `assert.ok(existsSync(builder), "the Modifiers builder is a shipped file")`, then for every `listedModifiers()` name assert that neither `"<name>"` nor `'<name>'` appears in the builder's source (`listedModifiers` is a static import from `../extensions/jefferson/format.ts`).
    - **`A15` (`redgreen M15 …`, colour pin):** the same `existsSync` assertion, `assert.equal(/from "(node:)?fs(\/promises)?"/.test(source), false, "the builder imports no file reader, so it reads no theme file")`, then assert no `Object.keys(FOREGROUNDS)` name appears quoted in the builder (`FOREGROUNDS` joins the file's `./fake-theme.ts` import).
    - **`A22` (`redgreen M22 …`, end-to-end `/jefferson` Modifiers test):**
      - Import `themeFor` into the file's `./fake-theme.ts` import.
      - Setup: `const agentDir = useTempAgentDir(t)` and `writeAgentDocument(agentDir, { locale: "de-DE", instruments: { tokens: { format: "$totalTokens|group", label: "" } }, rows: [[{ instrument: "tokens" }]] })` (`groupedDocument` pattern at `tests/configuration.test.ts:3112-3118`); `const h = harness()`, then `h.start({ model: { provider: "anthropic", id: "claude-opus-4" }, contextUsage: { tokens: 140_000, contextWindow: 200_000, percent: 70 }, entries: [usageEntry(125_000, 0)], terminal: { rows: 100, columns: 120 } })` (`100` rows gives `98` usable, the art shown and an `85`-row body, enough for the `75` lines; measured, `89` rows cannot hold them).
      - Oracle: `const placed = stripTerminalSequences(session.lines(120)[0] ?? "").trim()` (the footer's own `$totalTokens|group` in `de-DE`, so no ICU string is pinned).
      - Open the section:
        - `await session.command("")`;
        - `const overlay = onlyOverlay(session)`;
        - `overlay.component!.render(120)`;
        - `overlay.component!.handleInput("m")`;
        - `let lines = overlay.component!.render(120)`.
        These calls follow `redgreen S10` (`tests/jefferson.test.ts:110-113`). Do not add any session method or local render or input helper.
      - First-frame assertions (reading cells at the header's label columns via a local `cellUnder(lines, written, label)` helper, following `showsOf` at `:59`):
        - the five headings are drawn, in order;
        - a line includes `Examples: $totalTokens`;
        - the `|group` line's `Example` cell equals `placed`;
        - a line's written text is `|accent`;
        - `|dim` is written exactly once, and `|selectedBg` never;
        - the `$bar(contextPercent)` line contains `themeFor("truecolor").getFgAnsi("warning")`;
        - the `$timed(notice, 8)` line's `Example` cell is `shows 8s, then hides`.
      - Update the session: set `session.host.contextUsage = { tokens: 180_000, contextWindow: 200_000, percent: 90 }`, and call `h.dispatch({ type: "model_select", model: { provider: "anthropic", id: "claude-sonnet-4" } })`.
      - On the next `lines = overlay.component!.render(120)`, without reopening: the bar line contains `getFgAnsi("error")`, the `|upper` line's `Example` cell is `CLAUDE-SONNET-4`, and `session.notified` deep-equals `[]`.
  - **Boundary cases:** empty `createRegistry()`, `OWN_EXTENSION` only, `model: undefined`, `model: ""`, `totals: undefined`, `totals` at `0` (`text === number`), `sampledAt: undefined`, `contextUsage: undefined`, `percent: null`, `69`/`70`/`89`/`90` thresholds, showing `notice` at `0` and `8_000` ms, `de-DE`/`en-US`/absent/unreadable/rejected/no-locale files, `256color`/`truecolor`/reordered `Theme`, configured `"de-DE"` override at 100 terminal rows, live re-render after host state change.
  - **Verification:** Run `node --test tests/reference-content.test.ts` and `node --test tests/jefferson.test.ts` and confirm the new `tests/reference-content.test.ts` tests fail at the content seam before implementation, the export pin and `A7`/`A15` fail while `reference-modifiers.ts` is missing, and `A22` fails at base with `every heading is drawn`.

- [x] 4.2 Write failing view tests and update `redgreen S4` (`tests/reference-view.test.ts`; `redgreen-derek.md` `redgreen S4`, `A1`, `A2`, `A4`, `A17`, `A17b`, `A18`; `A21`):
  - **Failing tests before code in `tests/reference-view.test.ts`:**
    - Keep imports confined to `./components/reference/` and `./fake-theme.ts` (matching `tests/reference-view.test.ts` boundaries).
    - Update `redgreen S4` (`:737`) expected menu bar string to `"v variables · i instruments · r rows · m modifiers"` and extend its mark-movement assertions to handle `"m"` (`accent` on `m modifiers`, `muted` on the other three).
    - Add helper `modifiersContent(example = "claude-opus-4")` (mirroring `rowsContent`, with `sources: []`, `lead: "Examples: $totalTokens · $model"`, and `id`, `name`, and `shownName` all equal to the written text; there is no `modifiersPlanAt` or header-measuring helper for Modifiers), with this ordered list of `tab.lines` (there are 16 entries):
      1. `{ kind: "heading", text: "String" }`
      2. `|capitalize`: example `Claude-opus-4`
      3. `{ kind: "heading", text: "Text attributes" }`
      4. `|bold`, `|dim`, `|italic`, `|underline`, `|inverse`, `|strikethrough`: `texts[1]` is `themeFor("truecolor").style(example, { <attribute>: true })`
      5. `{ kind: "heading", text: "Number" }`
      6. `|group`: example `125,000`
      7. `{ kind: "heading", text: "Colours" }`
      8. `|accent`: `texts[0]` and `texts[1]` are styled `{ fg: "accent" }`, and `texts[2]` is `""`
      9. `{ kind: "heading", text: "Visuals" }`
      10. `$bar(contextPercent)`: example `████░░░░░░`, meaning `Fills to the number's share`
      11. `$timed(notice, 8)`: example `shows 8s, then hides`, meaning `Shows after each change`

      `factsOf` counts only `kind === "line"` entries (`reference-view.ts:116-121`), so the five headings leave `facts.widest` at 20.
    - **`A1` (Modifiers dispatch, header, first highlight):** assert `SECTIONS.modifiers` metadata (`letter: "m"`, `label: "modifiers"`, `hasSources: false`, `headers: ["Written", "Example", "Meaning"]`); verify opening on `v`, switching `i` -> `r` -> `m` hides prior tables, highlights `|capitalize`, and checks the column header row following `V8` (`:353-363` — never `headerRows`, which returns the art's rows): the column header row is the rendered line whose visible text includes `Written`; `Written`, `Example` and `Meaning` each appear exactly once in that row; and `visible(header).includes("Shows")` is `false` (the body's `Shows after each change` is not asserted against).
    - **`A2` (one page, no tabs, heading skipping, hints):** assert `tab`, `shift+tab` (`\u001b[Z`), `m` when open, `"M"`, and an unused lowercase letter (e.g. `"x"`) change nothing; assert hints at 76 columns equal `"esc close · j k arrows move · enter copy"` (and verify Rows hints still carry no `tab sources`); assert `j` and `k` skip all five headings (`String`, `Text attributes`, `Number`, `Colours`, `Visuals`) across group boundaries.
    - **`A21` (section memory):** move highlight inside Modifiers, switch to Variables and back to Modifiers, and assert Modifiers restores its remembered `id` with scroll offset reset.
    - **`A4` (truecolor escape-state & `inverse` selection):** render highlighted modifier/colour lines (`|bold`, `|dim`, `|italic`, `|underline`, `|inverse`, `|strikethrough`, `|accent` styled with `themeFor("truecolor").style(...)`) in `truecolor`; assert no example span emits `\x1b[48;`, `\x1b[49m`, or `\x1b[0m`, every `\x1b[0m` reset after `→ ` in the row immediately reopens `SELECTED` (`fg: "text"`, `bg: "selectedBg"`), and `|inverse` emits `\x1b[7m` and `\x1b[27m` inside its span while keeping `selectedBg` in force across marker, pads, and neighbouring columns.
    - **`A17` & `A17b` (width table, threshold headers, & fixed-facts stability):**
      1. **`A17` numbers:** assert D9's 13 rows (`120 -> [22, 26, 40]`, `94 -> [22, 26, 40]`, `90 -> [22, 26, 36]`, `76 -> [22, 26, 22]`, `74 -> [22, 26, 20]`, `61 -> [22, 13, 20]`, `60 -> [22, 12, 20]`, `59 -> [22, 26, 0]`, `41 -> [22, 13, 0]`, `40 -> [22, 12, 0]`, `39 -> [22, 0, 0]`, `28 -> [22, 0, 0]`, `27 -> [21, 0, 0]`) by calling the plan directly: `SECTIONS.modifiers.plan(render - 6, { widest: 20 })`, with a comment on the call explaining that `6` is the frame's 4 columns plus the gutter's 2 (`reference-view.ts:297`, `:312`) because the test cannot import either constant.
      2. **Threshold scenarios on the drawn header:** render the hand-built `modifiersContent(...)` and assert on the drawn header that at `61` and `60` the `Meaning` label is drawn and at `59` it is not, at `41` and `40` the `Example` label is drawn and at `39` it is not, and the `Written` label is drawn at all six.
      3. **`A17b`:** render two contents at `76` that differ only in the length of `texts[1]` (48 columns and 1 column) and assert that the drawn header's label positions are identical.
    - **`A18` (copy texts & render-`27` clipped copy):** assert `\r` on `|group` copies `"|group"` and confirms `"copied |group"`, `c` on `|accent` copies `"|accent"` and confirms `"copied |accent"`, `\r` on `$bar(contextPercent)` copies `"$bar(contextPercent)"`, `c` on `$timed(notice, 8)` copies `"$timed(notice, 8)"`; at render `27`, assert the highlighted bar line draws `$bar(contextPercen…` while `c` puts `"$bar(contextPercent)"` whole on the clipboard (making no assertion on the confirmation row at render `27`, per `design.md`).
  - **Boundary cases:** widths `120`, `94`, `90`, `76`, `74`, `61`/`60`/`59`, `41`/`40`/`39`, `28`/`27`, `tab`/`shift+tab`/`M`/`m`/`x` keys, `|inverse` escape boundaries.
  - **Verification:** Run `pnpm typecheck` and `node --test tests/reference-view.test.ts`; confirm failures on missing `SECTIONS.modifiers` and updated `redgreen S4`.

- [x] 4.3 Wire `"modifiers"` in `SectionKey` and `SECTIONS`, and build `remembered` from `SECTIONS` (`extensions/jefferson/components/reference/reference-lines.ts`, `extensions/jefferson/components/reference/reference-sections.ts`, `extensions/jefferson/components/reference/reference-view.ts`; `design.md` D1, D9; `redgreen-derek.md` `A1`, `A3`, `A17`):
  - **Production changes:**
    - In `extensions/jefferson/components/reference/reference-lines.ts:10`: update `SectionKey` to `"variables" | "instruments" | "rows" | "modifiers"`.
    - In `extensions/jefferson/components/reference/reference-sections.ts`:
      - Define `MODIFIERS_HEADERS = ["Written", "Example", "Meaning"] as const`, `WRITTEN_MIN = 12`, `EXAMPLE_FLOOR = MODIFIER_BAR_WIDTH + GAP`, `EXAMPLE_TEXT = 24`, `EXAMPLE_MAX = EXAMPLE_TEXT + GAP`, `MEANING_MAX = 40`, and `MODIFIERS_MEANING_FROM = EXAMPLE_FLOOR + MEANING_MIN`.
      - Implement `modifiersPlan(shared: number, facts: SectionFacts): readonly number[]` per `design.md` D9 (`written = Math.min(shared, Math.max(WRITTEN_MIN, facts.widest + GAP))`; `rest = shared - written`; if `rest >= MODIFIERS_MEANING_FROM`, `example = Math.min(EXAMPLE_MAX, rest - MEANING_MIN)` and return `[written, example, Math.min(MEANING_MAX, rest - example)]`; otherwise return `[written, rest >= EXAMPLE_FLOOR ? Math.min(EXAMPLE_MAX, rest) : 0, 0]`).
      - Add `modifiers: { letter: "m", label: "modifiers", hasSources: false, headers: MODIFIERS_HEADERS, plan: modifiersPlan }` to `SECTIONS` (`:132-149`).
    - In `extensions/jefferson/components/reference/reference-view.ts:174-178`: replace the three-key `remembered` literal with dynamic construction over `Object.keys(SECTIONS) as SectionKey[]` typed as `Record<SectionKey, Remembered>` (closing part 2's fifth-edit-site debt; `A3`, `design.md` D1). Leave the rest of `reference-view.ts` untouched (no `SectionSpec` flag, no per-section branch).
  - **Verification:** Confirm `pnpm typecheck` now points only to `BUILDERS` missing `modifiers` in `reference-content.ts` (before 4.4 creates the builder), `reference-view.ts` compiles cleanly against the 4-key `SectionKey` (`A3`), and `node --test tests/reference-view.test.ts` passes in full. Also run the `A3` probe in `extensions/jefferson/components/reference/reference-view.ts`, reverting it afterwards:
    1. With `SectionKey` carrying `"modifiers"`, temporarily write `remembered` back as the three-key `variables`/`instruments`/`rows` literal typed `Record<SectionKey, Remembered>`.
    2. `pnpm typecheck` must add `TS2741` naming `modifiers` at `remembered`'s declaration in `reference-view.ts` (`:174` at base). That error is in addition to `reference-content.ts`'s `BUILDERS` error, which 4.4 closes.
    3. Restore D1's `Object.keys(SECTIONS)` record, and confirm that only the `reference-content.ts` error remains.

- [x] 4.4 Create `extensions/jefferson/reference-modifiers.ts` and wire `BUILDERS` (`extensions/jefferson/reference-content.ts`; `design.md` Module & File Placement, D2, D4, D5, D7, D8; `redgreen-derek.md` `A1`–`A18`, Gap #5):
  - **Production changes (boundary behavior & zero new logging):**
    - Create `extensions/jefferson/reference-modifiers.ts` exporting `modifiersPage: SectionBuilder`:
      - Imports: `OFFERED_OPTIONS` from `./components/instruments/instrument.ts`; `instrumentBindings` from `./components/instruments/instrument-binding.ts`; `import type { ReferenceHeading, ReferenceLine } from "./components/reference/reference-lines.ts"`; `MODIFIER_BAR_WIDTH`, `writeNumber` from `./components/reference/reference-sections.ts`; `foregroundCheck`, `listedModifiers`, `numberOf`, `plainText`, `type ModifierKind` from `./format.ts`; `import type { SectionBuilder } from "./reference-content.ts"` (add `ReferenceInputs` to the same type-only import if a private helper takes the inputs).
      - Bare variable key constants (never quoting `"$totalTokens"`, `"$model"`, or `"$contextPercent"`, and never quoting any modifier or colour name): `MODEL = "model"`, `TOTAL_TOKENS = "totalTokens"`, `BAR_VARIABLE = "contextPercent"`, `EXAMPLE_VARIABLE: Record<ModifierKind, string> = { string: MODEL, attribute: MODEL, number: TOTAL_TOKENS }`.
      - Group records in `owner-rulings.md` R1 order: write `GROUP_HEADINGS: Readonly<Record<ModifierKind, string>> = { string: "String", attribute: "Text attributes", number: "Number" }` first, with a comment stating that the record's key order is R1's order so the kinds have one list, then write `GROUP_ORDER = Object.keys(GROUP_HEADINGS) as ModifierKind[]` (which keeps R1's order by insertion, replacing the literal list).
      - Visual constants: `BAR_WRITTEN = \`$bar(${BAR_VARIABLE})\``, `BAR_MEANING = "Fills to the number's share"`, `TIMED_EXAMPLE_SECONDS = 8`, `TIMED_DESCRIPTION = \`shows ${TIMED_EXAMPLE_SECONDS}s, then hides\``, `TIMED_WRITTEN = \`$timed(notice, ${TIMED_EXAMPLE_SECONDS})\``, `TIMED_MEANING = "Shows after each change"`.
      - Named no-op `ignoreExpiry = (_instant: number): void => {}` with comment stating `drawn` drops expiries and never calls `expireAt` and no Modifiers format holds `$timed`.
      - Per-call binder: when `inputs.sample.sampledAt === undefined`, `bind` is `undefined` (no binder created, no variable read, live examples return `""`); otherwise construct one `instrumentBindings(foregroundCheck(inputs.theme), name => inputs.registry.variable(name), ignoreExpiry, new Map(), inputs.configuration.locale)`.
      - `exampleAt(variable, format, width)`: returns `""` when `bind === undefined` or `inputs.registry.variable(variable).kind !== "known"`; otherwise binds `{ name: format, defaultFormat: format, options: OFFERED_OPTIONS }` and returns `bind(...).drawn(inputs.sample, width, inputs.theme).text` (never called for `$timed`).
      - Statement row (`lead`, `sentence: undefined`): when `sampledAt === undefined`, returns `"Examples: $totalTokens · $model"` (built from `TOTAL_TOKENS` and `MODEL`). When live, checks `inputs.registry.variable(...)` for `TOTAL_TOKENS` and `MODEL`; each `known` variable's text is `plainText(answer.variable.text?.(inputs.sample))`; for a non-`known` answer or a text of `undefined`, falls back to `$${name}` without throwing and reads no number; for `known` `TOTAL_TOKENS` with defined text, calls `writeNumber(numberOf(answer.variable, inputs.sample))` inline (do NOT define any local `function writeNumber*` helper, per `redgreen-derek.md` Gap #5) appending ` (${numText})` only when `numText !== ""` and `numText !== tokensText`. Format: `"Examples: <tokensPart> · <modelPart>"`.
      - `Colours`: reads `inputs.theme.colors` directly with no `try/catch` (errors propagate loudly to pi's `uncaughtCrash`), filters with `.filter(isForeground).filter(name => !modifierNames.has(name))`, so the names stay `ThemeColor` and no `as` cast is written (`modifierNames` from `listedModifiers()`), sorts with `.sort()` (UTF-16 code unit), emits `{ kind: "line", id: \`|${colour}\`, name: \`|${colour}\`, shownName: \`|${colour}\`, texts: [inputs.theme.style(\`|${colour}\`, { fg: colour }), exampleAt(MODEL, \`$${MODEL}|${colour}\`, 0), ""] }`.
      - `Visuals`: emits `$bar(contextPercent)` with `exampleAt(BAR_VARIABLE, BAR_WRITTEN, MODIFIER_BAR_WIDTH)` and `BAR_MEANING`, followed by `$timed(notice, 8)` with `TIMED_DESCRIPTION` and `TIMED_MEANING`.
      - Returns `{ sources: [], tab: { source: undefined, label: undefined, sentence: undefined, lead, lines } }`.
    - In `extensions/jefferson/reference-content.ts`: import `modifiersPage` from `./reference-modifiers.ts` and add `modifiers: modifiersPage` to `BUILDERS` (`:40-44`).
  - **Verification:** Confirm `pnpm typecheck` and `node --test tests/jefferson.test.ts tests/reference-content.test.ts tests/reference-view.test.ts` pass. Then run four probes one at a time, reverting each afterwards (the first three appended to `extensions/jefferson/reference-modifiers.ts`, the fourth in `extensions/jefferson/format.ts`):
    - `const LEAKED_NAME = "group";` turns only `A7` red, and the existing name pins stay green;
    - `const LEAKED_COLOUR = "accent";` turns `A15` red;
    - `import { readFileSync } from "node:fs";` turns `A15` red;
    - add `| "probe"` to `ModifierKind` in `extensions/jefferson/format.ts`: `pnpm typecheck` must fail with `TS2741` at both `GROUP_HEADINGS` and `EXAMPLE_VARIABLE` in `reference-modifiers.ts`.

- [x] 4.5 Verify Group 4 against the full suite:
  - **Verification (Group 4 gate):** Run `pnpm typecheck` and full `pnpm test`; confirm `pnpm typecheck` is silent and every test passes (`A1`–`A18`, `A20`, `A21`, `A22`, `redgreen S4`, and all existing tests green).

## 5. Command description, host pin comment, and final automated gate

- [ ] 5.1 Update `redgreen S9` for the four-section command description (`tests/jefferson.test.ts`; `redgreen-derek.md` `A19`):
  - **Failing test before code in `tests/jefferson.test.ts`:**
    - Retitle `redgreen S9` (`:156-160`) to `"redgreen S9 the command's description names the four sections it shows"` and update its expected literal to `"Show variables, instruments, rows and modifiers over the transcript"` (`A19`).
  - **Boundary cases:** none.
  - **Verification:** Run `node --test tests/jefferson.test.ts` and confirm `redgreen S9` fails on the old description before updating `startup.ts`.

- [ ] 5.2 Update `/jefferson` command description and theme pin comment (`extensions/jefferson/startup.ts`; `design.md` D7, D10; `redgreen-derek.md` `A19`):
  - **Production change:**
    - At `extensions/jefferson/startup.ts:134`, change `description` to `"Show variables, instruments, rows and modifiers over the transcript"`.
    - At `extensions/jefferson/startup.ts:75-78`, append `theme.colors` token enumeration (`theme.colors` enumerates all 56 tokens on pi `1.4.0`, `1.7.0`, and `1.8.0`) to the existing theme pin comment.
  - **Verification (Group 5 gate):** Run `pnpm typecheck` and full `pnpm test`; confirm `pnpm typecheck` is silent and every test passes (`A19` green).

- [ ] 5.3 Run final automated verification across finished code (`design.md` Migration Plan step 3; `implementation-readiness-standard.md` §4):
  - **Verification commands:**
    - Run `pnpm typecheck` -> must exit `0` with no diagnostics.
    - Run `pnpm test` on Node 26 -> all tests pass (including `tests/fixtures/machine-locale.ts` `C10`, `A1`–`A22`, `redgreen S4`, `redgreen S9`, and `tests/format.test.ts`).
    - Run `fnm exec --using=22.22.0 pnpm test` -> must exit `0`, and its TAP summary must read `# fail 0` (this checks Node 22's ICU output for the `Number` comparisons in `A13b` and `A22`, which compare against placed instruments and pin no ICU string).
    - Run `openspec validate reference-modifiers --strict` -> exits `0` (`valid`, with only the expected `INFO` that `reference-overlay`'s target spec does not exist until parts 1 and 2 archive).

## 6. Joel's live observation

- [ ] 6.1 **Joel's live observation (do not tick):** Once a live pi session on `branch 1` (`reference-overlay` after merging `3 -> 2 -> 1`) reaches several thousand `$totalTokens` (`>= 4,800` so `Number` rows differ from their input) on a terminal of `>= 100` columns (`>= 90` overlay columns so all 20 modifier meanings fit whole) in `forest-brass-dark` (`design.md` Migration Plan step 7), run `/jefferson` and inspect:
  - the four-section menu bar (`v variables · i instruments · r rows · m modifiers`);
  - `Colours` drawn in their own foreground colours without `dim`;
  - text attribute examples and the visual look of highlighted `|inverse`;
  - the statement row (`Examples: $totalTokens: ... · $model: ...`);
  - `Number` examples in Joel's configured `locale`;
  - live `$bar(contextPercent)` fill;
  - static `$timed(notice, 8)` wording (`shows 8s, then hides` / `Shows after each change`);
  - copying `|group` and pasting it;
  - the 20 modifier meanings.
