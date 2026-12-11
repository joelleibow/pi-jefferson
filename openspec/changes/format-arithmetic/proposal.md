# Proposal

## Why

Users cannot derive a new number from existing metrics in a format string, such as measuring a context bar against a limit other than the full window (plan-context.md; owner-rulings.md R2). Adding arithmetic to format strings lets anyone compute ratios and differences from numeric variables directly, so neither Jefferson nor provider extensions have to publish pre-calculated percentages (owner-rulings.md R1, R2). The design serves everyone who uses the extension, never the author's own configuration (owner-rulings.md R4).

## What Changes

- Formats gain `$calc(...)` for basic arithmetic with binary `+`, `-`, `*` and `/` over number literals and shared variable names written without `$`, with `*` and `/` binding before `+` and `-` left to right, no unary operator, `^`, `%` or nested `()`, and a single operand allowed (owner-rulings.md R3, R6; michael-orientation.md S2–S5).
- Inside `$calc(...)` and `$bar(...)` a token is read by the one name grammar and classified once: a match of digits, with at most one `.` followed by digits, is a number, and any other match is a name read as every name is. The one casualty is a provider variable whose extension name and variable name are both all digits: it can be neither an operand nor a bar argument, though `$1.5` still names it in text (michael-orientation.md Trap 3).
- `$bar(...)` accepts the same calculation beside a lone variable name, which is a calculation of one operand read by the same rule, and thresholds watch the number it draws. Whitespace is allowed between tokens inside the parentheses of `$calc(...)` and `$bar(...)`, while a space before `(` stays rejected (owner-rulings.md R6; michael-orientation.md S1, S17, Trap 4).
- Outside `$calc(...)` and `$bar(...)`, `+`, `-`, `*` and `/` stay literal text (`docs/formats.md:53`; michael-orientation.md Traps 1–2). Every format that loads today renders the same afterwards, apart from four:

  1. a bar of a provider's flag draws empty and its thresholds read 0, instead of its 1%;
  2. a bar whose provider number throws draws empty and keeps its text and label, instead of blanking the instrument;
  3. `$bar(1.5)`, where a provider names extension `1` and variable `5`, draws 1.5% instead of that variable's number;
  4. a composed variable whose values include `calc` and whose kind text writes `$calc(` loads today and is refused afterwards, the whole registration for a provider's declaration and the document for a document's `formats` (`michael-council-rulings.md`, ruling 12).

- A finite `$calc(...)` result with no number modifier formats in the active locale with no grouping, at most two decimals and no `-0`, and modifiers after `)` apply as after a variable except forms (`number-format.ts`; michael-orientation.md S9–S10, Trap 9). A calculation with no number renders `?` in text and draws `0` in a bar, and blanks the instrument only when an operand's own text is unknown; "no number" covers an operand with none, a divisor that reads 0, a reading that throws and a non-finite result (michael-orientation.md S7–S8). A divisor written as the literal `0` is refused when the format loads, because it is always a configuration error (`~/Projects/AGENTS.md`, "Strict and loud at contract boundaries").
- Calculations are accepted in every state's `format`, `active` and `inactive` and in a provider's default format, while a label stays literal text (`statusline/spec.md:895-897`, `:999`) and a plain format refuses one — a composed variable's kind text, a notice kind's or a provider's — naming the kind and quoting what was written (ADR 0012; michael-orientation.md S12).
- The `/jefferson` reference overlay adds `Calculations` as Modifiers' sixth group after `Visuals`, in the painting's teal, showing one live example that copies as written (owner-rulings.md R7; michael-orientation.md Trap 13).

### Out of scope

- No variable is added, removed, or renamed; compaction variables wait for the next exploration after PR review (owner-rulings.md R5; michael-orientation.md S14).
- No shipped instrument's default format changes (`model`, `context`, etc.) (michael-orientation.md §2, S14).
- No provider extension or published `exports["./instruments"]` contract changes (research-eleanor.md; michael-orientation.md S15).
- No runtime dependency is added (research-chidi.md Q4; michael-orientation.md S13).
- No release comes from this change: merging to `main` runs `.github/workflows/release.yml`, so the branch stops at PR and PR review (owner-rulings.md R5; michael-orientation.md Trap 14, S16).
- `calc` stays no reserved word: `$calc.x` remains a provider's variable, as `$bar.x` does (`michael-council-rulings.md`, ruling 12).
- `$timed(...)` is unchanged. Its existing refusal of every shape but one name and seconds already refuses a calculation, so this change adds no rule there (michael-orientation.md S12; `statusline/spec.md`, "$timed names the variable it shows and for how long").

### Open questions for council and design

None are recorded here. `council.md`'s `## Design Obligations` table is the one home for every question this change leaves to design, and the design answers each row there.

## Capabilities

### New Capabilities

### Modified Capabilities
- `statusline`: Add `$calc(...)` arithmetic to formats and `$bar(...)`, allow whitespace between tokens inside `$bar(...)`, drive thresholds from calculated bars, and keep arithmetic characters outside calculations as literal text.
- `reference-overlay`: Add `Calculations` as Modifiers' sixth group after `Visuals` in teal with one live example that copies as written.
- `instrument-registration`: Make a provided numeric reading that throws draw 0 instead of blanking the bar's instrument, point a provider function's entry cost at that rule, and let a provider's default format write a calculation.

## Impact

- Format parsing, validation, evaluation, bar rendering, and threshold evaluation must support `$calc(...)` expressions and multi-operand tracking across instrument states and provider default formats (research-eleanor.md).
- Configuration and registration validation must refuse malformed calculation shapes and calculations inside a plain format — a composed variable's kind text, a notice kind's or a provider's — while preserving literal labels (`statusline/spec.md:895-897`, `:999`; research-eleanor.md).
- A provider's default format gains the calculation, so a Jefferson older than this change refuses that instrument alone when the default names one (michael-orientation.md Trap 15).
- `/jefferson` reference content and palette wiring gain the sixth Modifiers group `Calculations` in teal (owner-rulings.md R7).
- Existing provider extensions (`taiknr`) and the published `exports["./instruments"]` contract need no change (research-eleanor.md; michael-orientation.md S15).
- Automated checks must pin default calculation formatting on CI's two Node versions, 22 then 26, in one job (`number-format.ts`; research-chidi.md Q3; michael-orientation.md Trap 9; `.github/workflows/ci.yml:16-17`).
