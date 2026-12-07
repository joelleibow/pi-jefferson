# Eleanor research: reference-modifiers

Repository inspected: `/Users/joelleibow/Projects/pi-jefferson` (existing project, branch as stated in the brief). Scope: `/jefferson` reference section, format modifiers and visuals, their live examples, related tests and documentation. This is reconnaissance only; no implementation files were changed.

## Required project material

- `AGENTS.md` — read. It requires erasable TypeScript, `.ts` relative import suffixes, CI Node 22/26, column-width measurement, and documents the section-addition pattern. It also says names following `|` resolve in order: variable forms, Jefferson modifiers, then live-theme foreground colours; `|dim` therefore remains an attribute. Visual modules belong in `components/visuals/`, import no local package file, and are mixed by `format.ts`.
- `ARCHITECTURE.md` — read. It describes `format.ts`, `number-format.ts`, the format pipeline, section builders and seam, view, visual components, import boundaries, and project tests/docs placement.
- ADRs — `docs/adr/0034-the-reference-is-a-list-of-sections.md` read. Status: Accepted (2026-12-04). Summary: sections are data in a typed record; one builder per section is wired through a typed seam; view dispatch/menu/layout read the section record; each section owns its width rule; typechecking keeps section and builder records complete. Alternatives include view branching, generic width descriptors, separate views and one combined builder. No additional ADR files were supplied by this brief's binding-evidence list.
- Language/build configuration — `package.json` read: ESM TypeScript source executed directly, scripts `pnpm test` (`node --test`) and `pnpm typecheck` (`tsc --noEmit`), pi entry `extensions/jefferson.ts`, dependency `lodash-es`, and pi-tui/coding-agent as peer dependencies.
- Binding evidence directly read: this change's `owner-rulings.md` and `plan-context.md`; part 2 `design.md` (1,251 lines, output was truncated by the file reader after 571, so not fully retrieved in this pass); part 2 `michael-orientation.md` opening section; ADR 0034. **Gap:** the brief requested full part 2 proposal/design and every spec, part 1 design where not superseded, and the complete part 2 orientation §2. Those were not all read in full in this reconnaissance pass. The relevant directly inspected implementation and available design excerpts are cited below; this gap should be closed before making decisions.

## Binding scope and requested feature

`owner-rulings.md` R1 says a fourth section `Modifiers`, opened with `m`, no source tabs. It groups code-defined modifiers into String, Text attributes, Number and Colours, applies each to a live example, copies each modifier as `|name`, and includes a last Visuals group. Visual rows are `$bar(contextPercent)` with a small live bar/value and `$timed(notice, 8)` described but not timed live; visuals copy as written. R1's date list is a snapshot only: the section must display what the code defines. R2 places `m` in the existing menu. R3 carries forward navigation/copy/live behavior. `plan-context.md` identifies the relevant files and the part 2 architecture.

`feature_path.status`: `mapped` (the code and section machinery are located; requirements material has the gap noted above).

## Findings

### 1. Modifier definitions, kinds, application and export status

`extensions/jefferson/format.ts:70-99` holds the sole modifier table, `const MODIFIERS: ReadonlyMap<string, Modifier>`; it is **private**, not exported. Modifier shape is also private (`Modifier`, lines 49-53). The runtime map is already data-enumerable via `MODIFIERS.keys()` but inaccessible outside this module. It can provide names without duplicating a hard-coded list if a deliberately exported read API is added; currently consumers cannot import it.

| Kind | Current table entries | Payload / behavior |
|---|---|---|
| String | `capitalize`, `upper`, `lower` | Functions `upperFirst`, lodash `toUpper`, `toLower`. Applied in `resolveFormat` to the segment text after any number formatting, in written chain order (`format.ts:586-590`). `capitalize` is first-letter uppercase via `upperFirst`, not lodash's capitalize (which lowercases the rest). |
| Text attribute | `bold`, `dim`, `italic`, `underline`, `inverse`, `strikethrough` | `ThemeStyle` attribute keys. `mergedStyle` adds them as `true` and styling is applied to the piece (`format.ts:524-528`, `:618-632`). |
| Number | `group`, `compact`, `long`, `currency`, `percent`, `bytes`, `duration`, `round`, `decimal`, `sign`, `accounting` | Each has a `NumberFilling` `{written, fills:{slot,value}}`; `NumberSpec` defines slots. Requires a finite numeric datum when applied to a variable/timed segment; booleans and unavailable/nonfinite numbers do not format as numbers (`numberOf`, `:552-555`). For literal segments a number modifier does nothing. Number formatting precedes string mutation (`:581-590`). |

