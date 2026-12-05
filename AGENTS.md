# AGENTS.md

Notes for an agent working in this repository. `ARCHITECTURE.md` describes the parts; this file is the handful of things that are easy to get wrong.

## Words

In the code, a row holds cells, and a cell holds an instrument (Joel's ruling, 2026-11-03). Users and extension authors read only "row" and "instrument": a row holds instruments (Joel's ruling, 2026-11-16; [ADR 0015](docs/adr/0015-cell-is-no-longer-a-word-users-see.md)). "Cell" and "entry" are code vocabulary only. A configuration key, a printed warning, the README and a `docs/` page say neither word: they say "instrument", or describe a row's position. Prose in this file may use both about the model.

Never call the statusline concept a "module" or a "widget". Where the extension-source-layout spec uses "module" as a term of art, it means a source file, and new prose says "source file".

## Running things

```bash
pnpm typecheck   # tsc --noEmit
pnpm test        # node --test, source executed directly
openspec validate --strict
```

There is no build step. Node strips types at load, so only erasable TypeScript is allowed: no `enum`, no parameter properties, no runtime `namespace`, no decorators. Relative imports carry the `.ts` extension.

CI runs `pnpm test` on Node 22 and again on Node 26, so a string a test pins must be what both ICU builds write: `number-format.ts`'s strings are the case that catches it, and the header of that file names the two versions they were checked against.

The package publishes one subpath, `exports["./instruments"]`, and it points at `extensions/jefferson/instrument-contract.ts`, a file of type declarations. A CI step pins that target in the packed file list, so a change that moves the contract keeps the export, the tarball and the check in step.

## Adding an instrument

1. Add one file under `extensions/jefferson/components/instruments/` that imports `OFFERED_OPTIONS` from `instrument.ts` and declares the instrument — its name, its default format and the keys it offers, plus a `defaultLabel` if it needs one — then add it to `SHIPPED` in `extensions/jefferson/shipped.ts`. Its `name` is its registered name, `jefferson.default.<name>`, and `SHIPPED` is Jefferson's registration payload: those declarations beside the assembled shared set, posted through the same message an extension posts. **A declaration holds no variables.** Every name its format may write belongs to the one shared set in `extensions/jefferson/components/variables/`, one file per datum group, so a new datum adds its name there with its forms, its colour, its number, its composed set, its heading from `components/variables/headings.ts` and its one-line meaning — never to a declaration — because `/jefferson`'s reference draws that heading and that meaning beside the name. A number text more than one datum group writes lives in `components/variables/number-text.ts` rather than in a second copy. A `defaultLabel` carries no trailing space: binding adds the one gap, and a declared space would only be trimmed. `fills` is required on `Instrument`, and a declaration sets it when the instrument takes the row's spare columns at every reading, as `blank` does. Otherwise the format the state in force and the flag pick decides, so a `$bar(name)` in it fills the cell without saying so, and a threshold's own format or an `active` the flag reports can add or drop one there. `$timed(name, seconds)` is the other visual a format may write, and it decides no fill. `OFFERED_OPTIONS` is the one list of keys a declaration offers — the shipped ones, every definition a document makes, and the names a provider's declaration may accept; whether `thresholds`, `fill` and `formats` can be used follows the instrument's parsed formats, and whether `active` and `inactive` can be used follows whether a variable those formats name is a flag — never the declaration. A rule over a `thresholds` list lives in `extensions/jefferson/thresholds.ts`, which both settings paths call, and never in a settings path. A name after `|` is read in one order: a form the variable declares, then one of Jefferson's own names, then a foreground colour of the live theme. So `|dim` stays the attribute, and no file may write down the host's colour names or read a theme file — `parseFormat` takes a foreground check built from a theme, never a `Theme`. A variable with more than one rendering declares `forms` on itself, and `resolveFormat` renders the form a format names.
2. Variable resolvers read the store and return already-formatted strings. The bound render seam is `(readings, width, theme) => string`; never subscribe, poll, or cache host data.
3. If the store does not hold the data a variable shows, add it in `extensions/jefferson/data/`, along with whatever seeds or pushes it, then give the name its file under `components/variables/`. Do not reach for host state inside a variable or an instrument. An extension's variables read that extension's own fields, which arrive through `data/provider-fields.ts`, and no other datum.
4. A row sizes a cell from its text rendered at width 0, so an instrument's text must not depend on the width unless it fills. The test in `tests/instrument.test.ts` that compares width 0 with width 200 across the shipped instruments fails when one breaks this.
5. Add a test that proves the cell renders it, and one that proves alignment still applies.
6. A visual lives in `extensions/jefferson/components/visuals/` and imports no file of this package; `format.ts` mixes it in, and a declaration carries none of it. A visible time is the format's `$timed(name, seconds)`, which `format.ts` applies to the variable's text with the render's `sampledAt`: only that piece hides, and no declaration keeps time or subscribes. `shownUntil` is retired. The piece counts from the instant the variable's value last changed, so a variable hands out `changedAt` from the reading it shows, and a format that names a variable only inside a timed piece never blanks the instrument when it is unknown.

**A state is three formats.** Each state of an instrument — the top level and each honoured threshold — carries `format`, `active` and `inactive`, and `stateFormats(...)` in `format.ts` is the one order every instrument-wide reader walks them in. A reader over an instrument's formats takes the state list and flattens it through `stateFormats(...)`; reading one state's `format` alone silently drops a state's key, and the tests beside each reader are what catch that.

## Adding a notice kind

