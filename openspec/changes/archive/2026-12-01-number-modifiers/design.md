# Design

## Context

The number this change makes writable already exists. A variable carries an optional numeric reading
beside its text, and two readers use it today: `$bar(name)` and thresholds, both through the binding's
once-per-sample read of the bar's variable (`instrument-binding.ts:418-421`), which for a provider's
variable calls the adapter's guarded member (`:272-286`; `research-eleanor.md` §2). The format language
is the reader that has never touched it: `resolveFormat` builds a piece from a variable's text, applies
mutations and styles, and reads no number (`research-eleanor.md` §1). This change gives that language
the number and nothing else.

Five seams the change builds on, and what each already holds:

- **The one modifier table.** Every name a `|` may carry lives in one map, read by parsing, validation
  and rendering (`format.ts:48-60`; statusline, "A name carried in two places"). Jefferson's names are
  looked up before a theme foreground colour (ADR 0021).
- **The lookup handed to the resolver.** `resolveFormat(lookup, segments, style, readings, width,
  theme, options)` takes its variables as `VariableLookup = (name) => Answer`, declared in
  `components/variables/variable.ts:44`; a known answer carries `{ full, variable }`. The only caller
  is the binding (`instrument-binding.ts:462`), and the lookup it passes is
  `ConfigurationSource.variable`, built at `startup.ts:154` over `registration.ts:83`. The format
  language therefore reaches no registration and no `data/`.
- **The registration's field types.** An extension's variables are stored on its first accepted
  registration, and its fields merge across registrations, with a conflicting type refusing the
  registration (`registration.ts`; `data/provider-fields.ts` `declare`/`checkFields`, M13). A field's
  declared type never changes once declared. The listener already hands the provided-variable adapter
  a live closure over the one field store, beside the view it hands it
  (`registration-listener.ts:308-309`), and that seam is what a live answer reads.
- **The top-level configuration reader.** `configuration.ts` accepts `rows`, `instruments` and
  `rowGap`, each validated there, and carries no locale (`research-eleanor.md` §6). The binding is built
  inside `normalizeDocument` (`:766`), or in `readConfiguration` (`:887`) when no document is read, and
  neither reads the `Configuration` the reader returns to `startup.ts:149`.
- **The platform.** Full ICU, 77.1 on Node 22.22 and 78.3 on 26.13; pi declares `node >=22.19.0`; the
  repository compiles against `lib: ES2023`, runs TypeScript by type stripping and has no build step
  (`research-chidi.md` §1, §4; M25).

What binds is recorded elsewhere and is not restated here: Joel's rulings (`owner-rulings.md`, R1–R14),
Michael's rulings (`michael-council-rulings.md`, M1–M35, synthesised in `council.md`), and the two
deltas under `specs/`, which state every behaviour a user can observe. `proposal.md` states why the
change exists; this document states how it is built, where it lives, and what it costs. Where a
decision below revises one of Michael's rulings, it says so in place, and the decision binds over that
ruling's words.

## Goals / Non-Goals

**Goals:**

- Eleven names join the one table, and a chain's number modifiers become one formatting of the number,
  checked when the format is parsed and folded once when the piece resolves, and never applied to text
  one after another (R1, R6; statusline, "A chain applies its modifiers by kind, not as written").
- Every number the platform can write is written by the platform's own `Intl`, in the locale the
  document sets or the platform resolves, with no runtime dependency, no cache and no second
  formatting pipeline (M8, M35).
- The Boolean answer follows the fields an extension holds when the instrument renders, and reaches the
  format language without that language reading `data/` (M13).
- A refused chain is refused through the channel that already refuses an unknown name, naming the
  instrument and both modifiers (M3).
- A format that writes no number modifier renders byte for byte as it does today.

**Non-Goals:**

- Jefferson's own default texts keep their own rules; R5 covers number modifiers only (R5;
  `michael-orientation.md` §2).
- No digit count, and no argument of any kind, in a modifier's name (R7).
- No binary byte base, no currency setting, no package for bytes or duration (M7, M8; `currency` is US
  dollars as a named constant).