The brief's R1 number ordering differs from source order only in presentation. There is no extra `MODIFIERS` table found by the code inspected. `compact` and `long` are number notation; `group` grouping; `currency`, `percent`, `bytes`, `duration` styles; `round`/`decimal` digit counts; `sign` plus; `accounting` accounting-sign behavior. `NumberSpec` is exported from `number-format.ts`, but the modifier map/types are not. `formatNumber` is exported from `number-format.ts`; it delegates to `Intl`.

String modifiers need text; attributes style text; number modifiers need a finite number for their number-format effect. A variable may provide text and number separately (`numberOf`). No modifier is needed for a colour: colour names are resolved by the theme check, not `MODIFIERS`.

### 2. Theme colour names, precedence and rendering

`format.ts:662-672` exports `foregroundCheck(theme)`, a predicate calling `theme.getFgAnsi(name)` and returning false on throw. `parseFormat` receives this `ForegroundCheck`, not a `Theme`, and for `|name` checks forms first, `MODIFIERS.get(name)` second, then `check(name)` (`:396-416`). Thus a foreground token is accepted only if the live theme recognizes it, while reserved names shadow theme names (`|dim` is the text attribute).

The available runtime enumeration evidence is insufficient for a reliable `ThemeColor` list: prior part-1 research §5 (cited in brief, not retrieved here) says `THEME_TOKENS` is not exported and `theme.colors` combines 49 foreground with 7 background entries. Code's current `foregroundCheck` probes names but has no list API. The theme's foreground-only enumeration mechanism needs confirmation from the cited part-1 research before recommending an implementation. Once known, each displayed name can be drawn using its own color by styling the label with `{fg: name}` / `theme.fg(name, text)`; actual theme API usage in view should be checked before implementation.

### 3. Visuals

- `$bar(name)` grammar is parsed in `format.ts:285-308`: exact parenthesized argument must be one valid variable name, it must be the only width-taking variable, is resolved/recorded as a format name, and yields `{kind:"bar",name}`. Bar segments reject a modifier. In `resolveFormat` (`:635-649`) width remaining after non-bar segment visible widths is assigned to the bar. The binding supplies the bar number and fill, and `drawBar` produces filled `█` and empty `░` tracks (`components/visuals/bar.ts:27-40`). Non-number/nonfinite becomes 0, and percentage clamps to 0..100 (`:16-23`). Exact written syntax for the brief's example: `$bar(contextPercent)`.
- `$timed(name, seconds)` grammar is parsed in `format.ts:244-283`, with whole seconds 1–60 and no leading zero; only Jefferson-owned variables are allowed because timing uses `changedAt`. It yields a timed segment. `timed.ts:10-24` returns text only while `sampledAt < changedAt + seconds*1000`; otherwise undefined. Exact syntax: `$timed(notice, 8)`. Unlike the bar, it consumes no cell width specially; the format/binding forwards expiry only for rendered pieces. Overlay Rows uses `drawn`, not `render`/expiry; architecture and `AGENTS.md` explicitly prohibit arming timers from the reference.

### 4. Live example data and output variability

String and attributes should be demonstrated against a textual variable; number modifiers against a numeric variable, as the owner ruling asks. The brief names `contextPercent` for the bar. Its section examples must use variables guaranteed present in the current shared set. `notice` is a suitable text candidate only if the section can provide a stable live value; current `notice` may be absent, and timed visual is explicitly described rather than run. Inspect `components/variables/` definitions and live readings before fixing example values. Existing reference builders can render arbitrary demonstration text but actual modifier examples should exercise the format semantics rather than hard-code transformed output.

Number formatting is explicitly locale-sensitive: optional configuration `locale` is handed to `Intl.NumberFormat` (`number-format.ts:1-9`, `format.ts` ResolveOptions). If no locale is configured, platform default applies. `formatNumber` supports locale-aware grouping, compact notation, currency/unit, bytes and duration. Therefore rendered output cannot be pinned to one locale-specific string without explicit locale. `number-format.ts` header states it was checked on Node 22.22.0 (ICU 77.1) and Node 26.13.1 (ICU 78.3), with ICU output requiring recheck on floor bumps. Bar width and rendered fill depend on available columns/terminal width. Timed display depends on change instant and sampled time; the required row should be explanatory, not a live timer.

### 5. Part 2 section machinery touched by a fourth section

- `components/reference/reference-lines.ts:10`: add `"modifiers"` to `SectionKey` union.
- `components/reference/reference-sections.ts:132+`: add `SECTIONS.modifiers` with letter `m`, label, `hasSources:false`, headers, width plan. `SECTIONS` is `Readonly<Record<SectionKey, SectionSpec>>`, so omission becomes a type error.
- `extensions/jefferson/reference-content.ts`: add a builder to `BUILDERS` record (`Record<SectionKey, SectionBuilder>`); add builder file directly under `extensions/jefferson/` per import boundary. The seam dispatches by section and contains no section behavior.
- `components/reference/reference-view.ts`: key dispatch iterates `Object.keys(SECTIONS)` and matches each entry's letter; menu bar likewise iterates the record. No explicit per-section key or menu branch should be needed. Source tab selection/strip is governed by `hasSources`; false means lead line and source-less hints.
- Height/furniture budget in `reference-view.ts`: constants/layout use fixed furniture rows (top, menu, tab strip, statement, header, hints, bottom), with `layoutOf` thresholds. Adding a section adds no furniture row. Section itself must fit existing body-row budget; tiny-height behavior remains unchanged.
- Hints `HINTS` and `HINTS_WITHOUT_SOURCES` deliberately omit section letters because menu contains letters and 76 columns fit only without them. No `m` hint should be added.

