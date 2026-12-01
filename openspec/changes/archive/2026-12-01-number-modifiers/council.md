# Council Synthesis

## Question and Scope

**The design question.** How does a format write a number the way its user wants, when the number
already reaches Jefferson beside the variable's text?

**What the change is.** `proposal.md` states it: eleven names join the one modifier table (`group`,
`compact`, `long`, `decimal`, `percent`, `currency`, `accounting`, `sign`, `round`, `duration` and
`bytes`); each formats the number a variable carries and never its text; a number modifier may stand
anywhere in a chain; a chain that cannot both apply is refused when the document is read; number
modifiers follow the machine's locale with a top-level `locale` override; and a variable named for a
field its extension declared `boolean` is no number.

**Constraints in play.**

- Joel's rulings in `owner-rulings.md`, R1–R14. R1 puts formatting in the user's hands, R3 makes a
  modifier on something with no number silent, R5 gives the machine's locale plus an override setting,
  R6 makes the written order never visible among number modifiers, and R11 sets two decimals as the
  default everywhere. R14 answers the council's one open question.
- `michael-orientation.md`'s settled points and traps: the platform's `Intl` writes the numbers, no
  patch to text is ever parsed back (R1), the variable's number stays intact for the bar and
  thresholds, and a format that writes no number modifier renders byte for byte as it does today.
- The living specs the deltas must respect: `statusline` (the plain-text rule, the modifier grammar,
  the one modifier table, the nine variables that carry a number) and `instrument-registration` (the
  fields an extension declares, held per extension and merged across registrations).
- ADR 0015's vocabulary: users and extension authors read only "row" and "instrument". Every
  requirement this change adds writes those words, and so does every scenario body it touches.

**Evidence inputs.** The seven lens reports (`council-zoom-out.md`, `council-critic.md`,
`council-structural.md`, `council-readiness.md`, `council-codebase.md`, `council-comprehension.md`,
`council-catalyst.md`), Michael's 35 rulings in `michael-council-rulings.md`, `owner-rulings.md`, and
the two delta specs under `specs/`.

## Lens Findings & Trade-offs

### Necessity and economics — zoom-out and catalyst

- **Catalyst.** No false compromise found and no findings. The change is worth doing as scoped.
- **ZO-01 (major).** The precision contract prescribed one-decimal results while describing a
  two-decimal default, and the decisive case was `bytes` on 1337: the stated ceiling gives `1.34 kB`
  where the scenario pinned `1.3 kB`.
- **ZO-02 (major).** `duration` was pinned as English `h`/`m`/`s` while a cross-cutting requirement
  said every number modifier follows the locale, so the formatter's responsibility was unclear.

### Contradictions and edge cases — critic

- **CR-01 (blocking).** No platform unit display produces `512 B` beside `1.2 MB`; short writes
  `512 byte` and narrow writes `512B`, so the scenario came from no single display.
- **CR-02 (major).** `bytes` stated no precision and no roll-over: under the two-decimal rule 1337 is
  `1.34`, and 999999 becomes `1000 kB` where `1 MB` is meant.
- **CR-03 (major).** The two-decimal limit and compact's own rounding contradict each other below 1
  (`-0.097` is three decimals), while capping at two turns 117986 into `117.99K`.
- **CR-04 (major).** The chain-order requirement contradicted itself: it made number formatting one
  kind, said written order decides within a kind, and then required `|percent|sign` and `|sign|percent`
  to render the same. Combining number modifiers had no stated result.
- **CR-05 (major).** The new requirement's "literal text with nothing before it" described the shape
  the existing rule rejects, so `🧠 |round $model` read as both rejected and ignored.
- **CR-06 (major).** `duration` was silent on zero, fractions, negatives, a span of a day, and the
  locale.
- **CR-07 (major).** The machine-locale rule named `LC_ALL` then `LANG` as its source and gave no rule
  for POSIX values the platform throws on when they are passed as tags.
- **CR-08 (minor).** Field types and variables live in different places with different lifetimes, and
  the change did not say where "this variable is a Boolean" is decided.
- **CR-09 (minor).** Nothing said what a number modifier shows when a provider's number throws or
  returns the wrong type, although the two answers already mean different things to the bar.
- **CR-10 (minor).** A number modifier that does nothing never tells the user why, and the only
  listing of variables prints text alone.
