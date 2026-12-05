# Design

## Context

Part 1 of three stacked changes (`openspec/changes/reference-overlay/`, `3a0cc31`) built the
`/jefferson` reference overlay, the wordmark header, the height budget and Variables under `v`. Part
2 (`openspec/changes/reference-instruments-and-rows/`, `667a41f`) turned sections into data
(`SECTIONS` and `BUILDERS`), added the menu bar, Instruments on `i` and Rows on `r`, and carried
`format.ts`'s `plainText` and the bound instrument's expiry-free `drawn`. `proposal.md` explains why
part 3 adds Modifiers on `m` (`owner-rulings.md` R1–R4); this design specifies how to build it, and
`specs/reference-overlay/spec.md` states what users observe. Part 1's and part 2's designs and specs
bind wherever this change does not modify them.

**What already exists at `667a41f` and is reused directly.**

- **Section machinery and seam:** `SectionKey` (`extensions/jefferson/components/reference/reference-lines.ts:10`),
  `SECTIONS` (`reference-sections.ts:132`), `BUILDERS` (`reference-content.ts:40-44`) and
  `referenceContent`. `reference-view.ts` already dispatches section letters and draws the menu bar
  from `SECTIONS` (`:255-266`, `:413-415`), picks `HINTS_WITHOUT_SOURCES` and draws `content.tab.lead`
  when `hasSources` is `false` (`:360-362`, `:421-425`), and already builds `remembered` as the one
  site that stayed a three-key literal (`:174-178`).
- **Styling and selection pass-through in the view:** `tableRow` (`reference-view.ts:321-334`) passes
  a line's SGR through and on the selected row replaces every `RESET` (`\x1b[0m`) with `RESET` plus
  `SELECTED` (`fg: "text", bg: "selectedBg"`), and `fitColumns` (`:160-169`) emits `RESET` before any
  pad following styled text. Measured with `themeFor("truecolor")` (`michael-orientation.md` trap 11;
  `michael-council-rulings.md` `inverse` ruling): `bold`/`dim` close with `\x1b[22m`, `italic` with
  `\x1b[23m`, `underline` with `\x1b[24m`, `inverse` with `\x1b[27m`, `strikethrough` with
  `\x1b[29m`, and foreground colours with `\x1b[39m`; none writes a background code or full reset, so
  `selectedBg` stays open across every span.
- **Format language and modifier table:** `format.ts:65-68` holds private `Modifier` (`{ style }`,
  `{ mutate }`, `NumberFilling`) and `:75-98` holds private `MODIFIERS` in table order (6 style
  attributes, 3 string mutations, 11 number modifiers). Parse lookup precedence (`format.ts:398-399`)
  reads `MODIFIERS.get(name)` before `foregroundCheck(theme)` (`:512`), keeping `|dim` as the text
  attribute. `components/visuals/bar.ts` and `timed.ts` hold the visuals that `format.ts` mixes in.
- **Binding and expiry-free `drawn`:** `instrumentBindings(check, lookup, expireAt, configured, locale)`
  (`components/instruments/instrument-binding.ts:429-452`) applies `DEFAULT_THRESHOLDS` (70 `warning`,
  90 `error` from `thresholds.ts:31-34`) and the bar hand-off (`percentDrawn`). Its `drawn(readings,
  width, theme)` (`:623-628`) resolves through `resolveAt` and drops `expiries`, never calling
  `expireAt`.
- **Configuration `locale`:** `normalizeDocument` computes `locale` (`configuration.ts:957`) and
  passes it only to `instrumentBindings` (`:960`); the three non-accepted returns of
  `readConfiguration` (`:1096-1169`) bind with no locale (`undefined`).
- **Live running theme Proxy (`pi` `1.4.0`, `1.7.0`, `1.8.0`):** `interactive-mode.js:89`, `:2319`
  hands `custom()` pi's global `theme` Proxy (`theme.js:507-515`), whose getters read the current
  active theme on each property access. `theme.colors` (`theme.d.ts:67`) is a public getter
  returning all 56 tokens (`49` foreground after `foregroundCheck`, `7` background) in all three
  tested pi versions. An uncaught throw from `render()` reaches pi's `uncaughtCrash`
  (`interactive-mode.js:3499-3528`).
- **Builder inputs:** Every builder is handed `ReferenceInputs` (`reference-content.ts:28-34`):
  `sample: Readings`, `registry: Registry`, `configuration: Configuration`, `theme: Theme`, and
  `record` (`SectionBuilder`, `:37`). `startup.ts:166-167` builds it on every frame; `configuration`
  is the read that installed the footer, captured at open (`startup.ts:146`), and `theme` is the
  Proxy pi hands the factory.

**Constraints.**

- No new host subscription, timer or line cache; the overlay never holds the store, and
  `$timed(...)` is never bound or resolved (`owner-rulings.md` R1, R3; part 2 `"The overlay leaves the
  store's readings alone"`).
- No change to `format.ts`'s parsing, lookup precedence, number formatting, locale rules, bar rules,
  warnings, configuration keys, footer, store timing, published contract, or `fakeTheme()`.
- Erasable TypeScript only, `.ts` on relative imports, Node 22 and Node 26 ICU parity (`AGENTS.md`;
  `number-format.ts`).
- ADR 0009 and `extension-source-layout`: builders sit directly under `extensions/jefferson/`, and
  `components/reference/` imports nothing from `format.ts`, `registration.ts`, or `configuration.ts`.
- Users and extension authors read only `row`, `instrument`, and `configuration file` (ADR 0015;
  `AGENTS.md` Words) — never `cell`, `entry`, `module`, or `widget`.

## Goals / Non-Goals

**Goals:**

- Modifiers on `m`, joining the header's menu bar (`50` columns across all four sections) with
  `hasSources: false`, one table, five group headings (`String`, `Text attributes`, `Number`,
  `Colours`, `Visuals`), and three columns (`Written`, `Example`, `Meaning` — never `Shows`).
- Zero per-section code in `reference-view.ts`, closing part 2's `remembered` debt so adding a
  section truly requires only `SectionKey`, `SECTIONS`, one builder, and `BUILDERS` (ADR 0034).
- One canonical home for modifier metadata (`MODIFIERS` in `format.ts`), one projection export
  (`listedModifiers`) keeping `Modifier` and `MODIFIERS` private, and one `locale` field on
  `Configuration`.
- Every live example evaluated through `instrumentBindings`'s `drawn` per frame over one shared
  Jefferson variable per group (`$model` and `$totalTokens`), named once with unmodified text on
  Modifiers' statement row (`lead`), plus dynamic foreground `Colours` sorted by code unit and static
  `$timed(notice, 8)`.