Three-section assumptions likely pinned in `tests/reference-view.test.ts` (menu, section keys, width plans and heights), `tests/jefferson.test.ts` export pin and overall height expectations, and part-2 requirements/spec deltas. Design D1 says addition costs a SectionKey, record entry, builder file, and BUILDERS entry, with the two Record types enforcing completeness. Exact specific three-section assertions and requirement IDs remain to be checked in the part 2 specs and full tests.

### 6. Likely tests and docs to change

- `tests/jefferson.test.ts`: export pin must include any exported modifier enumeration API and the Modifiers builder; section file exports and `reference-content` builder/seam exports are pinned. Current export pin line needs locating before changes.
- `tests/reference-view.test.ts`: menu now four sections, `m` dispatch, source-less hints/lead, section layout/width and clipping. Existing menu expected three entries and exact render lines likely need updates. Existing height budgets are furniture-based, not increased by section count.
- New/expanded tests likely needed for modifier enumeration parity with `MODIFIERS`, group membership/application, live example rows, copy strings, dynamic theme foreground-only names and reserved-name precedence, and visuals syntax/content. Number text assertions should specify locale or avoid locale-dependent exact output.
- `docs/formats.md`: modifier tables should stay consistent with the code; code includes `bytes` and `duration` among number modifiers (both present in R1), and colour-name tables must remain dynamic/theme-dependent rather than a hard-coded list. Verify docs existing table before editing.
- `README.md`, `ARCHITECTURE.md`: README's command/overlay description may need the fourth section; architecture currently maps reference sections/builders and should mention Modifiers. `AGENTS.md` already describes section addition and constraints; update if the accepted implementation changes conventions.
- Relevant tests also include `tests/format.test.ts`, `tests/reference-content.test.ts`, and view/export tests. Full search for references to three sections and relevant spec scenario changes remains outstanding.

## Project structure and feature path

Relevant directories: `extensions/jefferson/`, `extensions/jefferson/components/reference/`, `extensions/jefferson/components/visuals/`, `extensions/jefferson/components/variables/`, `tests/`, `docs/`, `docs/adr/`, `openspec/changes/reference-modifiers/`, `openspec/changes/reference-instruments-and-rows/`.

Relevant files: `AGENTS.md`, `ARCHITECTURE.md`, `package.json`, `extensions/jefferson/format.ts`, `number-format.ts`, `reference-content.ts`, `reference-variables.ts`, `reference-instruments.ts`, `reference-rows.ts`, `components/reference/reference-lines.ts`, `reference-sections.ts`, `reference-view.ts`, `components/visuals/bar.ts`, `timed.ts`, `components/variables/context.ts`, `notice.ts`, `tests/jefferson.test.ts`, `tests/reference-view.test.ts`, `tests/reference-content.test.ts`, `tests/format.test.ts`, `docs/formats.md`, `README.md`.

Entry points: `extensions/jefferson.ts` loads startup; `startup.ts` opens overlay and composes its content callback; `reference-content.ts` dispatches to builder; `reference-view.ts` draws and handles section letter; `format.ts` parses and resolves modifier/visual semantics. Proposed flow is `m` -> `SECTIONS`/`SectionKey` -> view content callback -> `BUILDERS.modifiers` -> dynamic modifier/theme data from format/theme -> reference line copied as `|name`; visuals last group passes exact source syntax and bar example through formatting if live demonstration is required.

## Unknowns / gaps

1. Binding evidence listed above is incomplete: full part 2 proposal/design, all three specs, part 2 orientation §2, part 1 design and part-1 `research-chidi.md` §5 were not read in full during this pass. They must be read before any implementation disposition.
2. How to enumerate the running theme's foreground tokens excluding seven background names is unverified here; lookup/export details in pi's `Theme` should follow Chidi's cited research rather than guessing.
3. Which shared text datum is stable for live string/attribute rows, and which numeric datum is suitable for every numeric modifier example, requires reading current variable definitions and inspecting expected live behavior.
4. Exact three-section test pin locations, OpenSpec requirement IDs/scenarios to modify, and current README/docs format tables need a full search/read.
5. The requested report path is the only file written; no code, tests or configuration were modified.