- No change to a provider's declaration, and no change to the published contract's types (R8, R13; the
  contract's `number` comment changes, nothing else in it).
- No formatter cache (M35).
- No `/jefferson` layout change (R14).
- No document and no ADR in `tasks.md`; they are the docs pass's work (M34).

## Module & File Placement

| File | Change | The one responsibility it owns |
|---|---|---|
| `extensions/jefferson/number-format.ts` | new | A finite number, the number formatting a chain asked for, and a locale become text. Exports the spec type it consumes and the one formatting entry point; refuses nothing, decides no behaviour of the format language, imports no file of this package. For any finite number, a locale the document may set or the platform's default, and any spec the parser accepts, it returns text: it never throws and never writes `NaN`. |
| `extensions/jefferson/format.ts` | modified | The format language. The one table gains the eleven names with the slot and value each fills; parsing keeps each number name in the segment's modifier list and refuses a chain that cannot apply; the resolver folds them into one formatting (D2), reads the piece's number from the variable it already looked up (D3), formats it before any mutation, and passes the spec, the number and the locale to `number-format.ts`. |
| `extensions/jefferson/components/variables/variable.ts` | modified | The variable model. `InternalVariable`, not the known `Answer`, gains one optional member set only by the adapter, saying the value is a Boolean; Jefferson's own variables carry none. |
| `extensions/jefferson/data/provider-fields.ts` | modified | The field declarations. It gains one reader, the type an extension declared for a field; it already holds and merges them, and `view()` returns values alone today. |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | modified | The provided-variable adapter and the bound render. `adaptProvidedVariables` sets each provided variable's Boolean member from the live field-type reader (D4), beside the `number` member whose guard already turns a throw or a value that is not a finite number into none and records the fault (`:272-286`). `instrumentBindings` gains a trailing optional locale parameter after `configured`, which each render hands to `resolveFormat`'s options; D5 says which call passes it. |
| `extensions/jefferson/registration-listener.ts` | modified | Which values are Booleans: it hands the adapter the registering extension's declared field type as a live closure, beside the live view it already hands it (`:308-309`). |
| `extensions/jefferson/configuration.ts` | modified | The document's `locale`: accepted, validated and canonicalised beside `rowGap` before anything binds, and handed to `instrumentBindings` (D5; M11). |
| `extensions/jefferson/instrument-contract.ts` | modified, comment only | `ContractVariable`'s doc comment (`:33-34`) now says the bar draws the number and a number modifier formats it. No type changes. |
| `tests/number-format.test.ts` | new | The formatter's own proof: one case per modifier and per scaling path, explicit locales, code points asserted. |
| `tests/format.test.ts` | modified | The table, the refusals, the chain by kind, forms, literal text, the timed piece, and a format that writes a number modifier rendering the same text at width 0 and at width 200. |
| `tests/configuration.test.ts` | modified | The `locale` acceptances and rejections, the provider-variable cases, the one machine-default case in a child process of its own (M10), an instrument held for a namespace and bound at the join rendering in the document's locale, and a chain waiting on a registration read as the number modifier once the namespace lands (C6). |
| `extensions/jefferson/components/instruments/spacer.ts` | new | The `spacer` declaration, joined to `SHIPPED` in `shipped.ts` (R15; `tasks.md` 7.0). |
| `extensions/jefferson/components/row/width-plan.ts` | modified, comment only | `CellMeasure.fills`'s comment names no instrument (R15). |
| `tests/instrument.test.ts` | modified | The spacer test, and the shipped-set, label and default-render tests widened to twelve (7.0). |
| `tests/fixtures/machine-locale.ts` | new | The child process the machine-default case spawns: a binding built with no locale argument, so the platform's default decides (D5, D13). `node --test` does not collect it, because it is not a `*.test.ts` file, and `pnpm typecheck` checks it. |
| `tests/registration.test.ts` | modified | Which variables are Booleans, including a boolean field a later registration declares. The four existing `adaptProvidedVariables` calls (`:2265`, `:2281`, `:2381`, `:3280`) pass the new reader. |
| `tests/jefferson.test.ts` | modified | The export-surface pin gains the new file's exact keys, and each number modifier is one entry of `format.ts`'s table, held by no other file, and `number-format.ts` joins the files A60 holds to importing nothing of this package. |
| `.github/workflows/ci.yml` | modified | The one `check` job keeps its name. `main`'s `main-line contribution` ruleset requires the status check `check`, and a job run as a matrix reports `check (22)` and `check (26)` instead, so the required check would never report. The job sets up Node 22 and runs today's install, typecheck and test steps. It then sets up Node 26, runs `pnpm test` again, and runs the tarball and load-contract step, which stays on Node 26 as today. One install serves both versions: an install under either version passes the whole suite under the other (measured on 22.22.0 and 26.13.1). A matrix with an aggregating `check` job is not taken. That job would need `always()` and a check of its own result, because GitHub lets a job skipped behind a failed one pass a required check. |

**Why the new file has no existing home.** `components/variables/` is ruled out by the layout spec: it
holds "the variable model, one datum group's names per file, never an instrument, and the count
formatter two of them share" (extension-source-layout, "A grouping directory this change adds has a
stated rule"), which M33 repeats. `components/visuals/` holds what draws into a row's instrument and
imports no file of the package; a formatter draws nothing and its rule would misfit. A new
`components/format/` directory needs a delta to the layout spec's ruled homes and a capability the
proposal does not declare. Folding the work into `format.ts` gives that file a second reason to change
— the platform's option assembly, its rounding step and its parts surgery — beside parsing and
resolving, against the zoom-out standard's one-responsibility rule. A leaf file directly under
`extensions/jefferson/`, named for the behaviour it owns, adds no grouping directory, no host-loaded
file, no manifest field and no `tsconfig` line; `Growth is a named change` asks for a change only when
a source root, a second host-loaded file or a new structural rule appears, and none does.

The same home is the one the layout spec already gives shared logic: `Each responsibility has a home
recognizable from its path` places the logic the parts share directly under `extensions/jefferson/`
and asks a design to name any file holding a responsibility of its own. The table above does that,
writing a number is no seventh responsibility beside the six that requirement lists, and no grouping
directory, manifest field or layout rule moves.

**What the placement costs.** The pin over the exported keys of every shipped file
(`tests/jefferson.test.ts:279-337`) gains the new file's exports; that is the only pinned mechanism
this file touches, and the design's task list carries it (M33).

**Dependencies run one way.** `number-format.ts` imports nothing of this package (A60 in
`tests/jefferson.test.ts` holds it, as it holds `thresholds.ts`); `format.ts` imports it; the binding
imports `format.ts`, the variable model's types and the guard it already owns; the adapter imports only
the field-type declaration from `data/field-value.ts`, as it already imports `ReadingsView` from there
(`instrument-binding.ts:22`), and the field store reaches it as a closure from the listener, which
`startup.ts:51-57` already composes; `data/` imports nothing outside itself. Nothing in
`number-format.ts` reaches the registration, `data/`, a host package or the host-loaded factory file.

**Untouched.** `startup.ts`, for two reasons: the document's `locale` is read in `configuration.ts`
and handed to the binding there, and the `Configuration` `startup.ts` destructures carries none (D5);
and the field store reaches the adapter as a closure from the listener that file already composes
(`startup.ts:51-57`). Also untouched:
`registration.ts`, which takes no new dependency and answers no field type (D4);
`footer-setup.ts`, `components/visuals/`, `data/notice.ts`, every datum group under
`components/variables/`, `package.json`, `tsconfig.json`, the export `pi-jefferson/instruments`, and the
layout spec.

## Decisions

### D1. The one table gains a number kind, one line per name, carrying the slot it fills

Each of the eleven names is a line in the one table of `format.ts`, with the slot it fills and the
value it puts there:

| Name | Slot | Value |
|---|---|---|
| `group` | `grouping` | `always` |
| `compact` | `notation` | `short` |
| `long` | `notation` | `long` |
| `currency` | `style` | `currency` |
| `percent` | `style` | `percent` |
| `bytes` | `style` | `bytes` |
| `duration` | `style` | `duration` |
| `round` | `digits` | `0` |
| `decimal` | `digits` | `2` |
| `sign` | `plus` | `always` |
| `accounting` | `accounting` | `always` |

Parsing fills slots and stops at the first that is already filled with a different value; that one rule
carries M3's "at most one style", "at most one notation" and "at most one digit count", and a name
written twice fills its slot with the value it already holds, which M3 rules is no clash. M3's other
three clauses are cross-slot rules, checked on the filled spec in the same file: no notation beside
`bytes` or `duration`, `accounting` only beside `currency` or beside no style, and `accounting` never
beside a notation. All of M3's rules therefore read one structure, and no second table of names exists
anywhere.

*Alternatives.* A table of classes kept in `number-format.ts` with `format.ts` referring to it splits
the one table the spec's "A name carried in two places" scenario requires. Refusing at render, after
the document has loaded, contradicts the rule that a chain is refused when it can first be checked
(D2), and leaves a document that loads and then fails.

### D2. Parsing checks a chain's number modifiers and resolving folds them into one formatting; the refusals use the channel that already exists

- A piece's number modifiers stay in the segment's modifier list in the order written, beside its styles
  and mutations.
- Parsing fills the slots from them to check the chain (D1) and keeps nothing else.
- `resolveFormat` folds the same entries into one formatting and applies it once.
- Holding them in that list is what keeps a form the first name after its variable. The parser reads a
  name as a form only while the segment's modifier list is empty (`format.ts:251-252`). A formatting
  held beside the list instead would let `$path|group|relative` read `relative` as `path`'s form
  (`components/variables/path.ts:31`).

The refusal is raised where an unknown name is raised today, so it reaches every path unchanged:

- a document for Jefferson's own instruments is rejected whole;
- a provided instrument's settings that the document writes refuse that instrument alone
  (`configuration.ts:322`);
- a provider's unparseable default format is refused as `unparseable-default-format`
  (`registration-listener.ts:396-416`).

Its own message names the two modifiers; the report that already names the instrument carries it. No
new channel, no new log event.

A chain whose first name after `$ext.x` was held as a possible form while `ext` had not registered
(`format.ts:264`) cannot be checked at the read. The join re-parses it (`configuration.ts:798-804` →
`:319`) and refuses that instrument alone (`:807-808`), as it refuses any fault found there. This
revises M3's "refused when the document is read" for a chain that waits on a registration.

*Alternatives.* A new fault kind and a new warning path for one refusal duplicates a report the
document reader already has. Warning and ignoring was the shape M3 weighed and declined.

### D3. The piece's number comes from the variable the format language already holds, never from `data/`

`resolveFormat`'s existing `options` gains one member, the locale (D5). The piece's number is read from
the variable the resolver already looked up for its text (`format.ts:521-526`), as its text and forms
are read today (`:512`). That read is the variable's `number`, called only for a piece whose modifiers
include a number modifier and only after its text rendered. A timed piece's number is read from the
answer `timedPiece` already looked up (`format.ts:534-543`), and only while the piece shows. A hidden
piece renders nothing, so it formats nothing. On both paths the formatted text replaces the piece's
input to the mutation reduce (`:558-561`), never its entry in `arrived` (`:551-556`), which the
variable's own colour reads (`:608`). So the colour still receives the text the variable handed out
(statusline, "A variable's own colour"). So a format that writes a number modifier nowhere reads no
number it did not read before, and a known number cannot rescue an unknown text (statusline, "A number
modifier cannot make known what the text leaves unknown"; ADR 0020).

The Boolean member is asked first. When it answers yes, the piece has no number and `number` is not
called, so a flag's reading never runs for a number modifier and records no fault that today's code
never records. Otherwise the piece has no number when the answer is not a finite number (M14).

For a provider's variable, `number` is the adapter's guarded member (`instrument-binding.ts:272-286`),
which already turns a throw, a promise or a value that is not a finite number into none and records the
fault once under the variable's scope, as it does for the bar's read today. Jefferson's own variables'
numbers are unguarded, as their texts and the bar's read of them are today (`:418-421`, rethrown at
`:444-449`). The Boolean member runs no provider code, so it needs no guard.

*Alternatives.* A closure the binding hands the resolver, asking the number by name, adds an `opts`
member and a second lookup per piece and buys nothing: the guard it would rely on is the adapter's, and
the variable the resolver already holds carries it. Attaching a lazily read number to every lookup
answer reads numbers for pieces that need none and can record faults today's code never records.

### D4. The Boolean answer has one home, the adapter, and it reads the field store live

The one home of the Boolean answer is `adaptProvidedVariables` in
`components/instruments/instrument-binding.ts`. The listener already hands that adapter a live closure
over the one field store, `() => fields.view(extension)` (`registration-listener.ts:308-309`); a second
closure of the same kind goes beside it, answering the registering extension's declared type of a
field by name, which `ProviderFields` gains as its one new reader.

Each adapted variable that declares a number gains one optional live member, the Boolean member, set
beside `number` and by the adapter alone. At every call it answers whether its extension now declares a
boolean field of its name, reading the one field store through that closure. So a field a later
registration declares applies from the next render, although the variable was adapted and stored on the
first registration (`registration.ts:93-97`); Jefferson's own variables, which no adapter touches,
carry no such member.

The bar and thresholds keep reading the number exactly as they do: the flag's 1 still fills a bar
(statusline, "A bar of a flag"; M13's "the variable's number stays intact for the bar"). The format
language reads the Boolean member from the variable it already holds (D3). It learns only that the
value is a Boolean, holds no field-type concept and imports no `data/`.

*Alternatives.* Freezing the mark into the variable at accept time is wrong: variables are stored only
on an extension's first accepted registration, so a boolean field a later registration declares would
never apply. Reading field types from `format.ts` inverts the dependency M13 forbids. A load-time fault
on a number beside a boolean-named variable is declined by M13, because the recall flag would set it off
on every load. Injecting a field reader into `createRegistry()` at the composition root is not taken:
that factory takes no dependency today and describes itself as pure (`registration.ts:4`, `:70`); the
injection would edit `startup.ts` and all 16 `createRegistry()` call sites; and the vet's own lookup
(`registration-listener.ts:317-328`) builds a known answer without calling `registry.variable`, so a
mark carried on that answer would need a second join there. So this decision revises M13's "The
Impact's Source list gains registration.ts": on this route `registration.ts` changes nothing.

### D5. The locale is the document's, validated at the edge, or no locale argument at all

A document's `locale` is validated in `configuration.ts` with `Intl.getCanonicalLocales` and
`Intl.NumberFormat.supportedLocalesOf`, used in canonical form, and handed to the binding as it is
built (below); any other value rejects the document with `locale` and `en-US` named (M11). When the
document sets none, the locale value is absent and `number-format.ts` builds its formatters with no
locale argument, so the platform's own default decides (M10).

Jefferson reads, converts and passes back no environment string and no resolved tag, anywhere. The tag
crosses in `configuration.ts`, before any instrument binds:

- `normalizeDocument` reads and validates `locale` beside `rowGap` (`configuration.ts:756-763`), before
  `readInstruments` and `instrumentBindings` run (`:765-766`). So a rejected `locale` rejects the
  document before anything binds, and the binding is built with the tag in hand.
- `instrumentBindings` takes the tag as a new trailing optional parameter after `configured`.
  `normalizeDocument`'s call (`:766`) passes it, and each render it binds hands it to `resolveFormat`'s
  options (D3). Every other caller (`readConfiguration`'s at `:887`, and the tests') passes none and
  stays as it is.
- The `bind` closure built over that binding (`:776-782`) is the one the join reuses (`:827-828`). So an
  instrument held for a namespace, and bound when that namespace registers, renders in the same locale.
- `readConfiguration`'s own binding (`:887`) renders the default row when no document is read, parsed or
  accepted. It passes no tag, so the platform's default decides.
- The `Configuration` the reader returns carries no locale. So `startup.ts`, which destructures only
  `rows`, `rowGap`, `warning` and `namesNotice` (`startup.ts:163`), needs no change.

*Alternatives.* Passing `LC_ALL`/`LANG` through throws a `RangeError` for `en_US.UTF-8`, `C` and
`C.UTF-8`, and a throw inside the session-start handler installs no footer (F-01). Passing
`resolvedOptions().locale` back throws on `de-DE-x-lvariant-euro` (M10). A POSIX conversion table would
be a rule of Jefferson's laid over the platform's, which fails the deletion test.

### D6. Every number is written by the platform's `Intl`, through one entry point

`number-format.ts` holds the one formatting entry point: a finite number, the formatting a chain asked
for and a locale become text, built on the platform's `Intl` (M8, M35). No second pipeline, no
dependency and no cache (D11).

A style carries the fraction digits its meaning needs — money writes both its minor-unit decimals — and
a written digit count replaces them exactly, which is what makes `round|currency` render `$0` (M3).

Away from a notation the formatter writes at most two fraction digits and drops a trailing zero, which
is the whole of "A number shows at most two of its decimals". Under a notation it sets no two-decimal
bound of its own, so the platform's notation rounding decides the digits, except below 0.1, where D7
rounds the number first; a written digit count still fixes them exactly, under a notation too, which is
why `decimal|compact` renders `117.99K` and `round|compact` `118K` (M3's composing list).

The strings are the delta's, and this document does not restate them: "A count, compacted", "Money
under a notation", `long`'s two scenarios and the composing scenarios of "Two number formattings that
cannot both apply are refused" each pin one, and the tests assert those.

*Alternatives.* A hand-written formatter per modifier reintroduces the string mutations Joel's
2026-11-06 ruling keeps out, and cannot know a locale's patterns or spaces. A runtime dependency would
also violate R5: `pretty-bytes` keeps English units in every locale (`research-chidi.md` §5).

### D7. The rounding step is one, taken at the digit count the number will be shown with, and each
scaling path places it

The step is one: it applies to the value's magnitude at the digit count the number will be shown with —
whole numbers under `round`, two decimals otherwise, `decimal` and the default alike — with a half going
away from zero, and it is the formatter's own rounding at that digit count (below), so the step and the
formatter never disagree about the same number. It is applied once, and only on the three paths below,
where the platform's own scale or unit is what decides the digits:

- `notation` — only where the notation's own rounding would write a third decimal, which, measured, is
  exactly a number below 0.1 in magnitude with no digit count written (every compact and long form,
  currency, percent, sign and grouping, in en-US, de-DE, fr-FR, ja-JP, ar-EG and the platform's
  default, on Node 22.22.0 and 26.13.1). There the step rounds the number to two decimals first, so
  0.0973 renders `0.1` and -0.0001 `0` (M6).

  Everywhere else no step precedes a notation: its own rounding, or a written digit count applied to the
  notated number, decides the digits, and a step before it would round twice — 1.2451 would render `1.3`
  where the notation writes `1.2`, and `round|compact` on 1499.5 would render `2K` where it writes `1K`.
  Over four-decimal inputs in [0, 1000), rounding every notated number first disagreed on 0.54%.

  The notation's boundary is the platform's: 999.999 renders `1K`, 999999 `1M`, and `round|compact` on
  999.6 `1K`.

  This revises M6's mechanism sentence ("The number is rounded to two decimals first, then the notation
  applies") and keeps its contract ("keep the platform's notation rounding and never show more than two
  decimals");
- `bytes` — the unit moves up from the byte while the scaled number, rounded as it will be shown, is
  1000 or more, and stops at the petabyte, which is what makes 999999 render `1 MB`, 999994
  `999.99 kB` and 999600 under `round` `1 MB`. The rule is statusline's "bytes scales its number by
  1000", whose strings this document does not restate (M7). This revises M7's unit rule ("The unit is
  chosen after rounding to two decimals"): the rounding is at the digit count shown, so whole numbers
  under `round`;
- `duration` — to the seconds before the split, which is what makes 59.999 render `1m`, 66.75
  `1m 6.75s` and 59.6 under `round` `1m` rather than `60s` (M9). This revises M9's "Seconds keep R11's
  two decimals and carry before the split" in the same way.

Every other path takes no step of its own, because the formatter's bound already rounds what it writes;
`percent` is one of them, and `11.798599999999999` is `11.8%` from that bound alone. `percent` writes
the number as it arrives, on the 0–100 scale, with the platform's `percent` unit rather than its
per-cent style, which multiplies whatever number it is given by 100. It never divides by 100 first:
the division would only be undone by the style, and it rounds at the fraction's second decimal, so
1,377 of 100,000 three-decimal inputs (measured on Node 22.22.0 and 26.13.1, every input from 0 to
99.999 in steps of 0.001) round differently from the two-decimal bound — 1.005 gives `1%` where the bound
gives `1.01`, and 0.285 `0.28%` where it gives `0.29` — while the unit route disagrees on none of them
and writes every pinned percent string the same, de-DE's U+00A0 and tr-TR's leading sign included.
This revises M28's direction to carry "Jefferson MUST divide by 100" into the design. The behaviour it
kept still holds (statusline, "A fraction of one percent"). The step is the platform's own rounding:
the formatter's bound at that digit count, applied to the number and read back as a number, so it
cannot disagree with the bound on any input. The read-back is written in en-US with grouping off,
whatever the display locale, so its text has Latin digits, a `.` decimal mark and no separator, and
`Number` reads it back exactly. With grouping on, 117986 would read back as `NaN`, and so would any
display locale's comma (measured on Node 22.22.0 and 26.13.1). Its text is never shown.

*Alternatives.* `roundingPriority` cannot carry the rule: `lessPrecision` with two significant and two
fraction digits renders 117986 as `120K`, and `morePrecision` as `117.99K` (M6). Rounding every
notated number to two decimals first rounds twice (above). Trusting the notation everywhere writes
`0.097` for 0.0973, against R11. Capping the notation's output at two decimals rounds twice below 0.1:
0.0949 would render `0.1` where the number to two decimals is `0.09`. Arithmetic on the double is not
taken: `Number(x.toFixed(2))` writes 2.67 for 2.675 where the bound writes 2.68, and rounding through
an exponent appended to the number's string answers `NaN` for 1e-7 and 1e21, whose shortest strings are
exponential. The platform's read-back agreed with the display bound on every input
from -100 to 100 in steps of 0.001, at zero and two digits, in en-US, de-DE, fr-FR, tr-TR and
en-US-u-nu-arab; it answers 0 for 1e-7, and the number itself for 1e21 and `Number.MAX_VALUE`. All
measured on Node 22.22.0 and 26.13.1.

### D8. `duration` is built from the platform's units and list, never from `Intl.DurationFormat`

The number is read as seconds, split into days, hours, minutes and seconds; each part that is not zero
is written with `style: "unit"` and `unitDisplay: "narrow"`, and the parts are joined with
`Intl.ListFormat` of the unit type in the narrow style. The sign sits on the first part. A part that is
zero is still left out whenever another part is written, so 3600 under `decimal` renders `1h`. A
duration that rounds to zero writes its seconds part alone, with no sign, because joining an empty list
answers the empty string — `0s`, as statusline's "Zero" scenario pins. A digit count beside `duration`
sets the decimals of the seconds part alone, so `decimal` writes `1m 6.00s` for 66 and `0.00s` for 0.
`Intl.DurationFormat` is not used and is not branched on.

*Alternatives.* `Intl.DurationFormat` is `undefined` on Node 22 and fails `tsc` under `lib: ES2023`
(TS2550), so it cannot serve pi's floor (M9; `michael-orientation.md` trap 5). `pretty-ms` and a
fixed `1h 2m` spelling both write English unit letters in every locale, against R5.

### D9. `accounting` without `currency` drops the currency part and nothing else

`accounting` sets the platform's accounting currency sign on a currency formatter, and when no
`currency` is written the currency part and any literal part beside it holding only whitespace are
removed from the formatted parts. That is the locale's own pattern with the symbol taken out: en-US
`(0.10)`, de-DE `-0,10`, nl-NL `(0,10)` (M23). This revises M3's composing example for `sign` beside
`accounting`, which was measured with the currency style and so wrote a `$`. Statusline's "Sign beside
accounting" pins the strings.

*Alternatives.* Writing Jefferson's own parentheses around a plain decimal would impose one locale's
convention on every other, and would leave the stray no-break spaces a bare `currencySign` leaves
behind.

### D10. A form and a number modifier need no code of their own

A form is read only as the first name after its variable (`format.ts:255-262`; `docs/formats.md:97`), so
`$x|form|decimal` composes while `$x|compact|short` is refused by the rule that already refuses a later
name, which holds because a number name sits in the segment's modifier list (D2; `format.ts:251-252`).
The spec's two scenarios follow from asking the piece's number only after a text rendered (D3).

*Alternatives.* Recognising a form after a number modifier would move a form from the place ADR 0010 and
M4 keep it, and would make written order decide something R6 rules it never can.

The two places every modifier is already refused need no change either: `$bar(...)` rejects a modifier
and a notice kind's text is parsed plainly, so the eleven names are refused there with no new rule
(statusline, "A modifier on the width-taking variable"; `parsePlain`; ADR 0012).

### D11. No cache, no dependency, no clock, no new state

Every render builds its formatter: a construction was measured at about 2.8 µs and a formatting at about
0.18 µs, and a row formats a handful of numbers (`research-chidi.md` §7). Nothing is remembered between
renders, so nothing can go stale when a registration or a locale changes (M35; D4's later-registration
rule would otherwise need invalidation).

### D12. A new ADR supersedes ADR 0003's rule, and the design hands it to the docs pass

The change retires a rule that outlives it — ADR 0003:22, "the format language still never formats a
number" — so it needs a record of its own, not a deletion (AGENTS.md, "Where decisions live"). The ADR
states: a format formats the number a variable carries and never its text (R1); the platform's `Intl`
writes it, with no package (M8, M9); the eleven names are one kind in the one table, and a chain of them
is refused when it cannot apply (M2, M3); the locale is the document's tag or the platform's default
(M10, M11). Its number is the next free one under `docs/adr/`, taken when it is written; 0027 is the
highest this change's evidence names. It is a docs-pass file, so it is no task (M34).

*Alternatives.* Deleting the sentence from the spec and leaving the next reader to guess is what
AGENTS.md forbids. Folding the reason into `ARCHITECTURE.md` puts a decision in the record that holds
the system's shape.

### D13. The proof is written per family, with locales and code points named

Each test that formats a number names its locale explicitly, asserts code points where a space is not
U+0020, and covers one late registration in `tests/configuration.test.ts` (C6:
`$taiknr.contextTokens|compact` across a namespace that registers after the document loads). The
machine-default case runs in a child process with its own environment, because the platform fixes its
default when the process starts (M10; `michael-orientation.md` traps 9 and 13). `number-format.ts`'s
header records the Node and ICU versions its strings were checked against, as `data/notice.ts` records
its pi pin, so a floor bump re-checks them.

Each path is pinned at a half on the third decimal, with its input stated:

- plain: 2.675 renders `2.68`;
- notation: 1.2451 renders `1.2` under `compact`, and 1499.5 renders `1K` under `round|compact`,
  where a step before the notation would write `1.3` and `2K`;
- `bytes`: 2675 renders `2.68 kB`, and -2675 renders `-2.68 kB`;
- `duration`: 2.675 renders `2.68s`.

The percent path is pinned at 1.005 rendering `1.01%`, because 2.675 gives `2.68%` whether or not the
number is divided first. An input whose shortest string is exponential, 1e-7, renders `0 byte` under
`bytes` and `0s` under `duration`. All of these are in en-US, measured on Node 22.22.0 and 26.13.1.

One test walks every chain the parser accepts. It writes each subset of the eleven names as one chain
after a variable that carries a number, parses it through `parseFormat`, sets the refused ones aside,
and resolves the rest through `resolveFormat`. It uses the numbers 0, -0, 2.675, 1e-7, 1e21 and
`Number.MAX_VALUE`, in en-US, de-DE and ar-EG, and with no locale at all, as a document that sets none
renders, and asserts text with no throw and no `NaN`. The absent case is the one a formatter built with
`[locale]` would throw on (a TypeError for `[undefined]`, measured on Node 22.22.0 and 26.13.1), and
only the walk reaches it with every chain. It asserts that text renders, not which string, so the CI
machine's own default suffices. It is the proof the `number-format.ts` row's promise rests on: an
instrument whose formats name no provider is not wrapped by `containProvided`
(`configuration.ts:776-782`), so a throw from the formatter there would reach the host's render with
nothing to catch it.

## Risks / Trade-offs

| Concrete case | Mitigation |
|---|---|
| A stock `LANG=en_US.UTF-8` machine, where passing the value to `Intl` throws a `RangeError` inside the session-start handler and no footer installs | No environment value is ever passed to `Intl` (D5); the absence of a document `locale` means no locale argument. |
| `LANG=de_DE.UTF-8@euro`, whose resolved tag `de-DE-x-lvariant-euro` throws when passed back | The resolved tag is never read or passed back; the formatter built with no argument renders German (D5). |
| A duration modifier on Node 22, where `Intl.DurationFormat` is `undefined` | The formatter is built from unit and list parts (D8); typecheck under `lib: ES2023` refuses the API, and the CI `check` job runs the suite under Node 22 too (Migration Plan). |
| ICU drift between 77.1 and 78.3 changes a pinned string on a Node bump | Only strings measured identical on both versions are pinned; de-DE's narrow hour, the one measured difference, appears in no test. The file's header names both versions. |
| A count named for a field the extension declared boolean loses number formatting, while a variable reading that field under another name keeps its 1 or 0 | Accepted by R13 and M13; `docs/extension-authors.md` says so in the docs pass. |
| `$taiknr.contextTokens\|compact` written before the namespace registers, where the first name is held as a possible form | The join re-parses the held settings through the whole lookup order (`configuration.ts:798-804` → `:319`), so the held name is read as the modifier once the namespace registers, and the D13 test pins it. |
| A provider's numeric reading throws, or answers `NaN` | The adapter's guard (`instrument-binding.ts:272-286`) records the fault once under the variable's scope as it does today, answers no number, and the variable's text renders (M14). |
| A value like `11.798599999999999` or `-0.0001` reaching a modifier | One rounding step, at the digit count the number will be shown with, on the paths that need it (D7), and the options the formatter uses so no `-0` reaches the screen (M22). |
| A theme foreground colour named for one of the new names would silently change an existing format's meaning | A theme cannot define a name of its own (`additionalProperties: false`), none of pi's 49 foreground tokens is a new name, and the table is consulted before colours (M20; ADR 0021). The byte-for-byte promise holds. |
| Locale output carrying U+00A0 or U+202F widening a row's instrument | `pi-tui`'s `visibleWidth` counts each as one column, so row geometry holds; tests assert code points so a typed space can never pass (`michael-orientation.md` trap 9). |
| The new file shipping with an export the pin does not cover, failing `tests/jefferson.test.ts` | The task that adds the file adds its exact export keys to the pin in the same commit (M33). |
| Number-modifier text depending on a width, breaking a row's sizing from its text at width 0 | `formatNumber` takes no width. `tests/format.test.ts`'s 'a format that writes a number modifier renders the same text at width 0 and at width 200' renders number-modified formats at both widths. `tests/instrument.test.ts`'s comparison binds only the shipped defaults, none of which writes a number modifier, so it is not this proof. |

## Migration Plan

**Deployment.** One branch, one merge, no data or configuration migration. Nothing is written outside
the process, nothing is cached, and no provider has to change first (R13) — so the merge order against
any provider is free. A document that writes no number modifier renders byte for byte as it does today.

**Rollback.** Revert the merge commit; there is no state to undo. Three facts then hold, and all three
are today's behaviour as read:

1. A format that writes a number modifier is refused exactly as one that writes any name Jefferson does
   not implement is today. After Jefferson's own variable, or anywhere but first after a provider's
   variable, it draws the unknown-modifier refusal (`format.ts:284-286`). That rejects the document for
   Jefferson's own instruments and refuses a provided instrument alone (`configuration.ts:322`). As the
   first name after a provider's variable, it is held as a possible form (`format.ts:279-283`) and
   refuses that instrument alone as `unknown-provider-name` (`configuration.ts:478`), at the read or at
   the join. So `$taiknr.contextTokens|compact` in Jefferson's own `tokens` leaves the document loaded
   and `tokens` blank, with a warning that names `|compact` as no form taiknr declares (measured).
2. A document that sets `locale` still loads and numbers follow the machine again, because an unknown
   top-level key draws no warning (`configuration.ts:753-756`).
3. A provider's default format that writes a number modifier is refused as `unparseable-default-format`,
   so that instrument alone is dropped and its rows render `blank` (`registration-listener.ts:396-416`).

No code is needed to make rollback safe; the acceptance of an unsupported tag stays as the spec writes
it.

**Observability.** Nothing new is logged and nothing new is measured, because nothing leaves the
process. An operator sees the change through two existing reports: a document whose chain cannot apply
is warned about once, naming the instrument and the two modifiers, on the path that already reports an
unknown name; and a provider's numeric reading that throws or answers a non-number records one fault
under that variable's scope, as it does today.

**Node version floor.** The floor does not move. pi declares `node >=22.19.0`, the package declares
none, and the change adds nothing that a Node 22 cannot run. Three checks carry the floor:

- `pnpm typecheck` under `lib: ES2023` refuses the one API absent on 22 — `Intl.DurationFormat` fails
  with TS2550 — so it cannot re-enter by accident (M25).
- The CI `check` job runs the suite under Node 22 before Node 26 (Module & File Placement,
  `.github/workflows/ci.yml`). Types prove an option is standard; they do not prove pi's floor
  implements the options the formatter uses, and the pinned ICU strings are the change's main surface.
  One job is cheaper than a discovery on the floor. Before this design was approved, `pnpm install
  --frozen-lockfile`, `pnpm typecheck` and the whole of `pnpm test` passed on Node 22.22.0, so the job
  starts green.
- Every pinned string was measured on 22.22 (ICU 77.1) and 26.13.1 (ICU 78.3) and is identical, except
  de-DE's narrow hour, which no test pins. Node 22.19 itself was not installable here, so the floor is
  checked at the nearest version above it; a difference between the two would surface as a wrong pinned
  string on a user's machine, never as a fault, because no API the change uses is missing on 22.

**Post-merge hand-off (docs pass, no gate).** Nothing here is a task (M34):

- the new ADR of D12, superseding ADR 0003's rule and naming the first version whose default format may
  write a number modifier;
- `docs/formats.md`: the eleven names, the four rules that refuse a chain, and the order number
  formatting takes among mutations;
- `docs/configuration.md`: the `locale` key, its canonical form and its rejection;
- `docs/instruments.md` and `docs/extension-authors.md`: which variables carry a number, that a variable
  named for a boolean field is a Boolean, and that `number` means the reading as a number.

## Open Questions

- **A digit count as an argument** (`decimal:2`) is deferred by R7's "start with simple". Nothing in this
  change gives `(` after a pipe name a meaning, so a later change can add one without a rewrite.
- **Jefferson's own default texts** — `compactCount`'s `118k`, cost's `$0.420`, the context percentage's
  `43.2%` — stay outside R5's scope. Whether they later move onto this formatter is a separate change,
  and nothing here shapes it beyond leaving `components/variables/` alone.
- **de-DE's narrow hour** is `1 Std.` on ICU 77.1 and `1h` on ICU 78.3. No test pins an hour outside
  en-US today, so nothing decides which one a de-DE hour should be; a change that pins one owes that
  decision.