- **CR-11 (minor).** No scenario pinned that a known number cannot rescue an unknown text, what literal
  digits do, or a timed piece holding a number modifier.
- **CR-12 (minor).** Several MUSTs stated mechanism rather than behaviour a user can see.
- **CR-13 (minor).** One taiknr variable served two fixtures, with no number in one and 4.10 in the
  other, both under the `model` instrument.
- **CR-14 (minor).** A provider's default format using a number modifier is refused by an older
  Jefferson, which the proposal did not mention.

### Structure and duplication — structural

- **S1 (blocking).** The statusline delta filed every requirement under one `## MODIFIED Requirements`
  header although most were new, so the archive could not merge it.
- **S2 (major).** The chain-order requirement was internally contradictory, and number modifiers can
  never compose sequentially under R1.
- **S3 (major).** `group` forbade every separator no modifier wrote, while compact's de-DE scenario
  rendered `117.986` and its rationale claimed no separator was written.
- **S4 (major).** `duration` pinned locale-unqualified strings against the locale requirement, with no
  de-DE scenario and no platform formatter at pi's Node floor.
- **S5 (major).** The combination boundary was unspecified while two combinations were already pinned.
- **S6 (major).** A requirement existed for a modifier the spec never named, so no format, test or doc
  could write it.
- **S7, S8, S9, S10, S11, S12, S13, S14 (minor).** The one-table scenario was not extended to number
  names; `bytes`' fraction rule was pinned only by example; the plain-text rewrite had silently
  dropped "naming the instrument and the name"; the Why misattributed `118k` to taiknr; the bar of a
  flag was stated twice across two deltas; the German percent scenario typed an unmeasured space; the
  locale requirement embedded wiring; and the Boolean name-match rule had no doc obligation.

### Migration and readiness — readiness

- **RD-1 (blocking).** The delta's single `## MODIFIED Requirements` header would fail validation and
  archive. The lens also confirmed the three requirements that really exist in the living spec.
- **RD-2 (major).** The spec's de-DE compact output departed from R10 and from Chidi's measurement.
- **RD-3 (major).** R11's two decimals and compact's two significant digits cannot both hold as
  written.
- **RD-4 (major).** `bytes` left four things to the coder: the digit rule, the unit display, the
  spacing and the roll-over, plus the top unit and negatives.
- **RD-5 (major).** `duration`'s zero case renders an empty piece, and its locale conformance was
  undecided.
- **RD-6 (major).** The environment-to-tag path was untestable as written: the seam, the POSIX
  conversion, the `C` family and an empty `LC_ALL` were all undecided.
- **RD-7 (major).** The Boolean rule could misfire on a count, and nothing said which layer reads the
  field type.
- **RD-8 (major).** The "no warning MUST be drawn" sentence collided with the fault the adapter already
  records for a wrong-type reading.
- **RD-9 (major).** The combination matrix was empty while every pair needs its own test.
- **RD-10 (major).** The negative-zero rule was provable for two modifiers out of eleven.
- **RD-11 (major).** Pinned ICU strings are checked on Node 26 only, while pi's floor is Node 22.
- **RD-12 (major).** Rollback and version skew were untouched.
- **RD-13 – RD-19 (minor).** The literal-text wording; the unnamed long-compact modifier; the
  unextended one-table scenario; the `locale` boundary cases; the untested paths (`$timed`, forms,
  unknown levels, literal digits); the whitespace left by dropping a currency symbol; and the risk
  that docs and the ADR become tasks.

### Codebase fit — codebase

- **F-01 (blocking).** The machine-locale requirement handed raw POSIX values to `Intl` from an
  uncaught `session_start` handler, so a stock `LANG=en_US.UTF-8` machine would install no footer.
- **F-02 (blocking).** Most of the delta's requirement headers had no counterpart in the living spec,
  so the archive could not merge the delta.
- **F-03 (blocking).** The de-DE compact scenario pinned `117986` where the platform writes `117.986`.
- **F-04 (major).** `group`'s universal no-separator sentence is false for `compact` in every locale
  whose short form keeps grouping.
- **F-05 (blocking).** "Within one kind the order written MUST decide" cannot hold beside the
  `percent|sign` scenario.
- **F-06 (major), F-07 (major).** No requirement said a number modifier reads the raw, unclamped
  number, and none said what a number modifier does after `$timed(...)`.
