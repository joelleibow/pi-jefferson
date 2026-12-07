# Red/green spike: reference-modifiers

Every check the design and the delta specs imply is red at the base and green with the smallest change the design specifies, on Node 26.13.1 and on Node 22.22.0, with `pnpm typecheck` clean and the whole suite at 1213 of 1213. The project checkout at `/Users/joelleibow/Projects/pi-jefferson` was not touched (its `git status` still shows only the untracked change directory), nothing was committed, pushed or staged, and no model call was spent.

## How the spike ran

- **Base:** `git clone --single-branch --branch reference-modifiers` of `/Users/joelleibow/Projects/pi-jefferson` into `dir=$(mktemp -d)` → `$dir/spike`. The clone's `HEAD` is `667a41f Close the four minor findings the validate pass recorded`, the base the brief names; `openspec/changes/reference-overlay` and `openspec/changes/reference-instruments-and-rows` are tracked on the branch, and this change's directory was copied in untracked (`cp -R .../reference-modifiers openspec/changes/`).
- **Install:** `pnpm install --frozen-lockfile` inside the copy (`pnpm v12.17.0`, `@earendil-works/pi-coding-agent 1.4.0`, `pi-tui 1.4.0`, `typescript 7.0.2`). Nothing links to another checkout's `node_modules`.
- **Read in full before building:** `owner-rulings.md`, `design.md`, `specs/reference-overlay/spec.md`, `design-review.md`, `proposal.md`, `plan-context.md`, `michael-orientation.md`; then in code `format.ts`, `reference-sections.ts`, `reference-lines.ts`, `reference-view.ts`, `reference-content.ts`, `reference-variables.ts`, `reference-rows.ts`, `configuration.ts`, `instrument-binding.ts`, `instrument.ts`, `startup.ts`, the `tokens`/`model` variables, and the pins in `tests/jefferson.test.ts`, `tests/reference-view.test.ts`, `tests/format.test.ts`, `tests/fake-theme.ts` and `tests/fixtures/machine-locale.ts`.
- **Commands, in order:** `pnpm typecheck`, `node --test tests/reference-modifiers.test.ts`, `node --test tests/jefferson.test.ts`, `node --test tests/reference-view.test.ts`, the full `pnpm test` on Node 26.13.1, the same suite on `~/.local/share/fnm/node-versions/v22.22.0/installation/bin/node`, `openspec validate reference-modifiers --strict` (run in the project checkout, read-only; it reports *valid* with the expected INFO that `reference-overlay`'s target spec does not exist yet). Base measurement probes were throwaway files inside the copy, deleted afterwards.
- **Where the checks live:** `tests/reference-modifiers.test.ts` (new, 17 checks `A1`–`A18`), plus stated changed expectations and two new pins edited in place in `tests/jefferson.test.ts`, `tests/reference-view.test.ts`, `tests/format.test.ts` and `tests/fake-theme.ts`, and `tests/configuration.test.ts`'s four-file-state `locale` case carried as `A13` in the new file. The design's placement (tests joining existing files) is the implementation's business; each check below names the requirement or decision it proves, and the report's `Gaps` lists where the design's test list was short.

## The change the spike built

Smallest change per the design, nothing more:

| File | Change |
|---|---|
| `extensions/jefferson/format.ts` | `meaning` required on each of the 20 table entries; new exports `ModifierKind`, `ListedModifier`, `listedModifiers()`; private `modifierKind` exhausting `Modifier`. `Modifier`, `MODIFIERS`, `mutate`, `fills` and `MODIFIERS.get` untouched (D3). |
| `extensions/jefferson/components/reference/reference-sections.ts` | `writeNumber` moved here under `NUMBER_TEXT`/`NUMBER_WIDTH`; `MODIFIER_BAR_WIDTH`, `TIMED_EXAMPLE_SECONDS`, `TIMED_DESCRIPTION`; `MODIFIERS_HEADERS`, `modifiersPlan`, `SECTIONS.modifiers`; header updated (D5, D8, D9). |
| `extensions/jefferson/reference-variables.ts` | its private `writeNumber` deleted; imports the one rule (D5). |
| `extensions/jefferson/configuration.ts` | required `readonly locale: string \| undefined` on `Configuration` and `NormalizedDocument`, answered by `normalizeDocument` and `undefined` on the none, unreadable and rejected returns (D6). |
| `extensions/jefferson/components/reference/reference-lines.ts` | `"modifiers"` added to `SectionKey` (D1). |
| `extensions/jefferson/reference-content.ts` | `modifiers: modifiersPage` in `BUILDERS` (D1). |
| `extensions/jefferson/reference-modifiers.ts` | new builder: statement row, three modifier groups from `listedModifiers()`, dynamic `Colours`, `Visuals` (D4–D8). |
| `extensions/jefferson/components/reference/reference-view.ts` | `remembered` built from `Object.keys(SECTIONS)`; no other view change (D1). |
| `extensions/jefferson/startup.ts` | command description literal; `theme.colors` enumeration appended to the theme pin comment (D10, D7). |

## Base measurements

Base = the branch's own code, with the spike's checks and stated changed expectations in place and the implementation absent.

- `pnpm typecheck` — **fails**: `tests/reference-modifiers.test.ts(396,35): error TS2339: Property 'locale' does not exist on type 'Configuration'` (and seven more of the same), plus `Property 'modifiers' does not exist on type 'Readonly<Record<SectionKey, SectionSpec>>'`.
- `pnpm test` on Node 26.13.1 — `ℹ tests 1213`, `ℹ pass 1187`, `ℹ fail 26`. The 26 are exactly the checks and the stated changed expectations this change turns green (17 in the new file, `redgreen S4`, `redgreen S9`, four pins, three `format.test.ts` segment expectations).
- After the change: `pnpm typecheck` silent; `pnpm test` on Node 26.13.1 `1213 / 1213`, and on Node 22.22.0 `1213 / 1213`.

## The checks

Each check names the contract it proves, its red at the base, and its green after the change. "Red at the seam" means the assertion text names the missing section (`the content seam answers a Modifiers tab`) rather than the code throwing, because the helper that reaches the builder answers an assertion when the seam has no Modifiers tab.

### A1 — the section, its header and the menu bar (D1, D9; specs "A section is chosen by a letter key", "The header shows the sections with their letters", "One table's header")

- **Contract:** pressing `m` shows Modifiers' table; the menu bar reads `v variables · i instruments · r rows · m modifiers` with the open one in the accent; the header is `Written`, `Example`, `Meaning` and never `Shows`; the first selectable line is highlighted.
- **Red at base:** `AssertionError: the Modifiers header row is drawn` (pressing `m` changes nothing, so Variables stays in view).
- **Green before the change?** No. **Green after:** `✔ A1 m opens Modifiers, whose three columns sit under a four-section menu bar`. Measured: the menu bar is 50 columns, the header's three headers in drawing order are `["Written","Example","Meaning"]`, and the first highlighted line is `|capitalize`.

### A2 — one page, no tabs, headings skipped (D1; specs "The tab keys in Modifiers", "Headings are skipped", "The hints in Modifiers")

- **Contract:** `tab`, `shift+tab` (`\u001b[Z`) and `M` change nothing; the hints row is `esc close · j k arrows move · enter copy`; `j` past the last `String` line lands on the first `Text attributes` line, skipping its heading.
- **Red at base:** `AssertionError: the hints name no source key, because Modifiers has one page` (Variables' hints name `tab sources`).
- **Green after:** `✔ A2 …`; the walked names are `["|upper","|lower","|bold"]`.

### A3 — the fifth edit site (D1; `michael-orientation.md` trap 12)

- **Contract:** adding a section costs one `SectionKey` member, one `SECTIONS` entry, one builder and one `BUILDERS` entry, and `reference-view.ts` needs no edit.
- **Red, measured by command:** with everything else in place and D1's `remembered` reverted to the three-key literal, `pnpm typecheck` fails `extensions/jefferson/components/reference/reference-view.ts(174,9): error TS2741: Property 'modifiers' is missing in type '{ variables: …; instruments: …; rows: …; }' but required in type 'Record<SectionKey, Remembered>'`.
- **Green after:** with D1's record built from `SECTIONS`, `pnpm typecheck` is silent.

### A4 — styled examples, and the selection across them (D2; spec "Highlighting a styled example")

- **Contract:** each example span carries its own SGR and writes no background code (`4[89]`) and no full reset; `inverse` writes `\x1b[7m` and `\x1b[27m`; on a highlighted row the selection's background is in force and every `\x1b[0m` is followed by the selection reopen.
- **Red at base:** `AssertionError: the content seam answers a Modifiers tab`.
- **Green after:** `✔ A4 …`. Measured spans: `|bold` = `\x1b[1mclaude-opus-4\x1b[22m`, `|dim` = `\x1b[2m…\x1b[22m`, `|inverse` = `\x1b[7m…\x1b[27m`, `|accent` = `\x1b[38;2;1;2;3m…\x1b[39m`; the row keeps `\x1b[7m` and `\x1b[48;…` and every reset reopens.

### A5 — five headings, groups and meanings from the one table (D3; specs "Five groups in order", "The three modifier groups", "Every modifier carries a meaning")

- **Contract:** headings `String`, `Text attributes`, `Number`, `Colours`, `Visuals` in that order; each group's lines equal the design's 20-entry table for that kind in table order; each line carries the design's meaning literal; `id = name = shownName` on every line.
- **Oracle:** the design's D3 table, written literally in the test — not the code's own projection.
- **Red at base:** red at the seam. **Green after:** `✔ A5 …`.
- **Non-vacuity, measured:** changing `upper`'s meaning to `CHANGED` in `format.ts` turns A5 red at `actual: 'CHANGED'`, proving the line reads the table rather than a copy.
- **D3's "a modifier added to the table appears with no builder edit", measured:** adding `["sparkle", { style: "italic", meaning: "A modifier added later" }]` to the table with **no** builder edit lists `|sparkle` under `#Text attributes` with that meaning, and `pnpm typecheck` stays clean.

### A6 — a required meaning and an exhaustive kind (D3; spec "A modifier added to the table")

- **Red (a), measured by command:** deleting `meaning` from the `bold` entry fails `pnpm typecheck` at `format.ts(93,12)`: `Property 'meaning' is missing in type '{ style: "bold"; }' but required in type '{ readonly style: StyleAttribute; readonly meaning: string; }'`.
- **Red (b), measured by command:** adding a fourth `Modifier` variant (`{ readonly pad: number; readonly meaning: string }`) fails at `modifierKind`: `TS2322: Type '{ readonly pad: number; … }' is not assignable to type 'ModifierKind'` and `TS1360: … does not satisfy the expected type 'never'`.
- **Green after:** both restored, typecheck silent.

### A7 — one home for the modifier names (D3; spec "One home for modifier names")

- **Pins:** the existing `every modifier name is spelled once, in format.ts's table` and `every number modifier is one entry of format.ts's table` stay green with the new builder; the string-mutation pin changes as the design states, to `\["<name>", \{ mutate: <binding>, meaning: "[^"]+" \}\]`, keeping the lodash binding assertion.
- **Red at base:** the export pin (`listedModifiers`, and the new file) and the string-mutation pin. **Green after:** all green.
- **Non-vacuity, measured:** writing `const LEAKED_NAME = "upper";` in the builder turns `every modifier name is spelled once` red (`upper` found outside `format.ts`).

### A8 — string and attribute examples through the format language (D4, D5; spec "String and attribute examples")

- **Contract:** `|upper` → `CLAUDE-OPUS-4`, `|lower` → `claude-opus-4`, `|capitalize` → `Claude-opus-4`, `|bold`'s visible text → `claude-opus-4`, `|group` → `125,000`, `|percent` → `125000%` over `$totalTokens` of 125000.
- **Red at base:** red at the seam. **Green after:** `✔ A8 …`.

### A9 — nothing registered (D4, D8; spec "Nothing has registered")

- **Contract:** an empty `createRegistry()` draws every modifier, colour and bar example empty, and does not throw; the timed line keeps its constant description.
- **Red at base:** red at the seam. **Green after:** `✔ A9 …`.

### A10 — an example variable with no value (D4; spec "An example variable with no value")

- **Contract:** a live sample with `model: undefined` draws the string, attribute and colour examples empty without throwing, while the number group still reads its own variable (`125,000`).
- **Red at base:** red at the seam. **Green after:** `✔ A10 …`.

### A11 — the statement row (D5; spec "Statement names the example variables")

- **Contract:** live — `Examples: $totalTokens: 125k (125000) · $model: claude-opus-4`; a number equal to its own text — `Examples: $totalTokens: 0 · $model: claude-opus-4`; nothing registered — `Examples: $totalTokens · $model`.
- **Red at base:** red at the seam. **Green after:** `✔ A11 …`.
- **Non-vacuity, measured:** swapping the two variables' order turns A11 red.

### A12 — no live sample (D4, D8; spec "No live sample")

- **Contract:** with `sampledAt: undefined` the statement names only the variables, every live example including the bar is `""`, and the groups, meanings, styled colour names and timed description draw as with a sample.
- **Red at base:** red at the seam. **Green after:** `✔ A12 …`.

### A13 — the configuration's locale (D6; spec "Number examples use the configuration's locale")

- **Contract:** `Configuration.locale` answers `"de-DE"` for a file that sets it, `undefined` for an accepted file that writes none, for no file, for a rejected file that wrote `"locale": "de-DE"` beside a bad `rowGap`, and for an unreadable file.
- **Red at base:** `AssertionError` at `acceptedWithLocale.locale` — `undefined !== 'de-DE'` (and `pnpm typecheck`'s TS2339 above).
- **Green after:** `✔ A13 …`.

### A13b — the locale reaches the examples (D4, D6; specs "A configured locale override", "A rejected or absent configuration file", "An accepted file with no locale")

- **Contract:** all eleven number examples match a placed instrument's own `render` in each of the four file states' locales; `de-DE` writes `125.000` and `en-US` `125,000`, so the differential is not vacuous.
- **Red at base:** red at the seam. **Green after:** `✔ A13b …`. The platform-default path is proved by parity with a binding built with no locale argument — the same absence the footer's default row binds with; the platform's own value stays pinned by the untouched `C10` child-process fixture.

### A14 — the Colours group (D7; specs "Foreground colours without modifier collisions", "Colours matches parsed theme foreground modifiers")

- **Contract:** the lines equal the theme's `colors` keys filtered by `foregroundCheck` and minus the table's names, in code-unit order; `dim` is absent (it stays under `Text attributes`), no background appears, each line's written text and example carry that colour, and the meaning is empty.
- **Oracle:** `Object.keys(theme.colors)` filtered independently in the test.
- **Red at base:** red at the seam. **Green after:** `✔ A14 …`; measured, the theme carries 49 foreground names, only `dim` of them is in the table, so the group draws 48 colour lines.
- **Non-vacuity, measured:** removing `.sort()` turns A14 red.

### A14b — two themes that enumerate differently (D7; spec "Two themes with different key orders")

- **Contract:** `themeFor("truecolor")` and `new Theme({ ...FOREGROUNDS, accent: "" }, BACKGROUNDS, "truecolor")` enumerate `colors` in different orders (asserted first, so the equality cannot pass vacuously; measured: `accent` lands at index 55 of 56), and both draw the identical `Colours` order.
- **Red at base:** `AssertionError: the theme helper exports its token tables` (`FOREGROUNDS`/`BACKGROUNDS` are not exported at the base). **Green after:** `✔ A14b …`.

### A15 — no list of pi's colour names (D7; spec "Modifiers holds no list of pi's colour names")

- **Pin:** no name of the 49-token `FOREGROUNDS` table is quoted in `reference-modifiers.ts`, and the builder reads no theme file.
- **Red at base:** `the builder is a shipped file` fails — the file does not exist. **Green after:** green.
- **Non-vacuity, measured:** writing `const LEAKED_COLOUR = "accent";` in the builder turns it red with `accent is quoted in the builder`.

### A16 — the Visuals group (D8; specs "The live bar at a small fixed width", "The timed visual is described, not live", "Both visuals parse")

- **Contract:** `MODIFIER_BAR_WIDTH` is 10; at 43.2 %, 69 %, 70 %, 89 % and 90 %, with no `contextUsage`, and with `percent: null`, the bar line equals a placed `$bar(contextPercent)`'s own `render` at that width, with meaning `Fills to the number's share`; the timed line's written text is `$timed(notice, 8)`, its description `shows 8s, then hides` and its meaning `Shows after each change`, identical for a sample 8 000 ms later; both formats parse.
- **Red at base:** `AssertionError: the design's one bar width` — `undefined !== 10`. **Green after:** `✔ A16 …`.
- **Non-vacuity, measured:** setting `MODIFIER_BAR_WIDTH = 12` turns A16 red.
- **Weaker than the design's wording:** "never resolved" is proved behaviourally (constant text across samples) rather than by an expiry count, because a `$timed` resolution only returns an expiry when the piece actually shows (it needs a live notice in the sample); see `Gaps`.

### A17 — the columns and their widths (D9; specs "The width where the meaning column drops" and its three siblings)

- **Contract:** at `facts.widest = 20`, render 76 → `[22,26,22]`, 60 → `[22,12,20]` (the narrowest showing `Meaning`), 59 → `[22,26,0]` (one narrower: gone), 40 → `[22,12,0]` (the narrowest showing `Example`), 39 → `[22,0,0]` (one narrower: gone), 28 → `[22,0,0]` (Written whole) and 27 → `[21,0,0]` (Written clips). The drawn frames agree one column either side of each threshold.
- **Red at base:** `AssertionError: the section record carries modifiers`. **Green after:** `✔ A17 …`; the rows asserted are D9's 76/60/59/40/39/28/27, and the intermediate rows (120, 94, 90, 74, 61) follow from the same formula, checked by arithmetic rather than asserted.
- **Measured, matching D9's note:** at render 27 the highlighted `$bar(contextPercent)` row draws `│ → $bar(contextPercen…`, because a non-final column keeps its two-column gap, so its text width is 19; at 28 it draws whole.

### A17b — a live example that changes length (D9; spec "A live example that changes length")

- **Contract:** a 48-column model id and a one-character id plan the same columns at render 76.
- **Red at base:** `AssertionError: the section record carries modifiers`. **Green after:** `✔ A17b …`.

### A18 — copy texts (D1, D8; specs "Copying a modifier", "Copying a theme colour", "Copying each visual", "Copying when the written column drops")

- **Contract:** `enter` on `group` copies `|group`, `c` on `accent` copies `|accent`, `enter` on the bar copies `$bar(contextPercent)`, `c` on the timed line copies `$timed(notice, 8)`, and the confirmation draws `copied <text>`; at a width where the written cell clips (render 20 draws `│ → $bar(contex…`), `c` on the timed line still copies the exact text.
- **Red at base:** `AssertionError: the walk never reached |group`. **Green after:** `✔ A18 …`; the four copied strings arrive in order and the confirmation reads `copied $timed(notice, 8)`.

### A19 — the command's description (D10; `michael-orientation.md` trap 13)

- **Stated changed expectation** in `tests/jefferson.test.ts`, retitled `redgreen S9 the command's description names the four sections it shows`, pinning `Show variables, instruments, rows and modifiers over the transcript`.
- **Red at base:** `✖ redgreen S9 …` (the base reads `Show the footer's variables, instruments and rows, over the transcript`). **Green after:** `✔`.

### A20 — one home for writing a number (D5; `council-structural-ST-3`)

- **New pin** `writeNumber has one home, and it is the reference's own table module`: exactly `components/reference/reference-sections.ts` holds `function writeNumber` among the shipped files.
- **Red at base:** the only definition is `reference-variables.ts:175`, so the pin fails naming `reference-variables.ts`. **Green after:** `✔`.

## Pins (already green at the base)

A check that is already green proves nothing about this change; these are recorded as pins, not reds.

- The base suite's 1187 unaffected tests, `openspec validate reference-modifiers --strict` (valid, with the expected INFO that `reference-overlay`'s target spec does not exist yet), and `pnpm typecheck` on the base code itself.
- `redgreen S4`'s position assertions (the menu bar is the row under the art and above the tab strip) and its mark-moves assertions, which the new literal leaves intact.
- The three "spelled once" pins over shipped files, the `FORMAT`/`serialize`-style export pins for every other file, and Rows' plain-value rule (part 2 D5) — all green before and after.
- `tests/configuration.test.ts`'s `C10` platform-default fixture, untouched: the spike's `A13b` reads parity with a no-locale binding instead of spawning it again.
- The per-frame cost claim: measured `0.435 ms` per `modifiersPage` call over 70 rows on Node 26.13.1 (design measured `0.39 ms`), well under pi's 16 ms render throttle. Node 22's timing was not re-measured (the design measured `0.41 ms`); the suite passes there.

## Gaps

Every place the design, the specs or the plan did not survive contact with the code.

1. **`tests/format.test.ts` is missing from the design's changed-test list.** Design D3 makes `meaning` required on every `Modifier` variant, and three existing tests pin a parsed modifier object by deep equality:
   - `a literal the trim empties is dropped and the trim goes on to the next segment` (`format.test.ts:199-203`),
   - `that name after another modifier is the colour, not the form` (`:430-435`),
   - `dim keeps its meaning where the theme carries a dim colour too` (`:468-472`).

   All three are red at the base with the required `meaning` in their expectation (`+ meaning: 'Adds the dim (faint) attribute'`) and green after; the spike updated them, each keeping every other asserted field and its intent. The design's "Changed tests" section names only `tests/jefferson.test.ts` for this decision. **Decision touched:** D3; evidence above. Whether that counts as a stated changed expectation (as the string-mutation pin is) or needs Michael's word is the conductor's call, not mine.

2. **The spec's "Copying when the written column drops" cannot happen as written.** `modifiersPlan` returns `written = Math.min(shared, …)`, which is never 0 while a render exists, and `referenceSections`' other plans use 0 only for columns that give way. Measured: at render 27 the written cell is 21 columns and the text width 19, so `$bar(contextPercent)` clips to `$bar(contextPercen…`; the column never drops. The scenario's premise ("the render width drops the written column") is therefore always false; the nearest true behaviour — a clipped written cell that still copies exactly — is what A18 checks, at render 20. **Decision touched:** D9's give-way order and the spec requirement "Modifiers copies each line ready to paste in a format". The requirement's conclusion (copy is exact regardless of what the width shows) holds; only its premise does not.

3. **"The timed visual is never resolved" has no observable proxy for a resolution's expiry.** D8 and its spec say `$timed` must not be bound or resolved, and the proof the design implies is the absence of an expiry. Measured: `resolveFormat` on `$timed(notice, 8)` returns `expiries: []` unless the sample carries a *showing* notice, so an expiry count cannot distinguish "never resolved" from "resolved with nothing showing" in a fixture without a notice. The spike proves it behaviourally instead (identical texts eight seconds apart) and by the `expireAt` no-op `drawn` never calls. **Decision touched:** D8; the design's Risks row ("`$timed` resolved live would hand the store an instant") is true but not reachable by the check the design's own wording suggests.

4. **`council-critic-CR-R1-4`'s second theme needs `FOREGROUNDS`/`BACKGROUNDS` exported, and the design puts that export in the changed-tests list only.** It is in the list (A14b depends on it), and the measurement reproduces: `accent` set to `""` lands at index 55 of 56, `getFgAnsi("accent")` still answers `\u001b[39m`, and `foregroundCheck` still counts it as a foreground, so the sort — not the enumeration — is what the check pins. No decision is wrong here; recorded because the export is a test-only widening of a fixture the design otherwise freezes.

5. **`writeNumber`'s move leaves a pin that matches the word, not the definition.** The new pin searches for `function writeNumber` among the shipped files, which a future helper named `writeNumberOf` would have tripped. The spike hit this itself and answered it by calling `numberOf` and `writeNumber` directly in the statement row rather than wrapping them. **Decision touched:** D5; the pin's shape belongs to implementation, and this is the note that says why the builder holds no such wrapper.