**Non-Goals:**

- Any new modifier, visual, configuration key, warning change, furniture row, height-budget change,
  tab support in Modifiers, or live countdown for `$timed`.
- Extending `format.ts` or `instrument-contract.ts` to let providers register modifiers.
- Editing `fakeTheme()` or `openspec/specs/statusline` / `extension-source-layout`.

## Module & File Placement

**New files.**

| Path | Single responsibility | Imports | Export pin |
|---|---|---|---|
| `extensions/jefferson/reference-modifiers.ts` | Builds one frame's Modifiers content: statement row (`lead`), the three modifier groups from `format.ts`, dynamic foreground `Colours` from `inputs.theme`, and `Visuals` (`$bar(contextPercent)` live via `drawn`, `$timed(notice, 8)` static from constants). No state, timer, cache, or quoted modifier/colour list. | `./components/instruments/instrument.ts` (`OFFERED_OPTIONS`), `./components/instruments/instrument-binding.ts` (`instrumentBindings`), `./components/reference/reference-lines.ts` (types), `./components/reference/reference-sections.ts` (`MODIFIER_BAR_WIDTH`, `writeNumber`), `./format.ts` (`foregroundCheck`, `listedModifiers`, `numberOf`, `plainText`, types), `./reference-content.ts` (types) | `modifiersPage` |

No new directory is created. Tests for Modifiers join existing files under `tests/` (`tests/jefferson.test.ts`,
`tests/configuration.test.ts`, `tests/reference-content.test.ts`, `tests/reference-view.test.ts`,
`tests/fake-theme.ts`).

**Changed files.**

- `extensions/jefferson/format.ts`: adds required `meaning: string` to every `Modifier` variant and
  `MODIFIERS` entry (`:65-98`); exports `ModifierKind`, `ListedModifier`, and `listedModifiers()`
  only. `Modifier`, `MODIFIERS`, `mutate`, `fills`, and `MODIFIERS.get` (`:398`) stay
  unchanged/private; no predicate is exported.
- `extensions/jefferson/reference-variables.ts`: removes its private `writeNumber` (`:175-182`) and
  imports `writeNumber` from `./components/reference/reference-sections.ts`.
- `extensions/jefferson/configuration.ts`: adds required `readonly locale: string | undefined` to
  `Configuration` (`:151-183`) and `NormalizedDocument` (`:902-911`), returned from
  `normalizeDocument` (`:1046-1048`) and set to `undefined` at the three non-accepted returns of
  `readConfiguration` (`:1096-1169`).
- `extensions/jefferson/components/reference/reference-lines.ts`: adds `"modifiers"` to `SectionKey`
  (`:10`).
- `extensions/jefferson/components/reference/reference-sections.ts`: exports `MODIFIER_BAR_WIDTH`
  and `writeNumber` (directly under
  `NUMBER_TEXT`/`NUMBER_WIDTH`, with its comment naming it the reference's one plain writing of a
  number read by Variables' Number column and Modifiers' statement row, using no `Intl` and never a
  format-language rule since `|decimal` is the language's; file header updated to admit the Number
  column's writing beside its literals and arithmetic and to note that builders import constants and
  that rule from it); adds `MODIFIERS_HEADERS`, `modifiersPlan`, and `SECTIONS.modifiers`.
- `extensions/jefferson/reference-content.ts`: imports `modifiersPage` from
  `./reference-modifiers.ts` and adds `modifiers: modifiersPage` to `BUILDERS` (`:40-44`).
- `extensions/jefferson/components/reference/reference-view.ts`: builds `remembered` (`:174-178`)
  dynamically from `Object.keys(SECTIONS)`. No other view change.
- `extensions/jefferson/startup.ts`: updates command description at `:134` to `"Show variables,
  instruments, rows and modifiers over the transcript"` and appends `theme.colors` token
  enumeration to the theme pin comment at `:75-78`.