- **F-08 (major), F-09 (major), F-10 (major).** No live path carries the declared field type to the
  renderer; the locale boundary changes `startup.ts` and roughly twenty test sources the Impact did
  not list; and a new source file collides with the shipped-tree pin and the ruled-homes spec unless
  the design places it.
- **F-11, F-12, F-13 (minor).** The `/jefferson` report shows text only; `duration` and `bytes` left
  zero and negatives open; and the locale-sensitive scenario strings omitted their code points.

### Comprehension — comprehension

- **C1 (major).** The long-compact modifier had no name or writable syntax.
- **C2 (major).** The outcome of competing number styles, of two digit counts, and of a form beside a
  formatter was undefined, as was whether a mutation sees formatted or original text.
- **C3 (major).** A theme foreground named for a new modifier would silently change the meaning of an
  existing pipe name.
- **C4 (major).** `duration` and `bytes` defined no zero, negative, boundary or unit-limit behaviour.
- **C5 (major).** The machine-locale contract gave no fallback or warning for malformed, unsupported
  or empty environment values.
- **C6 (minor).** Several expected strings named no locale, and the German accounting scenario said
  "the same format" straight after a currency-plus-accounting example.

### Contradictions across lenses

- **S1, RD-1 and F-02 on the delta's filing.** All three agreed on the remedy and disagreed on the
  count and on whether `validate` fails. Michael measured it: strict validation passes and only the
  archive refuses (M1).
- **CR-01, RD-4 and Michael's own earlier text on `bytes`.** The critic wanted the platform's short
  display, readiness wanted the platform's own text, and the scenario wanted `512 B`. Both lenses
  asked Joel; R11 and R10 answered without him (M7, M8).
- **S4, RD-5 and CR-06 on `duration`.** Structural wanted an exemption from R5, the critic would carve
  it out, readiness offered fixed letters. Michael measured a platform-built form that keeps R5 and
  runs on Node 22 (M9).
- **CR-07, F-01, RD-6 and C5 on the machine locale.** Codebase recommended the resolved tag, readiness
  a POSIX conversion table, the critic "the locale the platform resolves". Michael measured that the
  resolved tag itself throws on `de-DE-x-lvariant-euro`, and kept only the critic's shape (M10).
- **RD-7 against R13's own words.** Readiness would gate the Boolean rule on the number being 0 or 1;
  R13 records the name match Janet put to Joel. Michael kept the name match (M12).
- **CR-10 and F-11 against R3.** Both lenses wanted a number column in `/jefferson`, which R3's
  silence makes tempting. Joel answered with R14 (see Owner Decisions Required).

## Synthesis & Recommendation

**Recommended direction.** Keep this as an extension of the existing modifier table and resolver, not
a second formatting pipeline. The eleven names join the one table; number formatting becomes one kind
that runs before any text mutation and combines into a single formatting of the number; every number
the platform can write is written by the platform's own `Intl` with the locale the machine resolves;
a chain that asks for two formattings that cannot both apply is refused when the document is read,
exactly as an unknown name is. One new source file holds the formatter, placed by the design, with no
cache and no runtime dependency.

**Why.** The lenses converge on the same shape. The seams already exist — the one modifier table, the
resolver's separation of arrived text from rendered text, the variable's own number, the guarded
adapter, the registration payload's field types — and the risk was never in the seams but in contracts
left ambiguous. Michael closed each ambiguity with a measured answer and a stated scope, so the
remaining design work is placement and mechanism: where the new file lives, how the locale and the
field types reach the format layer, and where each refusal is reported.

**What the design must still settle.**

- **The new source file, its home, and the pin.** Any new file adds its exact export keys to the
  shipped-tree pin, and a new grouping directory needs an `extension-source-layout` rule (M33).
- **How the locale and the extension's field types reach the format layer** — through the binding or
  the adapter, never by the format language reading `data/` (M10, M13).
- **The mechanism behind each measured rule:** rounding the number before a notation applies, the
  split and the platform-written parts `duration` needs, and the sign suppression that keeps `-0` off
  the screen (M6, M9, M22).
- **How the Node 22 floor is checked**, and the Migration Plan's rollback and version-skew facts
  (M25, M26).
- **The fault table and the warning channels** for the one new refusal (M3).

## Accepted & Rejected Feedback

### Accepted

