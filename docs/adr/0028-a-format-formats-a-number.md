# 28. A format formats a number, and the platform writes it

Date: 2026-11-30
Status: Accepted. Supersedes the sentence of [ADR 0003](0003-a-format-carries-modifiers.md) that "the format language still never formats a number": a format does format the number the variable before it carries, and it still parses no number out of text and no Markdown. Every other sentence of ADR 0003 stays in force. The rulings are Joel's of 2026-11-29, in the `number-modifiers` change's `owner-rulings.md` (R1–R14), and the decisions are that change's `design.md` (D1–D3, D5–D13). Its sentence that a bar still draws a Boolean's 1 or 0 is amended by [ADR 0039](0039-a-format-calculates.md): a bar and a calculation read a Boolean as no number, so a bar of one draws an empty track and chooses its state at 0. Its rule that a format never parses a number out of text stands.

## Context

A variable has carried a number beside its text since the shared-variable set: `$bar(name)` draws it, a threshold chooses the state from it, and the format language never read it. ADR 0003 recorded why on 2026-11-06 — a format substituted values, and styling lived in the instrument's `style`. By 2026-11-29 a format styled, coloured and mutated its text, and the most precise thing a provider hands Jefferson was the one value it could not touch. A user holding `$taiknr.contextTokens` at 117986 read `117986`, the provider's own text, with no way to ask for `117,986` or `118K`.

Joel ruled the shape: *"The idea of providers simply providing numbers and then allowing users to format them as they would prefer seems most flexible."* Providers provide numbers; the user's format decides how they read.

The other route was to format the number out of the text, and every part of it invites a guess. 43.2 from a provider means 43.2%, 4.10 means four dollars, and a patched string cannot say which. So the format language reads the number itself, and never a number a text happens to spell.

## Decision

- **A number modifier formats the number a variable carries, never its text, and never parses a number out of text.** `$totalTokens|group` on 117986 renders `117,986`, and `$cost|decimal` on 0.0973 renders `0.10` where the variable's own text is `$0.097`.
- **Eleven names are one kind in the one table.** `group`, `compact`, `long`, `currency`, `percent`, `bytes`, `duration`, `round`, `decimal`, `sign` and `accounting`, each a line of the map that parsing, validation and rendering already read. `decimal` writes two decimals and `round` none, and neither takes a digit count or any other argument.
- **A chain's number modifiers become one formatting, applied before the string mutations.** A number modifier may stand anywhere in a variable's chain, and the formatting is a filled spec rather than a sequence: two of them render alike in either order, a colour or an attribute written before one takes effect exactly as it does after it, and only the string mutations see a written order.
- **A chain that cannot apply is refused where an unknown name is refused.** At most one of `currency`, `percent`, `bytes` and `duration`; one of `compact` and `long`; neither of those beside `bytes` or `duration`; one of `round` and `decimal`; `accounting` beside `currency` or beside no style. The warning names the instrument and both names, on the channel that already carries a format fault, so a document for Jefferson's own instruments is rejected whole and a provided instrument is refused alone.
- **The platform's `Intl` writes every number.** No package, no second formatting pipeline and no cache: the separators, units, patterns and compact forms are ICU's, and a package answers in English in every locale.
- **The locale is the document's, else the platform's default.** A top-level `locale` is canonicalised and checked when the document is read, and its absence passes no locale argument at all. No environment string is read, converted or handed back: a POSIX spelling, `C` and a tag carrying a modifier each throw when passed to `Intl`, inside the session-start handler, where no footer installs.
- **A number modifier changes its piece's text alone.** The variable's own colour still reads the text the variable handed out, a bar and a threshold still read the number they read before, a form's text still decides whether the instrument blanks, and a known number still cannot rescue an unknown text.
- **A number modifier does nothing where there is no number.** A variable whose number is missing, `null` or not finite, a Boolean, and literal text all render as they do with no modifier: no refusal, no warning, and the document loads.
- **A Boolean is no number without a provider changing.** A variable named for a field its extension declared `boolean` is a Boolean: its 1 or 0 is not formatted, and a bar still draws it.
- **Two decimals by default, and no `-0`.** A number shows at most two of its decimals and drops a trailing zero, money writes both of its own, a written digit count replaces them, a notation keeps its own rounding, and a value that rounds to zero renders with no sign.
- **A default format may write a number modifier from Jefferson 0.19.0.** Every earlier release refuses the names as names it does not implement.

## Alternatives weighed and not taken

- **A hand-written formatter per modifier.** It puts a locale's separators, units and patterns into this repository as rules of its own, against the ruling that number formatting follows the locale, and it is the string surgery the 2026-11-06 ruling keeps out.
- **A package for bytes and durations.** `pretty-bytes` writes English units in every locale, and `Intl.DurationFormat` is `undefined` on Node 22, pi's floor, and outside the `lib: ES2023` the repository typechecks against.
- **The platform's per-cent style for `percent`.** It multiplies by 100, so the reading of 43.2 that providers already hand over would render `4,320%`. The unit style writes `43.2%` and no provider changes.
- **Rounding every notated number to two decimals first.** It rounds twice: 1.2451 renders `1.3` where the notation writes `1.2`, and `|round|compact` on 1499.5 renders `2K` where it writes `1K`.
- **Refusing a number modifier where there is no number.** Joel chose to ignore it. A format is written once and a datum may be absent, so a refusal would take a whole document down over a missing number.
- **Passing `LANG`, or the tag the platform resolved, through to `Intl`.** A POSIX spelling throws, and so does the resolved tag of a locale that carries a modifier; a conversion table of Jefferson's own would be a rule laid over the platform's.
- **A cache of formatters.** A construction costs about 2.8 µs beside a formatting's 0.18 µs, and a cache would answer a locale or a declaration that has since changed.
- **Deleting ADR 0003's sentence.** A retired rule is recorded, not removed, or the next reader has to guess why it went.

## Consequences

- A format writes a number the way its user wants, from the number the provider already sends: `$taiknr.contextTokens|group` reads `117,986` and `|compact` `118K`, `$taiknr.rewriteDollars|accounting` reads `(0.10)` for -0.0973 and `|decimal` reads `-0.10`.
- Nothing that writes no number modifier changes: such a format renders byte for byte, the bar and the thresholds read the number they read, and every provider's declaration and the published contract's types stay as they are.
- A number's text is the platform's, so it is ICU's. A pinned string is checked on both Node versions CI runs, and a locale's narrow unit can differ between ICU builds.
- The document gains a key it did not have, so a misspelt `locale` draws no warning and numbers follow the machine, as every unknown key leaves its default.
- An older Jefferson refuses a document that names a number modifier, and refuses a provider's registration whole when its default format names one. Nothing tells an author which release is running, so an author supporting older releases keeps number modifiers out of default formats.
- Reversing this means retiring eleven names, returning the format language to substitution alone, and dropping the `locale` key, with the record that replaces this one saying why.