One notice kind is one line pi's transcript draws. To add one, add a member of `NoticeKind` in `extensions/jefferson/data/notice.ts`, one entry in `FORMATS` in `extensions/jefferson/components/variables/notice.ts`, and a subscription in `extensions/jefferson/data/session-data-feed.ts` only if a host event carries the kind. Every subscription joins the feed's one release, and the whole notice path stays dormant until some placed instrument's formats can name `$notice`: the read works that out from the parsed formats, and a placed instrument that binds later opens it through the feed's `openNotice`.

Two things a new kind must not break. **A kind's format is plain:** it names the values (`$tokens`, `$cost`, `$idle`, `$blocks`) and takes no modifier, no form and no visual — `$bar(...)` and `$timed(...)` are both refused — because styling belongs to the cell and an inner reset would drop the notice's `warning` foreground. **The two variable sets are not interchangeable:** `$notice` is the name a cell's format writes, and the composed set's `values` are the names a kind's text writes. Those values belong to `$notice` and are no shared names, so a `formats` entry that names `$notice`, or a cell's format that names `$tokens`, is refused. [ADR 0012](docs/adr/0012-a-composed-format-is-chosen-by-a-reading.md) says why the sets are split, and [ADR 0023](docs/adr/0023-variables-are-one-shared-set.md) says why the set belongs to the variable.

A kind's text carries the noun or the unit; a value carries the number. `$blocks` is `2` and `$idle` is `6`, because an English word inside a value is what a user writing their own words would have to work around, and the notice has two thinking kinds only because pi writes `thinking block` for one.

## Adding a reference section

1. Add the key to `SectionKey` in `extensions/jefferson/components/reference/reference-lines.ts`, its `SectionSpec` (`letter`, `label`, `hasSources`, `headers`, `plan`) to `SECTIONS` in `extensions/jefferson/components/reference/reference-sections.ts`, and a `SectionBuilder` directly under `extensions/jefferson/` wired into `BUILDERS` in `extensions/jefferson/reference-content.ts`. Both records use `Record<SectionKey, ...>` so `pnpm typecheck` refuses an incomplete section, and `tests/jefferson.test.ts` pins every shipped file and its exports.
2. Keep `components/reference/` free of `format.ts`, `registration.ts`, and `configuration.ts`: builders sit directly under `extensions/jefferson/` because they read those modules and import only types back from `reference-content.ts`. A section's `letter` is pi-tui's `KeyId` (`v`, `i`, `r`, `m` are taken); never write section letters into the view's hints literals (`HINTS` / `HINTS_WITHOUT_SOURCES`), because the menu bar draws them and 76 columns fits hints only without them.
3. `hasSources` controls both the tab-strip row (`sources` labels when `true`, `tab.lead` in default foreground when `false`) and whether `tab sources` appears in hints; leave `tab.source` and `tab.label` `undefined` when `hasSources` is `false`. Each section's `plan` reads only `shared` columns and `SectionFacts.widest` (`visibleWidth(texts[0])`), counting columns with `GAP` (`2`) and never reading live values.
4. Pass every provider or configuration string through `plainText` in `format.ts` (and strip rendered instrument values with `stripTerminalSequences` before `plainText`), except where a section's own requirement calls for Modifiers' format-language styling (`texts[1]` on modifier, colour and `$bar` lines, and `texts[0]` on `Colours` lines, keeping `id`, `name` and `shownName` plain and emitting no background or full-reset SGR). Never call `render` or `expireAt` on the store — Rows reads `holder.current.drawn` without arming timers, and Modifiers binds per frame with a no-op `expireAt` and reads `drawn` without resolving `$timed`. [ADR 0034](docs/adr/0034-the-reference-is-a-list-of-sections.md) records why sections are data, and [ADR 0036](docs/adr/0036-table-styling-belongs-to-the-builder.md) records why table styling belongs to the builder.

## pi's rules, copied

Three files copy a rule of pi's, and each header carries its own `shortcut:` line naming what it copies and the pi version it was checked against, so a search for `shortcut:` finds every copy. `data/cache-stats.ts` copies the cache-miss rule with its noise floor, its resets and its price; `data/notice.ts` copies the TTL, the stop-reason skip, the display gate, the cost suffix, the variants, the usage notice, the dropped-thinking delta and the footer token text; `data/session-data-store.ts` copies the walk's `getSessionStats` and `addUsageToTotals`, extended with the message counts.

Drift in the user's global pi between pin bumps is invisible, so check every constant and every rule against pi's own files when the pin moves, and move the pin in all three comments.

## Testing the footer's height

The footer's first line is row one; only the lines between rows are empty. A test of a row's horizontal geometry passes `rowGap` 0 to `createFooter` so every line is a row; a test of the gap reads the exact list of lines. The gap line is a bare `""`, so the helper that frames a row's line does not apply to it. [ADR 0008](docs/adr/0008-the-space-between-rows-is-the-stacks-gap.md) says why the first row sits flush on the editor.

## Two traps this repository has already paid for

**A pad needs a reset.** A cell's text may end with an open SGR. Spaces appended after it inherit the styling. Emit a reset before such a pad. The host resets between children, so only the intra-cell case is ours.

**Measure columns, never characters.** `visibleWidth` for measuring, `truncateToWidth` for clipping. A wide glyph dropped at a clip boundary leaves the text narrower than the arithmetic predicted, so compute the pad from the clipped result.

## Where decisions live

An `openspec/changes/<name>/design.md` records a change's decisions, and archives with it. Reasons that outlive a change belong in `docs/adr/`. The model belongs in `ARCHITECTURE.md`. If a rule is being retired, say so in an ADR rather than deleting it from a spec and leaving the next reader to guess why.