| Finding | What was adopted | Ruling | Where it landed |
|---|---|---|---|
| S1, RD-1, F-02 | Split the statusline delta into MODIFIED for the three living requirements and ADDED for every other, keeping cross-references and writing no count | M1 | The delta's two headers; the three MODIFIED requirements keep their full scenario lists |
| S2, F-05, CR-04 | Number modifiers combine into one formatting of the number; written order decides only among mutations and colours, and number formatting runs first | M2 | `statusline` "A chain applies its modifiers by kind, not as written" and three new scenarios |
| CR-04, S5, RD-9 | One requirement naming which number formattings cannot both apply, and that everything else composes | M3 | `statusline` "Two number formattings that cannot both apply are refused" and "A refused chain names its instrument and its two modifiers"; `proposal.md` |
| C2 (form half), RD-17 | A form and a number modifier compose, and a form stays the first name after its variable | M4 | `statusline` "A number modifier formats the number a variable hands out" and "A number modifier changes the value's text alone" |
| S3, F-03, F-04, RD-2 | The platform's de-DE compact form wins (`117.986`), and the no-separator sentence is scoped to every modifier except a notation | M5 | `statusline` "group writes the locale's group separators" and "compact writes the platform's short form" |
| ZO-01 (compact half), CR-03, RD-3 | The number is rounded to two decimals before a notation applies, and money's two give way to one | M6 | `statusline` "A number shows at most two of its decimals" and "long writes the platform's long notation"; `proposal.md` |
| ZO-01 (bytes half), CR-02, RD-4 | Two decimals at most, the unit chosen after rounding, and zero, fractions, negatives and the top unit pinned | M7 | `statusline` "bytes scales its number by 1000" and six new scenarios |
| CR-01, RD-4 | The platform's short unit display writes the unit, and the change adds no dependency | M8 | `statusline` `bytes` scenarios; the string-modifier "The dependency pi installs" scenario; `proposal.md` Runtime |
| ZO-02, S4, CR-06, RD-5, C4 | `duration` follows the locale from the platform's own parts, and runs on Node 22 | M9 | `statusline` "duration reads its number as seconds" and nine scenarios |
| CR-07, F-01, RD-6, C5, S13 | The machine's locale is the platform's own default, never refused, with the environment's precedence out of the spec | M10 | `statusline` "Number modifiers follow the machine's locale" and six scenarios; `proposal.md` |
| RD-16 | The `locale` value is checked as strictly as `rowGap`, accepted in canonical form | M11 | `statusline` "A top-level locale overrides the machine's" and seven scenarios |
| RD-7 (in part) | The name match stands; no spec change | M12 | Nothing changed; this entry records it |
| CR-08, F-08, RD-7 | The Boolean answer follows the fields held when the instrument renders, and a later registration applies | M13 | `instrument-registration` body and "A boolean field a later registration declares"; `proposal.md` Source |
| CR-09, RD-8 | A failing numeric reading leaves the text rendering, and "no warning" is scoped to the modifier | M14 | `statusline` "A number modifier on a value that has no number is ignored" and two scenarios |
| F-07, RD-17 | A number modifier after `$timed(...)` formats the number and the piece still hides | M16 | `statusline` "A number modifier after a timed piece formats its number" |
| CR-11, RD-17 | Scenarios pinning unknown text beside a known number, literal digits and an unknown level | M17 | `statusline` "A number modifier cannot make known what the text leaves unknown"; "Literal digits" |
| CR-05, RD-13 | "and literal text, which carries no number", with the pipe-nothing rejection kept | M18 | `statusline` both requirements; `proposal.md` |
| C1, S6, RD-14 | The long compact modifier is named, and the name is written into the spec and the proposal | M19 | `statusline` "long writes the platform's long notation", its scenarios and the chain requirement; `proposal.md` |
| S7, RD-15 | The one-table scenario covers the number modifier names | M21 | `statusline` "A name carried in two places" |
| RD-10 | One scenario per family that can round to zero, and a provider's `-0` | M22 | `statusline` "No number renders as negative zero" and six scenarios |
| RD-18, C6 | Accounting drops the currency part and any whitespace beside it, and the German scenario names its format | M23 | `statusline` "accounting writes a negative in the locale's pattern" and its scenarios |
| S12, F-13, C6 | The code point is written wherever the space is not U+0020, and every locale scenario names its locale | M24 | `statusline` the de-DE percent, compact, currency and bytes scenarios, and both long forms |
| RD-11 | Every option type-checks under the repository's library types, and the strings match on Node 22 and 26 | M25 | Design: how the floor is checked |
| RD-12 | The rollback and skew facts, and the version line in the extension guide | M26 | Design's Migration Plan; the docs pass |
| CR-12, S13 | The divide, the named constant and the environment wiring leave the spec | M28 | `statusline` `percent`, `currency` and the machine-locale requirement |
| S9 | The plain-text requirement names the instrument and the name again | M29 | `statusline` that requirement |
| S10 | The Why cites `117986` as the provider's own text | M30 | `proposal.md` Why |
| S11 | Statusline owns what a Boolean's piece and bar render; registration owns which variables are Booleans | M31 | `statusline` "A Boolean is not a number"; `instrument-registration` |
| CR-13 | Two fixtures, `$taiknr.note` and `taiknr.saved` | M32 | `statusline` "A provider's variable with no number" and "A variable's own colour" |
| F-10 | The design names the new file and its home, and the Impact names both | M33 | `proposal.md` Source; the design |
| RD-19 | Every doc and the new ADR stay out of `tasks.md` | M34 | The design hands them to the docs pass |
| ZO (cache) | No formatter cache | M35 | `proposal.md` "Deliberately not in this change" |