- **Changed tests (as stated changed expectations and new coverage):**
  - `tests/jefferson.test.ts`: updates export pin (`:660-700`) for `format.ts` (`listedModifiers`
    only), `reference-sections.ts` (`MODIFIER_BAR_WIDTH`, `writeNumber`), and
    `reference-modifiers.ts` (`modifiersPage`); retitles and updates
    `redgreen S9` (`:156-160`); updates the string-mutation pin (`:1563`; test opens at `:1557`) to
    match `, meaning: "[^"]+"` inside the entry; adds builder-scoped quoted-name pins for modifier
    and pi foreground colour names; and adds an end-to-end `/jefferson` Modifiers render/update test.
  - `tests/format.test.ts`: three parse expectations gain their modifier's meaning (D3).
  - `tests/reference-view.test.ts`: updates `redgreen S4` (`:737`) menu bar literal to `"v variables ·
    i instruments · r rows · m modifiers"`; adds `SECTIONS.modifiers` check, `m`/`M`/`tab` dispatch,
    width table + `60`/`40` drop thresholds + `40`-col `Meaning` cap, narrow-width copy at render 27
    (`c` on the highlighted bar line puts `$bar(contextPercent)` on the clipboard while the row draws
    `$bar(contextPercen…`; no assertion on the drawn confirmation at that width), scroll/memory, and
    truecolor escape-state (`inverse` included) tests.
  - `tests/fake-theme.ts`: exports `FOREGROUNDS` and `BACKGROUNDS` (both constants otherwise
    unchanged; `fakeTheme()` and `themeFor` unchanged).
  - `tests/reference-content.test.ts`: adds `listedModifiers` parity, visual `parseFormat` parity,
    statement-row, missing/valueless variable, `en-US`/`de-DE`/platform-default locale differential
    (reusing `tests/fixtures/machine-locale.ts`), `Colours` oracle + `parseFormat` differential +
    two-theme ordering (`themeFor("truecolor")` and `new Theme({ ...FOREGROUNDS, accent: "" },
    BACKGROUNDS, "truecolor")`, which enumerates `accent` last because pi appends terminal-default
    tokens after concrete ones: first assert the two themes' `Object.keys(theme.colors)` differ to
    prevent a vacuous pass, then assert Modifiers' `Colours` lines are identical on both),
    `$bar(contextPercent)` differential parity (`43.2`, `69`, `70`, `89`, `90`, no usage, `percent:
    null`), and static `$timed` tests using `themeFor(mode)`.
  - `tests/configuration.test.ts`: asserts `Configuration.locale` across all four `FileState` paths
    (including rejected file holding `"locale": "de-DE"` and accepted file without `locale`).

**Deleted:** nothing.

**Why new code lives where it does and dependencies point inward.**

- `reference-modifiers.ts` cannot live in `components/reference/` because it reads `format.ts`,
  `instrumentBindings`, and `OFFERED_OPTIONS`, which ADR 0009 and `extension-source-layout` bar
  `components/reference/` from importing. It cannot join `reference-variables.ts`,
  `reference-instruments.ts`, or `reference-rows.ts` because each section builder has one distinct
  data source and reason to change (ADR 0034).
- `MODIFIER_BAR_WIDTH` lives in `reference-sections.ts` because both `modifiersPlan` (through
  `EXAMPLE_FLOOR`) and `reference-modifiers.ts` read it, and `components/reference/` cannot import
  from `extensions/jefferson/`. The seconds and the timed description have one reader, the builder,
  so they stay private to it (council widths ruling).
- `writeNumber` moves to `extensions/jefferson/components/reference/reference-sections.ts` (directly
  under `NUMBER_TEXT`/`NUMBER_WIDTH`), which already holds the Number column's width and needs no
  import: the moved body returns `""` where it returned `reference-variables.ts`'s `NOTHING`.
  `writeNumber` uses no `Intl` and applies no rule of `format.ts` (`|decimal` is the format
  language's rule), so placing it in `reference-sections.ts` gives both `reference-variables.ts` and
  `reference-modifiers.ts` one home without duplicating it, cross-importing another section builder,
  or touching `format.ts`'s number formatting.
- `reference-view.ts` keeps zero imports outside its own directory, pi-tui, and `@earendil-works/pi-coding-agent`'s `Theme` type.

## Decisions

### D1. Section addition and closing the `remembered` debt

**Decision.** Add `"modifiers"` to `SectionKey` (`reference-lines.ts`), add `SECTIONS.modifiers`
(`letter: "m", label: "modifiers", hasSources: false, headers: MODIFIERS_HEADERS, plan:
modifiersPlan`) in `reference-sections.ts`, add `modifiers: modifiersPage` to `BUILDERS`
(`reference-content.ts`), and replace the three-key `remembered` literal (`reference-view.ts:174-178`)
with:

```ts
const remembered = Object.fromEntries(
  (Object.keys(SECTIONS) as SectionKey[]).map(key => [key, { source: undefined, highlight: undefined }]),
) as Record<SectionKey, Remembered>;
```

Appending `"modifiers"` last in `SECTIONS` makes the menu bar read `v variables · i instruments ·
r rows · m modifiers` (`50` columns, fitting the `72`-column inner width at `76` with `22` columns
to spare). With `hasSources: false`, `reference-view.ts` selects `HINTS_WITHOUT_SOURCES`, ignores
`tab`/`shift+tab` (because `sources` is `[]`), renders `content.tab.lead` in the tab-strip row,
remembers Modifiers' highlight `id`, and resets scroll offset on section switch as part 2 D10 specifies.
This closes part 2's `remembered` debt (`michael-orientation.md` trap 12), making part 2 D1,
ADR 0034, and `AGENTS.md`'s four-place rule true for future sections.

**Rejected.** Adding a `SectionSpec.styled` flag or an `open === "modifiers"` branch in
`reference-view.ts`, which would reintroduce per-section view code barred by part 2 D1 and ADR 0034.

### D2. Succeeding part 1 D10's default-foreground rule at the builder boundary

**Decision.** This rule supersedes part 1 D10's last rule ("every table line is drawn in the default
foreground except the highlight, the tab strip, the hints and the confirmation"):

> A table line draws in the default foreground except where a section's own requirement has its
> builder emit styled text in `texts`. Modifiers' example column (`texts[1]` on modifier, colour,
> and `$bar` lines) and a `Colours` line's written text (`texts[0]`) are that exception. `id`,
> `name`, and `shownName` remain unstyled, and `shownName` equals `name` on Modifiers.

No provider or file text reaches a Modifiers line: modifier names are `format.ts`'s, colour names
are pi's own tokens, and the visuals are constants. Rows keeps its `stripTerminalSequences` +
`plainText` strip (`reference-rows.ts:54`), and Variables and Instruments keep `plainText`. `reference-view.ts` requires no styling change: `fitColumns`
(`:160-169`) emits `RESET` before any pad following styled text, and `tableRow` (`:321-334`) reopens
`SELECTED` after every `RESET`. Every example span emits only attribute/foreground SGR (`1/22`,
`2/22`, `3/23`, `4/24`, `7/27`, `9/29`, `\x1b[39m`, or `\x1b[22;39m`) and writes no background code
(`48;`/`49`) or full reset (`\x1b[0m`). On a highlighted `|inverse` line, `\x1b[7m` and `\x1b[27m`
visibly swap `text` and `selectedBg` inside the example's own span while keeping `selectedBg` in
force across the entire row (marker, pads, and cells). Tested at byte level in truecolor; visual
look goes on Joel's live check.

**Rejected.** Suppressing `|inverse` when highlighted (re-applying a modifier by hand, violating
`owner-rulings.md` R1), adding a terminal-state emulator to `tests/` (unwarranted mechanism), or
editing `reference-view.ts` for styling.

### D3. Canonical modifier table metadata and single `listedModifiers` export

**Decision.** Every variant of `Modifier` (`format.ts:65-68`) adds `readonly meaning: string`,
making `meaning` compiler-required on every entry in `MODIFIERS` (`:75-98`). `format.ts` exports:

- `export type ModifierKind = "string" | "attribute" | "number";`
- `export interface ListedModifier { readonly name: string; readonly kind: ModifierKind; readonly meaning: string; }`
- `export function listedModifiers(): readonly ListedModifier[]` — returns a fresh projection of
  `MODIFIERS` in table order (`[...MODIFIERS.entries()].map(([name, entry]) => ({ name, kind:
  modifierKind(entry), meaning: entry.meaning }))`).

`modifierKind(modifier: Modifier): ModifierKind` exhausts `Modifier` with `"style" in modifier` ->
`"attribute"`, `"mutate" in modifier` -> `"string"`, `"fills" in modifier` -> `"number"`, and
`return modifier satisfies never`, so adding a new `Modifier` variant fails `pnpm typecheck` until
mapped. `Modifier`, `MODIFIERS`, `mutate`, and `fills` stay private; no predicate is exported;
`MODIFIERS.get(name)` at `format.ts:398` is untouched. `reference-modifiers.ts` groups `listedModifiers()`
in R1's order, which is the heading record's own key order, via `Record<ModifierKind, string>` for both
the kind-keyed group headings and `EXAMPLE_VARIABLE` (D4), so an unmapped `ModifierKind` fails
`pnpm typecheck`.

The 20 drafted meanings (from `docs/formats.md`'s Effect cells, naming expected inputs for number
modifiers, all `<= 36` columns inside `MEANING_MAX = 40`):

| Kind | Name | `meaning` literal | Columns |
|---|---|---|---|
| `attribute` | `bold` | `"Adds the bold text attribute"` | 28 |
| `attribute` | `dim` | `"Adds the dim (faint) attribute"` | 30 |
| `attribute` | `italic` | `"Adds the italic text attribute"` | 30 |
| `attribute` | `underline` | `"Adds the underline attribute"` | 28 |
| `attribute` | `inverse` | `"Swaps foreground and background"` | 31 |
| `attribute` | `strikethrough` | `"Adds the strikethrough attribute"` | 32 |
| `string` | `capitalize` | `"Upper-cases the first character only"` | 36 |
| `string` | `upper` | `"Upper-cases the whole value"` | 27 |
| `string` | `lower` | `"Lower-cases the whole value"` | 27 |
| `number` | `group` | `"Adds locale separators to a number"` | 34 |
| `number` | `compact` | `"Short compact form of a number"` | 30 |
| `number` | `long` | `"Long word form of a number"` | 26 |
| `number` | `currency` | `"Formats US dollars in the locale"` | 32 |
| `number` | `percent` | `"Formats a 0–100 number as %"` | 27 |
| `number` | `bytes` | `"Formats bytes on a base-1000 scale"` | 34 |
| `number` | `duration` | `"Formats seconds into d, h, m, s"` | 31 |
| `number` | `round` | `"Rounds a number to nearest whole"` | 32 |
| `number` | `decimal` | `"Fixes a number to two decimals"` | 30 |
| `number` | `sign` | `"Shows + or - on a non-zero number"` | 33 |
| `number` | `accounting` | `"Locale accounting form on a number"` | 34 |

A parsed segment's `modifiers` holds the table's entries themselves (`format.ts:423`; `FormatSegment`,
`:22-28`), so each parsed modifier now carries its `meaning`. Nothing that reads a segment reads it:
`numberFills` (`:146-148`), `mergedStyle` (`:576-581`) and the mutation reduce (`:724`) test only
`"fills"`, `"style"` and `"mutate"`. Parsing and rendering are unchanged.

Stated changed expectations:
- `tests/jefferson.test.ts:1563` (test opens at `:1557`): the string-mutation pin updates from
  `new RegExp(\`\\["${name}", \\{ mutate: ${binding} \\}\\]\`)` to
  `new RegExp(\`\\["${name}", \\{ mutate: ${binding}, meaning: "[^"]+" \\}\\]\`)`, keeping the
  lodash binding assertion while verifying the required meaning. The quoted-name pin (`:1529-1538`)
  and number pin (`["name", {`, `:1541-1555`) are unchanged.
- `tests/format.test.ts`: three deep-equality parse expectations gain `meaning: meaningOf("<name>")`
  on their expected modifier (`"dim"`, `"bold"`, and `"dim"` respectively), keeping every other field
  they assert:
  - `a literal the trim empties is dropped and the trim goes on to the next segment` (`:199-203`);
  - `that name after another modifier is the colour, not the form` (`:430-435`);
  - `dim keeps its meaning where the theme carries a dim colour too` (`:468-472`).
  Here `meaningOf` is one file-local helper
  `const meaningOf = (name: string): string | undefined => listedModifiers().find(one => one.name === name)?.meaning;`,
  and `listedModifiers` joins the file's existing `../extensions/jefferson/format.ts` import. The
  expectations restate no meaning's words, so rewording a meaning leaves them green, while a segment
  that lost its entry's meaning still fails them under `node:assert/strict`.

**Rejected.** A `MEANINGS` record in `format.ts` or the builder (creates a second list of modifier
names outside `MODIFIERS` entries); exporting `Modifier` or `MODIFIERS` (exposes `mutate`/`fills`,
inviting hand-reapplication); exporting a `hasModifier` predicate and routing `parseFormat` through it
(modifies the parse path excluded by `proposal.md`).

### D4. Evaluating live examples through one per-call `instrumentBindings`

**Decision.** Inside `modifiersPage` (handed `inputs: ReferenceInputs`; Context, "Builder inputs"),
construct at most one fresh binder per builder call when `inputs.sample.sampledAt !== undefined`:

```ts
// `drawn` drops expiries and never calls `expireAt`; no Modifiers format holds `$timed`.
const ignoreExpiry = (_instant: number): void => {};
const bind = inputs.sample.sampledAt === undefined
  ? undefined
  : instrumentBindings(
      foregroundCheck(inputs.theme),
      name => inputs.registry.variable(name),
      ignoreExpiry,
      new Map(),
      inputs.configuration.locale,
    );
```

No binder outlives a builder call. The overlay keeps no cache (part 2's "The overlay leaves the
store's readings alone"), and a binder is one: its `bound` map is keyed by declaration name and never
cleared (`instrument-binding.ts:436`, `:630`), and each bound instrument keeps its last sample's
outcome (`:539-542`). When `inputs.sample.sampledAt === undefined`, neither `bind` nor any example
variable is called; all live examples are `""`.

**Builder variable constants (one home each).** Each holds the bare registry key, never a `$`
spelling, because a quoted `"$totalTokens"` fails the pin `"each shipped default format and default
label is spelled once, under components/instruments/"` (`tests/jefferson.test.ts:1510-1526`;
`jefferson.default.tokens`'s default format is `"$totalTokens"`):
- `MODEL = "model"`
- `TOTAL_TOKENS = "totalTokens"`
- `BAR_VARIABLE = "contextPercent"`
- `EXAMPLE_VARIABLE: Record<ModifierKind, string> = { string: MODEL, attribute: MODEL, number: TOTAL_TOKENS }`

**`exampleAt` contract.** `exampleAt(variable: string, format: string, width: number): string`,
where `variable` is the bare registry key the format reads:
- It returns `""` when `inputs.sample.sampledAt === undefined` (so `bind === undefined`).
- It returns `""` when `inputs.registry.variable(variable).kind !== "known"`. An empty
  `createRegistry()` answers `pending`, as measured, avoiding `parseFormat`'s
  unknown-Jefferson-variable throw (`format.ts:295`).
- Otherwise it binds the synthetic declaration `{ name: format, defaultFormat: format, options:
  OFFERED_OPTIONS }` (no `defaultLabel`, no `fills`; `options` is required on
  `InstrumentDeclaration`, `instrument.ts:23-30`) and returns `bind(...).drawn(inputs.sample, width,
  inputs.theme).text`.

Modifier and colour lines pass width `0` (row-sizing convention); the bar line passes
`MODIFIER_BAR_WIDTH` (`10`), sharing `DEFAULT_THRESHOLDS` and `percentDrawn`. `$timed` is never
passed to `exampleAt`, `bind`, or `resolveFormat`.

**Modifiers lines, headings, and tab (the one home of every Modifiers line).** `id`, `name`, and
`shownName` are equal on every line:

| Line | `id` = `name` = `shownName` | `texts[0]` (Written) | `texts[1]` (Example) | `texts[2]` (Meaning) |
|---|---|---|---|---|
| each `one` of `listedModifiers()` | `\|${one.name}` | the same text, unstyled | ``exampleAt(EXAMPLE_VARIABLE[one.kind], `$${EXAMPLE_VARIABLE[one.kind]}\|${one.name}`, 0)`` | `one.meaning` |
| each colour of D7's list | `\|${colour}` | that text in `colour` (D7) | ``exampleAt(MODEL, `$${MODEL}\|${colour}`, 0)`` | `""` |
| bar | `BAR_WRITTEN` | the same text | `exampleAt(BAR_VARIABLE, BAR_WRITTEN, MODIFIER_BAR_WIDTH)` | `BAR_MEANING` |
| timed | `TIMED_WRITTEN` | the same text | `TIMED_DESCRIPTION` | `TIMED_MEANING` |

- Heading lines are `{ kind: "heading", text }`. The first three come from the kind-keyed heading
  record, in R1's order (`["string", "attribute", "number"]`), followed by `Colours` and `Visuals`.
- The builder answers `{ sources: [], tab: { source: undefined, label: undefined, sentence:
  undefined, lead: <D5's statement>, lines } }`, as `rowsPage` does (`reference-rows.ts:92-93`).
- **Worked example:** With an `en-US` configuration and totals summing to `125000`, `group` is
  `{ kind: "line", id: "|group", name: "|group", shownName: "|group", texts: ["|group", "125,000", "Adds locale separators to a number"] }`.

Measured frame times in `michael-council-rulings.md` (`themeFor("truecolor")`, 69 modifier/colour
rows + 1 bar row, fresh binder every frame): `0.39 ms` on Node `26.13.1` and `0.41 ms` on Node
`22.22.0` (vs `0.30 ms` / `0.33 ms` direct resolution — both under 3% of pi's `16 ms` render
throttle).

**Rejected.** Direct `parseFormat` + `resolveFormat` for 69 rows plus binding only `$bar` (two paths
where one keeps parity with placed instruments by construction); a new `expireAt`-free binding export
(adds mechanism with no reader); caching the binder across frames (a cache with no invalidation; see
the Decision).

### D5. Shared example variables, statement row, and moving `writeNumber`

**Decision.**
- **String, Text attributes, and Colours:** `MODEL` (D4; `$model`, `components/variables/model.ts:12-17`).
  It is present with any selected model, owns no foreground colour (unlike `$thinking` or `$notice`),
  and has no forms.
- **Number:** `TOTAL_TOKENS` (D4; `$totalTokens`, `components/variables/tokens.ts:63-72`), computed
  over `totals` (`sumOfCounts(totals)`). Unlike `$contextTokens` (`null` after `/compact` or
  `undefined` when host omits usage), `$cachedPercent` (`undefined` at 0 prompt tokens), or `$turn*`
  (`undefined` before the first response), the walk starts `totals` at zero
  (`session-data-store.ts:159`), every live sample carries the walk's `totals` (`:320`, `:370`) —
  the released sample's `totals: undefined` (`:286`) comes only with `sampledAt: undefined`, which
  D4 already gates — and `totals` persists across compaction, so `TOTAL_TOKENS` carries a finite
  number on every live sample. Unlike `$cost` (small fractional dollars where `group`, `compact`,
  `long`, `bytes`, and `duration` collapse near `0`), token totals cleanly separate separators,
  compact/long notations, units, and decimals in an active session (`docs/formats.md` already
  demonstrates `$totalTokens|long`).
- **Statement row (`lead`, with `sentence: undefined`):** Uses `lead` (survives down to 6 usable rows
  and leaves `sentence` `undefined`, keeping one statement row as specified), writing `$totalTokens`
  first and `$model` second: the number reaches the page only on this row, while the model's
  unmodified text is the example on every `Colours` line, so a clip at the row's right edge takes
  the end of the model id, not the number:
  - With a live sample (`inputs.sample.sampledAt !== undefined`; `inputs` from Context, "Builder
    inputs"):
    - Each example variable is looked up with `inputs.registry.variable(TOTAL_TOKENS)` or
      `inputs.registry.variable(MODEL)`, the same gate D4's `exampleAt` uses.
    - Each variable's text is `plainText(answer.variable.text?.(inputs.sample))`. Neither variable is
      composed.
    - A non-`known` answer, or a text of `undefined`, is written as its `$` name alone (built from
      `TOTAL_TOKENS` or `MODEL`, never quoting `"$totalTokens"`). No number is read for it.
    - `$totalTokens`' parenthetical is read only when its text is defined:
      `writeNumber(numberOf(answer.variable, inputs.sample))`. It is written only when it is
      non-empty and differs from the text (so readers can compare `$totalTokens|group`, `|duration`,
      or `|decimal` directly against the number received):
      - Both present, text and number distinct: `"Examples: $totalTokens: <tokensText> (<numberText>) · $model: <modelText>"`
        (`63` cols for `125k (125000)` and `claude-opus-5-5`, fitting `72` inner cols at `76`).
      - Number equal to the text (e.g., `0` or `212`), or empty:
        `"Examples: $totalTokens: <tokensText> · $model: <modelText>"`.
    - Nothing registered: `"Examples: $totalTokens · $model"`.
  - Without a live sample (`inputs.sample.sampledAt === undefined`): `"Examples: $totalTokens · $model"`
    (built from `TOTAL_TOKENS` and `MODEL`).
- **Moving `writeNumber`:** Move `writeNumber` from `extensions/jefferson/reference-variables.ts:175-182`
  to `extensions/jefferson/components/reference/reference-sections.ts` (exported directly under
  `NUMBER_TEXT`/`NUMBER_WIDTH`, with a comment naming it the reference's one plain writing of a
  number read by Variables' Number column and Modifiers' statement row, using no `Intl` and never a
  format-language rule since `|decimal` is the language's; updating `reference-sections.ts`'s header
  and export pin) so `reference-variables.ts` and `reference-modifiers.ts` call one rule with no
  duplicate, no cross-builder import, and no change to `format.ts`'s number formatting. Include
  `plainText` in `reference-modifiers.ts`'s imports from `./format.ts` for collapsing statement
  text.

**Rejected.** `$contextTokens` (`null` after compaction); `$cost` (poor dynamic range across all 11
number modifiers); per-modifier constant inputs in `format.ts` (violates live examples and adds
per-name data); omitting unmodified inputs on the statement row (`lower`, `round`, `accounting`,
`duration` become unreadable).

### D6. Exposing `locale` on `Configuration`

**Decision.** Add required `readonly locale: string | undefined` to `Configuration`
(`configuration.ts:151-183`) and `NormalizedDocument` (`:902-911`). `normalizeDocument` returns its
validated `locale` (`:1046-1048`), and `readConfiguration` (`:1096-1169`) populates it for accepted
files and sets `locale: undefined` at the none, unreadable, and rejected returns — matching the
default row's `instrumentBindings` call, which passes no locale. `reference-modifiers.ts` is its sole
reader; the new field reaches `modifiersPage` as `inputs.configuration.locale` through the existing
`ReferenceInputs` seam (Context, "Builder inputs"), so `ReferenceInputs`, `referenceContent`, and
`startup.ts`'s content closure do not change.

**Rejected.** Optional `locale?: string` (allows a missed return site to compile silently); reading
raw `pi-jefferson.json` inside the builder (duplicates validation/selection and violates ADR 0026).

### D7. `Colours`: live read, precedence exclusion, code-unit sort, and error boundary

**Decision.** On each call, `modifiersPage` reads `inputs.theme` (Context, "Builder inputs") and computes:

```ts
const isForeground = foregroundCheck(inputs.theme);
const modifierNames = new Set(listedModifiers().map(one => one.name));
const colours = Object.keys(inputs.theme.colors)
  .filter(isForeground)
  .filter(name => !modifierNames.has(name))
  .sort();
```

Passing `isForeground` to `filter` keeps `ForegroundCheck`'s `name is ThemeColor` predicate
(`format.ts:504`), so `inputs.theme.style(\`|${colour}\`, { fg: colour })` typechecks with no `as`
cast.

- Reading `inputs.theme.colors` per frame reads pi's live `theme` Proxy, following `/theme` switches
  without any subscription or timer.
- `isForeground` + `!modifierNames.has(name)` matches `format.ts:398-399` precedence (`|dim` stays
  under `Text attributes`; all 7 background tokens are excluded) with zero colour names hardcoded.
- `[...names].sort()` (default UTF-16 code-unit comparison, no `localeCompare`) ensures identical
  order across Node 22/26 and across themes whose `colors` keys enumerate differently (e.g., `dark`
  vs `system`).
- Colour lines follow D4's table, with `texts[0]` styled directly through `inputs.theme.style(\`|\${colour}\`, { fg: colour })`
  so a colour name stays coloured even with no live sample or unregistered variables.
- `inputs.theme.colors` is read without `try/catch` or fallback guard (per part 1's council ruling
  against catch-alls around Jefferson's own code). Measured on pi `1.4.0`, `1.7.0`, and `1.8.0`
  (`theme.d.ts:67`); pin comment added to `startup.ts:75-78`. No peer floor is declared.

**Rejected.** `onThemeChange` subscription (forbidden by part 1 D11/D12); `localeCompare` (ICU build
variance); adding `.colors` to `fakeTheme()` (allows invalid themes that real `Theme` throws on).

### D8. `Visuals`: live `$bar(contextPercent)` and static `$timed(notice, 8)`

**Decision.** `reference-sections.ts` exports `export const MODIFIER_BAR_WIDTH = 10;` (matching
R1's accepted 10-column sketch).

In `reference-modifiers.ts`:
- `const TIMED_EXAMPLE_SECONDS = 8;`
- `const TIMED_DESCRIPTION = \`shows ${TIMED_EXAMPLE_SECONDS}s, then hides\`;` (`20` cols)
- `const BAR_WRITTEN = \`$bar(${BAR_VARIABLE})\`;`
- `const BAR_MEANING = "Fills to the number's share";`
- `const TIMED_WRITTEN = \`$timed(notice, ${TIMED_EXAMPLE_SECONDS})\`;`
- `const TIMED_MEANING = "Shows after each change";`

Both visual lines follow D4's table (so narrow renders still copy exact syntax regardless of column
visibility). `$timed(notice, 8)` is built purely from constants, never passed to `exampleAt`,
`bind`, or `resolveFormat`.

**Rejected.** Hardcoding `8` separately in `TIMED_WRITTEN` and `TIMED_DESCRIPTION`; running `$timed`
live or adding a read-only binding helper.

### D9. Modifiers' columns and width numbers table

**Decision.** `SECTIONS.modifiers` uses `MODIFIERS_HEADERS = ["Written", "Example", "Meaning"]`
(never `Shows`). In `reference-sections.ts`, reusing `GAP` (`2`) and Variables' `MEANING_MIN` (`20`),
and defining `WRITTEN_MIN = 12` (the value of `INSTRUMENT_MIN`):

- `EXAMPLE_FLOOR = MODIFIER_BAR_WIDTH + GAP` = `12` (`10` columns of text + `2` gap — fits the full
  10-column bar and `"Example"` header);
- `EXAMPLE_TEXT = 24` (`>= Math.max(MODIFIER_BAR_WIDTH, 20)`, the width of D8's `shows 8s, then hides`),
  `EXAMPLE_MAX = EXAMPLE_TEXT + GAP` = `26`;
- `MEANING_MAX = 40` (`>= 36`, longest drafted meaning);
- `MODIFIERS_MEANING_FROM = EXAMPLE_FLOOR + MEANING_MIN` = `32`.

Rule (`modifiersPlan(shared, facts)`):

1. `written = Math.min(shared, Math.max(WRITTEN_MIN, facts.widest + GAP))`; `rest = shared - written`.
2. When `rest >= MODIFIERS_MEANING_FROM`: `example = Math.min(EXAMPLE_MAX, rest - MEANING_MIN)`,
   `meaning = Math.min(MEANING_MAX, rest - example)`, return `[written, example, meaning]`.
3. Otherwise: `Meaning` drops (`0`), and `example = rest >= EXAMPLE_FLOOR ? Math.min(EXAMPLE_MAX, rest) : 0`,
   return `[written, example, 0]`.

Give-way order: `Meaning` first (`59`), `Example` next (`39`), `Written` last (clips below `28`).

Worked numbers for `facts.widest = 20` (`$bar(contextPercent)` = `20`; `|customMessageLabel` = `19`):

| Render | `Inner` | `Shared` | `Written` | `Example` | `Meaning` | Notes |
|---|---|---|---|---|---|---|
| `120` | `116` | `114` | `22` | `26` | `40` | both capped; all 20 meanings + `$timed` + bar fit whole (`26` trailing blank) |
| `94` | `90` | `88` | `22` | `26` | `40` | narrowest where `Meaning` hits its `40`-col cap |
| `90` | `86` | `84` | `22` | `26` | `36` | narrowest where every meaning shows whole (the longest, `capitalize`'s, is `36`); a `100`-column terminal at the overlay's `90%` |
| `76` | `72` | `70` | `22` | `26` | `22` | minimum whole-art laptop render; `$timed` description and bar fit whole; every meaning clips with `…` (`Meaning` `22`; the shortest of the 22 meanings, `Shows after each change`, is `23`) |
| `74` | `70` | `68` | `22` | `26` | `20` | `Example` reaches cap alongside `Meaning` floor |
| `61` | `57` | `55` | `22` | `13` | `20` | one column wider than `Meaning` threshold |
| `60` | `56` | `54` | `22` | `12` | `20` | **narrowest width showing `Meaning`** |
| `59` | `55` | `53` | `22` | `26` | `—` | **one column narrower: `Meaning` drops** |
| `41` | `37` | `35` | `22` | `13` | `—` | one column wider than `Example` threshold |
| `40` | `36` | `34` | `22` | `12` | `—` | **narrowest width showing `Example`** |
| `39` | `35` | `33` | `22` | `—` | `—` | **one column narrower: `Example` drops**; `Written` stays whole |
| `28` | `24` | `22` | `22` | `—` | `—` | narrowest showing `Written` unclipped |
| `27` | `23` | `21` | `21` | `—` | `—` | `Written` clips with `…`: in its 19-column text width, `$bar(contextPercent)` (20) draws `$bar(contextPercen…` and `$timed(notice, 8)` (17) shows whole. This is the narrow-width copy test's width. |

**Rejected.** A `"Shows"` header (contradicts living `statusline` rule); fixed `Written` constant
(clips future longer pi colour names); putting `MODIFIER_BAR_WIDTH` in `reference-modifiers.ts`
(the plan reads it, and `components/reference/` cannot import a builder); uncapped
`Example`/`Meaning` columns.

### D10. Command description, ADR `0036`, and docs-pass disposition

**Decision.**
- **Command description (`startup.ts:134`):** `"Show variables, instruments, rows and modifiers over
  the transcript"` (`redgreen S9` retitled to four sections and updated to this literal).
- **ADR `0036-table-styling-belongs-to-the-builder.md` (written in the docs pass, number confirmed
  after part 2's `0034` and `0035`):** Records that styled vs plain table output is a builder
  responsibility rather than a view flag (`tableRow` passes SGR through and reopens `SELECTED` after
  every `RESET`, `fitColumns` resets before pads), revising part 1 D10's blanket default-foreground
  rule while keeping Rows plain by its own strip and rejecting `SectionSpec.styled` or suppressing
  `|inverse`.
  - *Alternative weighed:* No ADR, leaving the D10 revision only in `design.md`. Rejected because
    part 1 D10 and part 2 D5 archive with their changes, leaving no durable record in `docs/adr/` for
    why `reference-view.ts` carries no styling flag while Rows strips SGR and Modifiers preserves it.
- **Docs-pass disposition (never blocking):**
  - `docs/formats.md`: its `String modifier | Effect` and `Number modifier | Effect` tables keep the
    concrete multi-locale/scale examples authors need (`117,986` vs `117.986`, `1M` vs `1 Mio.`,
    `1.34 kB`, `(0.10)` vs `-0,10`) and drop general summary prose, pointing at `/jefferson`'s
    Modifiers (`m`) section as the live list and one-line meanings (following part 1 D15's precedent
    for `docs/instruments.md`); its `Colours` paragraph likewise points at Modifiers for the running
    theme's live foreground names.
  - `README.md`: update `"three sections"` (`:19`, `:25`) to four sections.
  - `ARCHITECTURE.md`: add `reference-modifiers.ts`, `listedModifiers` in `format.ts`, `writeNumber`
    in `reference-sections.ts`, and `locale` on `Configuration`.
  - `AGENTS.md`: update `"Adding a reference section"` step 2 (`v, i, r, m are taken`) and step 4
    (`plainText` and strip apply to provider/configuration strings and rendered values except
    Modifiers' own examples, which keep the format language's styling).

## Risks / Trade-offs

| Concrete case | Mitigation |
|---|---|
| `MODIFIERS` adds a fourth variant in `format.ts`, or a modifier entry omits `meaning`: Modifiers builder misses the new group or prints empty meaning. | Required `meaning` on `Modifier` and exhaustive `satisfies never` in `modifierKind`, paired with `Record<ModifierKind, string>` in `reference-modifiers.ts`, fail `pnpm typecheck` until mapped (D3). |
| Nothing has registered Jefferson's variables when `modifiersPage` runs: `parseFormat` throws `'names a variable Jefferson does not provide'`. | Check `inputs.registry.variable(...).kind === "known"` before calling `bind`, returning `""` for examples when unknown (D4). |
| Session has a live sample with `model: undefined` or `totals: undefined`: example or number modifier throws or prints stale text. | `resolveFormat` returns `""` when variable text is `undefined` before `numberSpec` runs; statement omits absent value without throwing (D4, D5). |
| `contextUsage` is `undefined`, or `contextUsage.percent` is `null` after compaction: `$bar(contextPercent)` draws wrong track or crashes. | `drawn` mirrors placed `$bar(contextPercent)` by construction (`""` when `contextUsage === undefined`, dim empty track `\x1b[2m░░░░░░░░░░\x1b[22m` when `percent === null`), pinned by differential test (D4). |
| Highlighted `|inverse` example visually swaps fg/bg, breaking solid `selectedBg` appearance, or emits `\x1b[49m` / `\x1b[0m`. | Truecolor byte test verifies no bg/reset codes inside examples and `selectedBg` reopened after every `RESET`; visual appearance in `forest-brass-dark` placed on Joel's live check (D2). |
| `system` theme enumerates `theme.colors` differently from `dark`, reordering rows on `/theme` switch. | `[...names].sort()` orders `Colours` in UTF-16 code-unit order independent of theme enumeration (D7). |
| A future pi version removes or renames `theme.colors` (`theme.d.ts:67`): `Object.keys(inputs.theme.colors)` throws during `render`. | `theme.colors` is typed on `Theme`, measured in `1.4.0`/`1.7.0`/`1.8.0`, and pinned in `startup.ts:75-78`; any throw surfaces loudly through pi's `uncaughtCrash` rather than failing silently (D7). |
| ICU number strings (`de-DE` `duration`, `long`, `compact`) differ between Node 22 and Node 26, making pinned strings flaky in CI. | Tests assert differential parity against a placed instrument via `instrumentBindings` in `en-US`, `de-DE`, and platform default (`tests/fixtures/machine-locale.ts`), never pinning `de-DE` ICU output (D5, D6). |
| Fresh binder per frame parses ~70 formats × 3 states (`~210` parses) on every frame while Modifiers is open. | Measured at `0.39 ms` (Node `26.13.1`) and `0.41 ms` (Node `22.22.0`) — `< 3%` of pi's `16 ms` render throttle — accepted for single-path parity with placed instruments (D4). |
| Below render 28 the written column clips, `$bar(contextPercent)` from 27 and `$timed(notice, 8)` from 24; at render 8 it draws no text. | A copy takes the highlighted line's `name` (`reference-view.ts:275-281`), never a drawn cell, so the clipboard receives the whole text at every width. The copy test runs at D9's `27` row (D8, D9). |
| A long model id overflows the `72`-column statement row at `76` columns. Measured, `596` of the `1,762` ids in pi `1.4.0`'s catalogs are longer than `24` characters, for example the `48`-character `global.anthropic.claude-sonnet-4-5-20250929-v1:0`. | D5's order puts the number first (`$totalTokens` before `$model`), so the clip takes the end of the model id, with `…` (D5). |
| A session before its first response has totals of `0`, and a young one only hundreds, so most `Number` rows read the same as the statement's input. Measured in `en-US` through `instrumentBindings`: at `0`, `group`, `compact`, `long`, `round`, and `sign` draw `0`, and `decimal` and `accounting` draw `0.00`; at `212`, `group`, `compact`, `long`, and `round` draw `212`; at `4,800` and above, every row but `round` differs. | Accepted, because the examples are live (R1) and the statement shows the input. Joel's live check (Migration Plan step 7) runs once `$totalTokens` reads several thousand (D5). |
| Part 1 or 2 requirement edits after `667a41f` get overwritten when part 3 archives last. | Carry-over step (Migration Plan step 2) and combined 6-step `mktemp -d` dry-run after the merge (Migration Plan steps 5–6) catch drift before archive. |

## Migration Plan

No data migration, no configuration key change, no published path (`exports["./instruments"]`)
change, and no new dependency. For the combined release, steps 5–9 below follow `owner-rulings.md`
R4's ordering and supersede parts 1's and 2's ordering steps; parts 1's and 2's `design.md` files
stay untouched.

1. **Build on branch 3.** Branch `reference-modifiers` sits off `reference-instruments-and-rows` at
   `667a41f` (`owner-rulings.md` R4). Landing the `remembered` fix here (D1) completes part 2's
   four-place section-addition contract, so branch 3 must stay in the combined merge.
2. **Carry MODIFIED blocks forward.** Any edit after `667a41f` to `"A section is chosen by a letter
   key"` or `"The header shows the sections with their letters"` in parts 1 or 2 is carried into
   this change's `MODIFIED` blocks in the same commits (`michael-council-rulings.md` stacking ruling).
3. **Implementation gate.** `pnpm typecheck`, `pnpm test`, and `openspec validate reference-modifiers
   --strict` green (expected `INFO` that archive refuses `MODIFIED` blocks until parts 1 and 2
   archive).
4. **Docs pass (same branch, never blocking).** Update `README.md`, `docs/formats.md` (D10),
   `ARCHITECTURE.md`, and `AGENTS.md` (steps 2 and 4), and write ADR `0036` (D10).
5. **Merge `3 -> 2 -> 1` (`owner-rulings.md` R4).** Run `git switch reference-instruments-and-rows
   && git merge reference-modifiers`, then `git switch reference-overlay && git merge
   reference-instruments-and-rows`. Both are fast-forwards today (`branch 1 ⊂ branch 2 ⊂ branch 3`,
   measured). A commit on branch 1 or 2 after its cut produces a merge commit instead, and its edits
   to the two `MODIFIED` requirements are carried forward by step 2. Branch 1's tip then holds all
   three change directories, committed.
6. **Combined dry-run before archive (run by the conductor; no coder task; supersedes parts 1's and
   2's ordering steps for the combined release — those two designs stay untouched).** Run
   `dir=$(mktemp -d) && git clone --quiet --branch reference-overlay --single-branch <repository> "$dir/dry"`
   to clone branch 1's tip after step 5 so the release branches stay untouched. Diff part 3's
   `MODIFIED` blocks against parts 1's and 2's deltas, confirm all six commands exit `0` in order,
   and then `rm -rf "$dir"`:
   1. `openspec archive reference-overlay --yes`
   2. `openspec validate reference-instruments-and-rows --strict`
   3. `openspec archive reference-instruments-and-rows --yes`
   4. `openspec validate reference-modifiers --strict`
   5. `openspec archive reference-modifiers --yes`
   6. `openspec validate --specs --strict`

   Re-run this step after any commit Joel's live check lands on branch 1.
7. **Joel's single live check (on branch 1; extends part 2's step 6 list), once `$totalTokens` reads
   several thousand tokens (Risks, the totals row).** Verify: four-section menu bar (`v`, `i`, `r`,
   `m`), Modifiers in `forest-brass-dark` (`Colours` in own foreground colours without `dim`,
   attribute examples and highlighted `|inverse` look), the statement row, `Number` examples in
   Joel's `locale`, live `$bar(contextPercent)` fill, static `$timed(notice, 8)` wording (`shows 8s,
   then hides` / `Shows after each change`), copying `|group`, and the 20 modifier meanings, at a
   terminal of `100` columns or more (D9's `90` row).
8. **Archive on branch 1.** After Joel's go, archive on branch 1 in order `1, 2, 3` with
   `openspec archive <change> --yes`, and commit.
9. **Pull request.** Open one pull request from branch 1 to `main`.
10. **Rollback.** Revert the merge commit on `main`; all three revert together. Nothing is
    persisted, no configuration key or published export changes, and the archive commit reverts
    cleanly with the code. Reverting part 3 alone is not a supported step, matching step 1 and part
    2's rollback.
11. **Post-merge hand-offs.** None beyond part 1's removal of `~/.pi/agent/extensions/dragon-lab.ts`.
    Joel's `~/.pi/agent/pi-jefferson.json` stays untouched throughout.

## Open Questions

None. All 22 council items are settled by `michael-council-rulings.md`, and all design choices
(export shape, example variables, statement format, 20 meanings, column headers and widths, `/jefferson`
description, and ADR `0036`) are decided above. Visual evaluation of `forest-brass-dark`,
highlighted `|inverse`, live bar fill, `|group` paste feel, and wording sits on Joel's single live
check in Migration Plan step 7.
