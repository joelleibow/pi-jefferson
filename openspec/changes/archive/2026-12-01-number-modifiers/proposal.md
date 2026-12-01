# Proposal

## Why

Providers hand Jefferson numbers, and Joel ruled that the user decides how they read (`owner-rulings.md`, R1). Today a format can substitute a variable's text and draw its number as a bar, and nothing more: the format language "MUST NOT format a number" (statusline, "An instrument's format is plain text and variables"), and ADR 0003 records that it never would. A user holding `$taiknr.contextTokens` at 117986 reads `117986` — the provider's own text — and has no way to ask for `117,986` or `118K`.

The mechanism for the fix already exists. Modifiers have chained after a `|` since 2026-11-06, and a variable has carried a number beside its text since the shared-variable set (`research-eleanor.md` §2: `number` is optional on `InternalVariable`, read by `$bar` and by thresholds, never by a format). This change makes that number writable.

## What Changes

- Eleven number modifiers join the one modifier table: `group`, `compact`, `long`, `decimal`, `percent`, `currency`, `accounting`, `sign`, `round`, `duration` and `bytes` (R2, with R7 renaming `fraction` to `decimal`). `long` is the long compact form R2 took and R10 made one option beside `compact`.
- A number modifier formats the number the variable hands out, never its text, and never parses a number out of text (R1).
- A number modifier may be written anywhere in a variable's chain. All of a chain's number modifiers combine into one formatting of the number, so the order they are written in is never visible; the written order decides only among text mutations and among colours, and number formatting runs first (R6; statusline, "A chain applies its modifiers by kind, not as written").
- A number modifier does nothing where there is no number: a variable whose number is missing, `null` or not finite, a Boolean, and literal text. The text renders and the document still loads (R3, R4).
- A chain asking for two number formattings that cannot both apply is refused when it can first be checked — when the document is read, or once the extension it waits on registers — naming the instrument and the two modifiers (statusline, "Two number formattings that cannot both apply are refused").
- A form and a number modifier compose: the modifier formats the number where the variable carries one, and the form's text renders where it does not (statusline, "A number modifier formats the number a variable hands out").
- A Boolean needs no provider change. Jefferson treats a variable whose name is a field its extension declared `boolean` as a Boolean, reading the field types the extension holds at that render, so a field a later registration declares applies from the next render (R13; statusline, "A Boolean is not a number").
- Number modifiers follow the locale the platform resolves from the environment pi started with, and a new top-level `locale` setting overrides it (R5).
- `percent` reads the number on the 0–100 scale, so 43.2 renders as 43.2% with no provider change (R8).
- `compact` and `long` write the platform's own forms — `118K`, `1 Mio.`, `118 thousand` — not a spacing rule of Jefferson's own (R10).
- Every number modifier shows at most two decimals; a notation keeps its own rounding and rounds a number to two decimals first only where it would otherwise show a third, so money's two give way to a notation (R11, R10).
- `accounting` writes a negative in parentheses where the locale's accounting pattern does, so -0.0973 renders `(0.10)` in en-US (R12); German writes its own `-0,10`.
- No value renders as `-0`.
- `duration` and `bytes` read their numbers as seconds and as a count of bytes on the base-1000 scale, both written in the locale's own units by the platform, so the change adds no runtime dependency.
- A number modifier changes only the text it renders: the variable's own colour still reads the text as it arrived, and the bar and thresholds still read the number they read today.
- Jefferson ships `spacer`, an instrument with no label and no text that fills (R15).
- Nothing else moves. Every format that writes no number modifier renders byte for byte as it does now, the published contract's types are unchanged, the new names stay refused on `$bar(...)` and in a notice kind's text as every modifier is, and no provider changes (R13).

**Deliberately not in this change.** Jefferson's own default texts keep their own rules — `compactCount`'s `118k`, cost's `$0.420`, the context percentage's `43.2%` — because R5 covers number modifiers only. `decimal` takes no argument, and no name carries a digit count (R7). The `/jefferson` tables keep the `Variable` and `Shows` layout the custom-instruments change gave them, with no number column (R14).

## Capabilities

### New Capabilities

None. The change extends capabilities the project already has.

### Modified Capabilities

- `statusline`: what a format may write. The plain-text rule now allows a number a modifier formats; chaining is classified by kind rather than written order; the string-modifier requirement says which mutations are its own; the number-carrying table becomes the list a number modifier formats. Added requirements cover the modifiers, the clashes, the two decimal rules, the locale and the no-negative-zero rule; the content-width and default-label requirements make room for `spacer`, and an added requirement ships it (R15).
- `instrument-registration`: a variable whose name is a field its extension declared `boolean` counts as a Boolean, so no provider changes to keep a flag out of number formatting.

## Impact

- **Source:** the format language and the one modifier table (`format.ts`), the top-level configuration reader (`configuration.ts`), the registration path that holds an extension's field types (`data/provider-fields.ts`, `registration-listener.ts`, `instrument-binding.ts` and `variable.ts`), one source file for number formatting (the design names it and its home), the contract's `number` comment, and the `spacer` declaration (`components/instruments/spacer.ts`, joined in `shipped.ts`).
- **Docs:** `docs/formats.md` (the modifier list, the names that cannot combine, and the order they apply in), `docs/configuration.md` (the `locale` key), `docs/instruments.md` and `docs/extension-authors.md` (what a variable's `number` is for, that a variable named for a boolean field is a Boolean, and the first Jefferson version whose default format may write a number modifier). ADR 0003's "The format language still never formats a number" is superseded by a new ADR, as AGENTS.md requires.
- **Runtime:** the platform's `Intl` writes every number, and its output is ICU's: `Intl.DurationFormat` is absent on Node 22, pi's floor, and CI runs the suite on Node 22 and Node 26, so every pinned string is checked on both ICUs. `compact` and `currency` differ by locale in ways `research-chidi.md` §1 measures. The manifest declares no dependency this change adds.
- **Tests:** no number-modifier test exists yet (`research-eleanor.md` §7). Tests assert code points, not typed spaces, and pass an explicit locale, with the one machine-default case running in a child process of its own, including the late-registration path for `$taiknr.contextTokens|compact`.
- **Untouched:** the published contract's types and packed export, the bar's normaliser and thresholds, the notice path's copy of pi's token and cost rule, Jefferson's default instrument texts, the `/jefferson` report, and the lookup order a `|` name follows (form, then Jefferson's names, then a theme foreground colour).