### Rejected or set aside

| Finding | What was set aside | Why |
|---|---|---|
| RD-7's recommendation to gate the Boolean rule on the number being 0 or 1 | Set aside; the name match stands | M12: a test on the value cannot tell a flag's 1 from a count of 1, so a count's behaviour would change with each reading, and R13 records the name match Joel heard without objection |
| S14's load-time fault for a number on a variable named for a boolean field | Declined | M13: taiknr's recall flag would set it off on every load, and R13 says no provider has to change |
| RD-8's rule that a number is never read twice for one instrument in one sample | Declined | M14: nothing reads it, because the adapter already records each fault once per scope |
| CR-10 and F-11's number column in `/jefferson` | Offered to Joel, then declined | M27 asked it; R14 answers it (see below) |
| CR-13's request for a neutral instrument in both fixtures | Declined | M32: configuring `model` with an empty label around another extension's variables is the living spec's own pattern |
| Structural's S4 exemption of `duration` from R5, and CR-06's carve-out | Set aside | M9: the platform's own parts keep R5 and run on Node 22 |
| Codebase's F-01 remedy (hand in the resolved tag) and readiness's POSIX conversion table | Set aside | M10: the resolved tag throws when it is passed back (`de-DE-x-lvariant-euro`), and a conversion table would be a rule of Jefferson's over the platform's, which fails the deletion test |
| ZO-01's inferred one-decimal policy, and readiness's "cap decimals below 1000 only" | Set aside | M6, M7: R11's two decimals hold everywhere, and a notation rounds before it applies |
| F-06's request to write "unclamped" into the modifier requirement | Contested; nothing changes | M15: the requirement and the "A count of dollars" scenario already pin the raw number, and writing it again would state the bar's clamp twice |
| C3's collision strategy for theme foreground names | Contested; nothing changes | M20: a theme cannot define a name of its own (`additionalProperties: false`), and none of pi's 49 foreground tokens is a new name |
| The lenses' claim that strict validation fails on the misfiled delta | Corrected | M1: strict validation passes and only the archive refuses; the remedy is the same |
| F-13's claim that the de-DE byte unit writes a no-break space | Corrected | M24: it is U+0020, so no code point is written there |

## Michael's Rulings

Each row is one open contradiction or question from `michael-council-rulings.md`, his ruling, what
decided it, and where in this change's artifacts it landed.

| # | Dispute | Ruling | Decided by | Where it landed |
|---|---|---|---|---|
| M1 | How the statusline delta is filed | Split it: the three living requirements stay under MODIFIED with their full scenario lists and every other requirement moves under ADDED, cross-references kept and no count written. The string-modifier requirement's source line names the archived change it came from | Measurement: strict validation passes, the archive refuses the one MODIFIED header; a header-by-header comparison against the living spec | The delta's `## MODIFIED Requirements` and `## ADDED Requirements`; the Source line names the archived `2026-11-29-shared-variables` change |
| M2 | The order of number modifiers within one chain | All of a chain's number modifiers combine into one formatting, so the written order is never visible; written order decides only among text mutations and among colours, styles merge in any order, and number formatting runs before any text mutation | R6; Janet's restatement Joel accepted; R1, which forbids parsing a number back out of text | `statusline` "A chain applies its modifiers by kind, not as written", with "A mutation after a short compaction", "A mutation after a long compaction" and "Two mutations keep the order written"; "A modifier follows a variable or literal text" drops the written-order sentence; `proposal.md` |
| M3 | Number modifiers that cannot both apply | Refused when the document is read, as an unknown name is: one style, one notation and none beside `bytes` or `duration`, one digit count, `accounting` only beside `currency` or no style and never beside a notation; everything else composes | AGENTS.md's strict-and-loud rule; the format language's existing refusals; R3 does not decide the opposite way | `statusline` "Two number formattings that cannot both apply are refused" and "A refused chain names its instrument and its two modifiers"; `proposal.md`; the clash clause left the proposal's "Deliberately not in this change" |
| M4 | A form and a number modifier on one piece | They compose: the modifier formats the number where there is one, and the form's text renders where there is none. The form's text still decides blanking and what the variable's colour reads, and a form stays the first name after its variable | R1, R3, ADR 0020, and the form rule of `docs/formats.md` | `statusline` "A number modifier formats the number a variable hands out" (three scenarios) and "A number modifier changes the value's text alone"; `proposal.md`; the form clause left the proposal's "Deliberately not in this change" |
| M5 | compact on a German machine, and the group requirement's reach | de-DE compact writes `117.986`; the no-separator sentence is scoped to every modifier except a notation; `\|compact\|group` composes and forces grouping | R10, whose option A Joel chose with that very string; measurement on Node 22 and 26 | `statusline` "group writes the locale's group separators" (body, "No other modifier groups", "A notation grouped on request") and "compact writes the platform's short form" |
| M6 | Two decimals against compact's own rounding | A notation keeps the platform's notation rounding and never shows more than two decimals, because the number is rounded to two decimals before the notation applies; money's two decimals give way to a notation; the rule applies to long compact too | R11 and R10, with every value measured on both Node versions | `statusline` "A number shows at most two of its decimals" (body, "A fraction a compact notation rounds", "Money under a notation") and "long writes the platform's long notation"; `proposal.md` |
| M7 | How many decimals `bytes` shows, and its edges | R11's two: 1337 is `1.34 kB`; the unit is chosen after rounding, so 999999 is `1 MB`, 999994 `999.99 kB` and 999.999 `1 kB`; negatives scale the magnitude and keep the sign; 0 is `0 byte`; the top unit is the petabyte; no grouping unless written | R11 and the requirement's own "largest unit that leaves it at least 1"; probes on both Node versions | `statusline` "bytes scales its number by 1000" and six new scenarios |
| M8 | The unit text `bytes` writes | The platform's short unit display for the locale: `512 byte`, `1.34 kB`, `1.2 MB`; no package and no suffix table | R5, R10, and the `1.2 MB` example Joel accepted | `statusline` `bytes` body and "Below a kilobyte"; the string-modifier "The dependency pi installs" scenario now says the manifest declares no dependency this change adds; `proposal.md` Runtime |
| M9 | Whether `duration` follows the locale, and its edges | It follows the locale: split the seconds into days, hours, minutes and seconds, write each non-zero part with the platform's narrow unit, and join them with the platform's narrow list. Zero is `0s`, a day is `1d 1h`, seconds keep two decimals and carry into the split, a negative keeps the platform's minus on its first part; no branch on whether `Intl.DurationFormat` exists | R5, and probes on Node 22.22 and 26.13 that matched `Intl.DurationFormat` narrow on Node 26 for four locales | `statusline` "duration reads its number as seconds" and nine scenarios; `proposal.md` |
| M10 | How the machine's locale is read | The machine's locale is the platform's own default: Jefferson builds the formatter with no locale argument and never reads, converts or passes back an environment string or a resolved tag | R5 and measurement: raw POSIX values throw, and the resolved tag throws when passed back | `statusline` "Number modifiers follow the machine's locale" and six scenarios; `proposal.md` locale bullet and Tests |
| M11 | Edge cases of the document's `locale` value | Accepted when it is a string `Intl.getCanonicalLocales` accepts and `supportedLocalesOf` answers, and used in canonical form; anything else rejects the document, and the warning names `locale` and `en-US` | R5, the orientation's rule that `locale` is checked as strictly as `rowGap`, and measurement | `statusline` "A top-level locale overrides the machine's" and seven scenarios |
| M12 | Which variables count as yes/no flags | The name match stands, as the delta writes it; no spec change | R13 and the Explore session; a value test cannot tell a flag's 1 from a count of 1 | Nothing changed; recorded here |
| M13 | Where the yes/no-flag fact lives, and a boolean field declared later | The answer follows the fields the extension holds when the instrument renders, so a field a later registration declares applies from the next render; the design names the one home and how it reaches the format layer; the variable's number stays intact for the bar; S14's fault is declined | R13 and the code as it stands: `registration.ts` stores variables on the first accepted registration, `provider-fields.ts` merges field types and refuses a conflicting one | `instrument-registration` body and "A boolean field a later registration declares"; `proposal.md` Source list |
| M14 | A provider's number that throws or returns the wrong type | Any answer that is not a finite number leaves the variable's text rendering and the adapter records the fault once as it does today; a number modifier adds no new way to go blank; "no warning" is scoped to the modifier; readiness's request for a single read per instrument per sample is declined | R3, Joel's 2026-11-16 ruling on a fault's absent value, ADR 0020 and ADR 0024 | `statusline` "A number modifier on a value that has no number is ignored" (body, "A numeric reading that throws", "A numeric reading that is not a number") |
| M15 | Whether a number modifier reads the raw number or the clamped one | Contested; nothing changes | The requirement's own text and the "A count of dollars" scenario; the clamp reaches only the bar's own slot in code | Nothing changed |
| M16 | Number modifiers after `$timed(...)` | The modifier formats the named variable's number as it would after the variable, and the piece still hides at its own instant | ADR 0027, which reads a chain after `)` as one after the variable, and R6 | `statusline` "A number modifier after a timed piece formats its number" and its two scenarios |
| M17 | Scenarios not yet pinned | Three were added: a provider variable whose text is unknown and whose number is 5 renders nothing; literal `1234\|group` renders `1234`; `$thinking\|group` while the level is unknown renders nothing | ADR 0020, R1 and R3 | `statusline` "A number modifier cannot make known what the text leaves unknown" and "Literal digits" |
| M18 | "Literal text with nothing before it" | Reworded to "and literal text, which carries no number", and the rejection of a pipe with nothing before it stands for every kind of modifier | R3 and the existing refusal in the format language | `statusline` both requirements ("A number modifier with nothing before it"); `proposal.md` |
| M19 | The long-compact modifier's name | The name exists before the design gate: one word with no digit count, colliding with no theme foreground and no form name. It is `long`, Joel's own word in R2, and the design carries it from here into its mechanism | R2, R7, R10, and the collision check over pi's 49 foreground tokens | `statusline` "long writes the platform's long notation", its two scenarios, and "A mutation after a long compaction"; `proposal.md`'s first bullet |
| M20 | Theme colour names colliding with the new modifiers | Contested; nothing changes | ADR 0021, pi's theme schema (`additionalProperties: false`), and the measured absence of any collision | Nothing changed |
| M21 | The one-table scenario | It now reads "the style, string and number modifier names that parsing, validation and rendering read come from one table" | `proposal.md`'s "join the one modifier table" and the one-table rule of 2026-11-24 | `statusline` "A name carried in two places" |
| M22 | How far the no-negative-zero rule is pinned | One scenario per family that can round to zero, plus a provider's `-0`: accounting, currency, compact, sign and duration, all en-US | The requirement's own "whatever modifier wrote it", and measurement on both Node versions | `statusline` "No number renders as negative zero" and six new scenarios |
| M23 | accounting without currency, and the German scenario | With no `currency` it drops the currency part and any part beside it that holds only whitespace, and nothing else; the de-DE scenario names `$cost\|accounting`; an nl-NL scenario is added | R12, the orientation's settled point that accounting adds no `$`, and a parts probe on eight locales | `statusline` "accounting writes a negative in the locale's pattern" (body, "A locale with no accounting pattern", "A locale whose brackets sit beside the number") |
| M24 | Spaces in the locale scenarios | The code point is written wherever the space is not U+0020, and every scenario that depends on a locale names it | Measurement on both Node versions | `statusline` the de-DE percent (U+00A0), compact (U+00A0), currency (U+00A0) and bytes (U+0020, no code point) scenarios, and both long forms (U+0020) |
| M25 | Node 22, the ICU versions and the library types | Every option the formatter needs type-checks under the repository's library types, the pinned strings match on both Node versions, and the design states how the floor is checked | Measurement, and pi's floor of `node >=22.19.0` | Design: how the floor is checked |
| M26 | Rollback, and providers on an older Jefferson | The rollback facts go in the design's Migration Plan, and a line in the extension guide names the first Jefferson version that reads number modifiers in a default format | The standing ruling that documentation never blocks a feature, and the behaviour as read | Design's Migration Plan; the docs pass |
| M27 | Whether `/jefferson` shows each variable's number | Michael's pick was to add a column; the row was marked for Joel and R14 declined it | No ruling of Joel's covered it at the time | Answered by R14; nothing changed (see below) |
| M28 | Mechanism stated in the spec | The divide, the named constant and the environment wiring left the spec, and the behaviour each stood for stayed; "changing a locale variable after pi starts has no effect" is kept | The feature spec standard's rule that mechanism belongs in the design | `statusline` `percent`, `currency` and "Number modifiers follow the machine's locale" |
| M29 | A clause dropped from the plain-text requirement | Restored: "A bare `$name` Jefferson does not provide MUST reject the document, naming the instrument and the name" | The living requirement, which this change does not intend to change | `statusline` "An instrument's format is plain text and variables" |
| M30 | The proposal's opening misstates taiknr | The Why now says `117986` is the provider's own text | taiknr's `String(value)` reading | `proposal.md` Why |
| M31 | Flag behaviour stated twice | Statusline owns what a number modifier and the bar do with a Boolean; registration owns which variables are Booleans and points at statusline; registration's bar scenario is removed and its recall-flag scenario is cut to the classification | One fact in one place | `statusline` "A Boolean is not a number"; `instrument-registration` |
| M32 | One fixture used two ways | `$taiknr.note` carries the text only and `taiknr.saved` carries 4.10; no neutral instrument is added | One fact in one place, and the living spec's own pattern | `statusline` "A provider's variable with no number" and "A variable's own colour" |
| M33 | Where the new source file goes | The design names the file and its home and carries the cost: the shipped-tree pin's export keys, and an `extension-source-layout` delta if it needs a new grouping directory | The layout spec's ruled homes and the pin test | `proposal.md` Source; the design |
| M34 | Docs and the ADR in `tasks.md` | Every doc and the new ADR stay out of `tasks.md` and go to the docs pass; the contract's `number` comment may sit in a code task | The implementation gate's rule on Markdown in the diff | The design hands them to the docs pass |
| M35 | Whether to cache formatters | No cache: building one costs microseconds and a render formats a handful of numbers | The deletion test, and `research-chidi.md` §7 | `proposal.md` "Deliberately not in this change" no longer defers it; the design adds none |

## Owner Decisions Required

**Nothing is open.** Michael marked exactly one row `joel`: M27, whether the `/jefferson` list should
show which variables carry a number. He offered two options and recommended adding a column. Joel
answered, and the conductor recorded his words in `owner-rulings.md` as R14.

**Joel's answer, R14 (2026-11-29).** Asked the council's question, he said: *"again, didn't we conclude
this already with the table layout discussion?"* The custom-instruments change settled that layout —
one table per namespace, each with a `Variable`/`Shows` header row, and `Shows` being the variable's
current text.

**Ruled.** No number column. The `/jefferson` tables keep the layout custom-instruments gave them.

**Where it landed.** `proposal.md` "Deliberately not in this change" states the tables keep the
`Variable` and `Shows` layout with no number column, and its Untouched list records the report as
unchanged. No spec requirement changes, because no requirement states what the report shows; the
outcome Michael's option B described — that the docs say which variables carry a number, and each
extension's docs say which of its own do — belongs to the docs pass.

**The cost Joel accepted.** A user who writes a number modifier after a variable with no number sees
its text unchanged and no warning, and the report shows only that text. `docs/instruments.md` and
`docs/extension-authors.md` are therefore the only place that answer "does this variable carry a
number?", and the docs pass owes both that sentence and the note that a variable named for a boolean
field is a Boolean.

No open owner decision remains before drafting `design.md`.
