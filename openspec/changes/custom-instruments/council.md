# Council Synthesis

## Question and Scope

**The design question.** How does Jefferson share one set of variables across every instrument, so a
user can define a custom instrument from any datum and any visual, without an instrument owning its
own vocabulary and without a provider's data leaking into another provider's boundary?

**What the change is.** `proposal.md` states it: variables become one shared set namespaced by who
provides them; a document defines custom instruments; nine variables are renamed; `$bar` names the
variable it draws; a timed visual shows a piece for a number of seconds; thresholds attach to a bar;
a registration declares its variables once; an instrument naming a provider's variable runs inside the
provider boundary; and an extension name a format cannot spell is refused. The shipped instruments
stay and are built the way a custom one is.

**Constraints in play.**

- Joel's rulings in `owner-rulings.md`: one level of namespace and no `pi` namespace; the dot rule; a
  clean break with no alias; `$bar(x)` with a required argument; a value that is no number draws 0;
  out of range clamps; thresholds watch the bar's variable; the shipped instruments stay; Jefferson
  alone, with taiknr moved on a separate card; and the timed visual, spelled `$timed(variable,
  seconds)`, where only that piece hides when the time runs out.
- `michael-orientation.md`'s settled model and traps: an instrument holds no variables; the shared set
  is passed in; the boundary follows the variable; the notice path stays dormant while nothing shows
  it; and the import direction in `ARCHITECTURE.md`.
- The living specs the delta must not contradict: `statusline`, `instrument-registration`,
  `session-data-store` and `extension-source-layout`, plus PR #26's unarchived text in
  `bar-thresholds`.
- ADR 0015's vocabulary. Users and extension authors read only "row" and "instrument": a row holds
  instruments. A configuration key, a printed warning, the README and a `docs/` page say neither
  "cell" nor "entry", and no artifact says "module" or "widget" for the statusline. Every requirement
  this change adds writes "row" and "instrument", and every scenario body it touches does too. A
  MODIFIED requirement's title stays as the living spec wrote it, because renaming a title in a
  MODIFIED block makes the archive drop the living requirement; where a title would become false, the
  requirement is retired and re-added instead, and the delta's REMOVED block carries the reason.

**Evidence inputs.** The seven lens reports (`council-zoom-out.md`, `council-critic.md`,
`council-structural.md`, `council-readiness.md`, `council-codebase.md`, `council-comprehension.md`,
`council-catalyst.md`), `michael-council-rulings.md`'s 37 rulings, `owner-rulings.md`, and the delta
specs under `specs/`.

## Lens Findings & Trade-offs

### Necessity and economics — zoom-out and catalyst

- **ZO-1 (major).** The provider's numeric reading has two normative outcomes in one requirement: a
  non-number blanks the instrument, and a non-number draws an empty track. Michael settled it (M1).
- **Catalyst.** No false compromise found and no findings. The change is worth doing as scoped.

### Structure and duplication — structural

- **F1 (major).** The notice requirement pre-answers open questions O2 and O4 by saying the instrument
  MUST declare the reading that carries the instant. Michael settled the notice behaviour (M3) and
  left the mechanism to the design.
- **F2, F3 (minor).** The clamp and the bar's parse-time rejections are each stated in two or three
  places. Michael required one home for each (M26).
- **F4 (minor).** `extension-source-layout` needs a delta, because "The bar has its own file" is
  already stale. Michael required listing it now (M25).

### UX and comprehension — comprehension

- **C1.** The bar's variable is circular when different states' formats name different bars. Settled
  by M6.
- **C2.** The provider's lifecycle and the absent/late/refused cases are only partly specified.
  Settled by M11.
- **C3.** `formats` and a second composed variable are unspecified. Settled by M5.
- **C4.** The numeric reading's two outcomes. Settled by M1.
- **C5.** A custom instrument's naming and full spelling. Settled by M21.
- **C6.** No complete runnable document or typed registration example. Settled as a design section
  (M36).
- **C7.** The `$idle\m` escape sits where `$idle` is not a shared name. Settled by M28.

### Migration and readiness — readiness

- **RDY-1 (blocking).** The registration break needs a channel decision and a version-skew matrix.
  Settled by M15 and M24.
- **RDY-2, RDY-3 (blocking).** The notice feed and the store's visible time are keyed to a placed
  `notice` instrument. Settled by M3, with a new `session-data-store` delta.
- **RDY-4 (major).** PR #26 requirements this change contradicts are left unmodified. Settled by M8.
- **RDY-5, RDY-6 (major).** One fault per restart on a stale file, and rollback/version skew. Settled
  by M23 and M24.
- **RDY-7 (major).** Provider variable and form names, and several registrations from one extension.
  Settled by M14 and M13.
- **RDY-8 (major).** The `$bar(name)` grammar and its error shapes. Settled by M17.
- **RDY-9 (major).** The bar's variable across states. Settled by M6.
- **RDY-10 (major).** Who takes `thresholds` and `fill`. Settled by M7.
- **RDY-11 (major).** Which of the 17 variables carry a number. Settled by M19.
- **RDY-12 (major).** Late-provider and teardown behaviour. Settled by M11.
- **RDY-13 (major).** `defaultLabel` and `fills` on a provided declaration. Settled by M16.
- **RDY-14 (minor).** The boundary's `then` getter is not covered. Settled by M30.
- **RDY-15 (minor).** A custom name later shipped. Settled as accepted (M35).

### Codebase fit — codebase

- **CB-01 (major).** The shared set's home and how `format.ts` reaches it. Settled by M20, with the
  source home left to the design under O1.
- **CB-02 (major).** The name grammar, read literally, makes the part after the dot one character.
  Settled by M18.
- **CB-03 (major).** What makes a bar's variable known, and where `NaN` is normalised. Settled by M2.
- **CB-04 (major).** The notice's visible time does not follow `$notice` into another instrument.
  Settled by M3.
- **CB-05 (major).** The notice gate is keyed by the instrument's name. Settled by M3 and M29.
- **CB-06 (major).** The provider's non-number has two outcomes. Settled by M1.
- **CB-07 (major).** A custom definition's settings can be silently dropped. Settled by M21.
- **CB-08 (major).** Five new refusals have no stated channel. Settled by M12.
- **CB-09 (minor).** The Impact's Docs and Tests lists miss files. Settled by M29.

### Contradictions across lenses

- **ZO-1, CB-06 and C4 against PR #26's approved text.** PR #26 treats a throw and a wrong-type
  return alike as unknown; ZO-1 and comprehension want an empty track. M1 splits them: a returned
  non-number draws 0; a throw leaves the bar unknown.
- **RDY-1 against Michael's own earlier ruling.** The "new channel for a breaking change" clause was
  Michael's council ruling, not Joel's. M15 revises it for this break only.
- **Structural F1 against readiness RDY-2.** F1 says the notice requirement pre-answers the mechanism;
  RDY-2 says the requirement must state the behaviour. M3 resolves both: state the behaviour, drop
  the mechanism sentence.

## Synthesis & Recommendation

**Recommended direction.** Land the shared variable set as one passed-in lookup, keep the shipped
instruments as declarations carrying no variables, and make every new behaviour an addition to the
three capabilities that already own it — `statusline`, `instrument-registration` and
`session-data-store` — plus `extension-source-layout` for the new source home. Do not add a
capability. The design decides only where the set's source files live (O1) and how the instant a
timed piece counts from reaches the timer (O4's remainder).

**Why.** The lens reports converge on the same shape: the change is a model change, not a new
subsystem. The evidence shows the seams already exist — the store's sample, the binding's provider
boundary, the format's name run, the fault ledger — and the risk is in leaving the seams' contracts
ambiguous. Michael's rulings close each ambiguity with a stated scope, channel and sentence. The
remaining design work is placement, not invention.

**What the design must still decide.**

- **O1** — where Jefferson's shared variables live in source, under ADR 0005 and ADR 0009, and the
  `extension-source-layout` delta that names the new home.
- **O4's remainder** — how the instant a rendered piece's seconds run out reaches the timer that
  requests the one repaint. The specs state the repaint and the absence of polling; the mechanism is
  the design's.
- **O2's contract** — the shape of a variable (text, forms, foreground, numeric reading, a boolean, a
  composed set, timing) and the typed `Registration` and `ProvidedDeclaration` the design's contract
  section pins.

## Accepted & Rejected Feedback

### Accepted

| Finding | What was adopted | Where |
|---|---|---|
| ZO-1, CB-06, C4 | Split the provider's returned non-number from a throw; the returned one draws 0 with a fault, the throw leaves the bar unknown | M1; `instrument-registration` "Provider code costs one entry and no more" |
| CR-1, RDY-4 | Add MODIFIED or REMOVED blocks for every PR #26 requirement this change contradicts | M8 |
| CR-2 | Respell the living requirements that still write retired names or a bare `$bar` | M9 |
| CR-3, RDY-2, RDY-3, CB-04, CB-05 | Gate the notice feed on what the placed formats name; add a `session-data-store` delta | M3 |
| CR-4, RDY-12 | State the provider's lifecycle as one rule with five cases | M11 |
| CR-5, RDY-7 | Fix an extension's variables at its first accepted registration; refuse a later registration that carries variables | M13 |
| CR-6, RDY-7 | Refuse an unspellable provider variable or form name at registration | M14 |
| CR-7, CB-08 | Name the extension and the variable in a provider fault; state each new refusal's channel | M12 |
| CR-8 | The foreground belongs to the variable, so `$thinking` takes the level's colour in any instrument | M22 |
| CR-9 | Put the re-diff gate in the design's Migration Plan | M10 |
| CR-10, M27 | Respell the delta's bare provider variables with the namespace | M27 |
| CR-11, CR-12 | No spec change; the docs pass carries the opt-in's scope and the percentage example | M32, M33 |
| CR-13 | Add the compile-time extension-name check beside the runtime refusal | M31 |
| CR-14 | No change and no memo; each instrument resolves what its format names | M34 |
| C1, RDY-9 | One bar variable per instrument, found from all its formats at bind | M6 |
| C2, RDY-12 | The provider's lifecycle as one rule, five cases | M11 |
| C3 | `formats` belongs to the instrument whose formats name a composed variable; at most one composed variable | M5 |
| C5, CB-07 | A custom instrument is `jefferson.custom.<name>`, resolved from the read's own definitions before the registry | M21 |
| C6 | The design's contract section shows the typed registration and a complete document | M36 |
| C7 | Move the `$idle\m` escape to the notice's text requirement | M28 |
| RDY-1, CR-9 | Keep `jefferson:registration` and amend the tolerance rule; state the version-skew matrix | M15 |
| RDY-5 | No change; the rename table lives in the docs and the Migration Plan | M23 |
| RDY-6 | The design's Migration Plan states the order, the revert set and the skew matrix | M24 |
| RDY-8 | One accepted `$bar(name)` shape and one refusal per other shape | M17 |
| RDY-10 | A shipped or custom instrument takes thresholds and fill when a format draws a bar; a provided one by opt-in | M7 |
| RDY-11 | Nine of the 17 names carry a number; the table lives once | M19 |
| RDY-13 | A provided declaration keeps `name`, `defaultFormat`, `defaultLabel`, `fills` and `options` | M16 |
| RDY-14 | Add the `then` getter scenarios for a custom and a shipped instrument | M30 |
| RDY-15 | Record it as accepted in the model's ADR and the migration notes | M35 |
| CB-01 | The set is passed in; only its type lives in a file `format.ts` may import | M20 |
| CB-02 | Reword the name grammar and name one regex | M18 |
| CB-03 | Known means the text answers something; one function turns the reading into the clamped number | M2 |
| CB-09 | Add the missing Docs, Source and Tests files to the Impact | M29 |
| F1 | Drop the "MUST declare the reading" sentence and state the behaviour | M3 |
| F2, F3 | One home each for the clamp, the bar's grammar and the width-taking rule | M26 |
| F4 | Add an `extension-source-layout` delta | M25 |

### Rejected or set aside

| Finding | What was set aside | Why |
|---|---|---|
| CB-06's proposal to keep the non-number as a fault only | Rejected as a whole; the returned non-number draws 0 | M1: Joel's *"If the value isn't a number it's 0"* decides the returned case |
| ZO-1's "empty track plus one fault" for a throw | Rejected for throws | M1: PR #26's approved "a faulting bar is unknown" stands for a throw |
| CR-11's request for a spec change to the provider opt-in | Rejected | M32: Q2 keeps the opt-in for the provider's own instrument entry; R1 lets a custom instrument use data from anywhere |
| CR-12's request for a spec change on a bar of a count | Rejected | M33: the clamp, no type check and the defaults are already ruled |
| CR-14's memo | Rejected | M34: no measurement shows a resolver whose cost matters; the row's memo already holds one text per width per sample |
| RDY-5's one warning listing every stale name | Rejected | M23: it would rebuild the reader's rejection for a migration that happens once |
| Codebase's second owner question (`/jefferson` reporting refusals) | Out of scope | M37: no ruling asks for it; the new refusals use the existing channels |
| Structural F1's "leave the instant to the design" | Partly rejected | M3 states the behaviour and the absence of polling; only the mechanism is the design's |

## Michael's Rulings

Each row is one open contradiction or question from `michael-council-rulings.md`, its ruling, what
decided it, and where in this change's artifacts it landed. "Settled" means Michael ruled; "joel"
means Joel owned it. The final section records Joel's answer.

| # | Dispute | Ruling | Decided by | Where it landed |
|---|---|---|---|---|
| M1 | A provider's numeric reading that returns a non-number or throws | A returned non-number draws 0 with the instrument's text and label and one fault; a throw leaves the bar unknown and blanks only a format that draws it; a `then` getter's throw escapes; `null`/`undefined` with a known text draws 0 with no fault | Joel's *"If the value isn't a number it's 0"*; the 2026-11-16 fault-once rule; PR #26's throw rule | `instrument-registration` "Provider code costs one entry and no more" and its scenarios; "The boundary follows the variable" (added); `statusline` "A bar of a value that is no number draws empty"; `proposal.md` "A provider's numeric reading has three outcomes" |
| M2 | What makes `$bar(x)`'s variable known, and where `NaN` becomes 0 | Known means the text answers something; a known variable with no number draws 0; one function clamps and both the drawing and `stateAt` read it | ADR 0020; Joel's *"That's an empty bar"* and *"yeah"* | `statusline` "A bar of a value that is no number draws empty"; "A threshold compares the bar's own reading" points to it |
| M3 | When the notice feed runs and when the notice hides | Any placed instrument whose formats name `$notice` shows and hides it, label included; the feed runs when some placed format can name `$notice`; the instant's home follows Joel's answer; rewrite the notice requirement as behaviour; add a `session-data-store` delta | R1, R8; ADR 0013; ADR 0020; AGENTS.md | `statusline` "The notice instrument", "$timed names the variable it shows and for how long", "A hidden piece takes nothing with it"; `session-data-store` "The notice's subscriptions and its timer exist only while a placed format can name `$notice`" (added, retiring the living "…only for a placed cell"), "The store's visible time comes from the format's `$timed`" (added, retiring the living "…from the composition root"), "A timed datum carries the instant its value last changed" (added, retiring the living "…the instant it shows until"); `proposal.md` "A notice's visible time is the format's `$timed(name, seconds)`" |
| M4 | Where a notice's visible time is set | **Joel's** — options (a), (b), (c) | none | Answered by Joel; see Owner Decisions Required |
| M5 | Where each notice kind's text is configured, and two composed variables | `formats` belongs to the instrument whose formats name a composed variable; an instrument with no composed variable is refused `formats`; at most one composed variable per instrument; a provided instrument takes `formats` by opt-in | The living "A notice's text is a format with declared variables"; PR #26 DEC-5; Joel's *"2 is 1"* | `statusline` "A notice's text is a format with declared variables"; "An instrument's configuration lives in the extension's own document"; "formats belongs to the instrument whose formats name a composed variable" |
| M6 | Which variable the thresholds watch | One bar variable per instrument, found from all its formats at bind; no circular choice; PR #26 DEC-8 re-based on `x` | Joel's *"2 is 1"*; PR #26 DEC-6 | `statusline` "A bar's name is the one its thresholds watch"; "A threshold compares the bar's own reading" |
| M7 | Who takes `thresholds` and `fill`, and the fault's reach | A shipped or custom instrument takes them when a format draws a bar; a provided one by opt-in plus a drawn bar; no format drawing a bar refuses them; a custom instrument takes `format`, `style`, `label`, plus `thresholds`/`fill`/`formats` as its formats require; parse before checking keys | Joel's *"2 is 1"*; the 2026-11-25 opt-in; J1(b) | `statusline` "A bar's name is the one its thresholds watch"; "An instrument takes thresholds and fill only when a format draws a bar" (added); "An instrument's configuration lives in the extension's own document"; `instrument-registration` "A registration carries one declaration per instrument"; `proposal.md` "Thresholds attach to a bar, not to `context`" and "A document's custom instrument takes its options from what its formats name" |
| M8 | PR #26 requirements this change contradicts | Add a MODIFIED or REMOVED block for each of the seven statusline, two instrument-registration and one extension-source-layout requirements listed | The feature-spec standard; OpenSpec's archive rule; Joel's *"2 is 1"*; the clean break | `statusline` MODIFIED/REMOVED blocks; `instrument-registration` MODIFIED blocks; `extension-source-layout` delta |
| M9 | Living requirements still writing retired names or a bare `$bar` | Add a MODIFIED block respelling each of the four statusline and one instrument-registration requirements listed | R5, R6; R2; OpenSpec's archive rule | `statusline` MODIFIED blocks; `instrument-registration` "A provider's default format is checked against the theme" |
| M10 | MODIFIED blocks copied from PR #26's unarchived text | The design's Migration Plan states the order: #26 checks, merges, archives; rebase; re-diff every MODIFIED block against the archived text | `plan-context.md`; OpenSpec's archive rule | `proposal.md` Impact and Open Questions; the design's Migration Plan |
| M11 | A provider's variable absent, late, refused or registered without the variable | One rule for every instrument whose formats name `$ext.x`: the check runs when both are in hand; a fault refuses that instrument alone; an unregistered provider holds the instrument and it recovers; one warning per placed instrument at startup; a refused registration follows the same case; shutdown clears providers | J1(b); the load-order rule; Joel's *"after startup is completed we warn"*; the living "A name that registers during the session" | `statusline` "A provider's variable is checked when both are in hand" and its scenarios |
| M12 | How the new refusals are reported, and whom a provider fault names | A provider variable's fault is recorded once per extension, variable and kind, naming both; a fault table in the design gives scope, kind, sentence, channel and dedupe; the namespace warning gets a home beside `UnknownName`; a refused custom definition joins `reading.refused` under its full name | Joel's strict-and-loud rule; the ledger's bound; the implementation-readiness standard §1 | `proposal.md` Impact; the design's fault table; `statusline` "A provider's variable is checked when both are in hand" |
| M13 | A second registration from the same extension | An extension's variables are fixed by its first accepted registration; a later registration carrying `variables` is refused whole; one without them may add instruments and fields | The delta's and proposal's "declared once for the extension"; the lifecycle ruling; today's refusal pattern | `instrument-registration` "A registration carries one declaration per instrument" |
| M14 | A provider variable or form name no format can spell | Refuse at registration: a variable name matches `[A-Za-z0-9][A-Za-z0-9_]*`; a form and composed-value name matches `[A-Za-z0-9_]+`; one warning naming the extension and the name | R4; S11; Joel's strict-and-loud rule | `instrument-registration` "A registration carries one declaration per instrument" |
| M15 | Whether the break keeps `jefferson:registration` | Keep it and amend the tolerance rule; refuse each retired member with one warning; state the version-skew matrix; amend ADR 0017 | Joel's clean break; his 2026-11-15 channel names; Q1(b); strict-and-loud | `instrument-registration` "Jefferson reads both messages tolerantly"; the design's Migration Plan |
| M16 | Whether a provided declaration keeps `defaultLabel` and `fills` | A provided declaration is `name`, `defaultFormat`, and optionally `defaultLabel`, `fills` and `options`; fix the registration requirement's member list; pin the typed shapes in the design | Joel's 2026-11-16 "anything a Jefferson instrument can do"; R8; S6 | `instrument-registration` "A registration carries one declaration per instrument"; `statusline` "An instrument is declared once…" |
| M17 | The grammar and error shapes of `$bar(name)` | `$bar(` + one name in the name grammar + `)`; every other shape rejects; unknown bare name rejects; `$bar(ext.x)` follows M11; `\$bar(x)` is text; a modifier after `)` rejects; a kind's text rejects | R7; Joel's strict-and-loud rule; ADR 0014; ADR 0012 | `statusline` "$bar names the variable it draws" |
| M18 | The name-grammar sentence read literally | Reword: a run of letters, digits and underscores, optionally one `.` and a second run beginning with a letter or digit; one regex `^[A-Za-z0-9_]+(?:\.[A-Za-z0-9][A-Za-z0-9_]*)?`, read as the longest run from the text after the name's introducer and with no end anchor; a `.` and a letter or digit after the run is a second level and refused; a `|name` run carries no dot; add the `$taiknr.tokensWithheld|warning` test | R4; R2 | `statusline` "A variable's name carries at most one namespace" |
| M19 | Which of the 17 variables carry a number | Nine carry their number unrounded; eight carry none; the bar draws the number clamped to 0–100; the list lives once in the 17-name table; add a `$bar(cost)` scenario | R7; the delta's MUST; O10 | `statusline` "Nine of Jefferson's variables carry a number" (added, holding the table and the `$bar(cost)` scenario); "Jefferson's variables are the bare names" points at it; `proposal.md` "Nine of the seventeen shared names carry a number" |
| M20 | Where the shared set lives and how `format.ts` reaches it | The set is passed in, never referenced by a declaration; only its type lives in a file `format.ts` may import; Jefferson's own set reaches the registry in its registration payload; the source home is O1's; reword the inspection scenario | R8; S1; the delta's "An instrument MUST hold no variables"; Joel's 2026-11-15 "same pattern"; `ARCHITECTURE.md` | `statusline` "A variable is shared, and any instrument may name it"; "An instrument is declared once…" |
| M21 | A custom instrument's naming, default label, full spelling and where it resolves | An `instruments` key with no dot and no shipped name; any other characters allowed; full name `jefferson.custom.<name>`; a row may place either spelling; both spellings in the block reject; no default label; the read builds definitions before anything resolves; a row's instrument carries the full name; add the positive scenario | Joel's 2026-11-15 `jefferson.custom.*`; Joel's 2026-11-16 "whatever someone wants"; "don't invent what we don't have to"; the delta's "MUST NOT outlive the read" | `statusline` "A document defines a custom instrument"; "A custom instrument's definition does not outlive the read" (added); "A bare name means the instrument the row's key names"; `proposal.md` "A document defines custom instruments" |
| M22 | Whether `$thinking` in another instrument takes the level's colour | Yes; the foreground belongs to the variable; a colour in the format wins; the same for `$notice`'s warning colour; rewrite the requirement and add an `llm` scenario; add the colour to the card's acceptance scenario | R3; R8; PR #26 DEC-13; ADR 0021 | `statusline` "The thinking level's colour follows the variable" (added; retires the living "The thinking level takes the color of the input box's thinking rules" in the same delta's REMOVED block); "A document defines a custom instrument" carries the `llm` and card scenarios; `proposal.md` "The foreground belongs to the variable" |
| M23 | Several retired names reported one fault per restart | No change; the rename table goes in the docs and the design's Migration Plan; the only file with the old names is Joel's, rewritten during his live check | Joel's clean break; "don't invent what we don't have to"; `configuration.ts:604-607` | `proposal.md` Impact; the design's Migration Plan |
| M24 | Rollback, version skew and the steps outside the repository | The design's Migration Plan states the order, Joel's settings file as his step, the revert set and the skew matrix; taiknr is untouched | Q1(b); the implementation-readiness standard §3 and §4; AGENTS.md | `proposal.md` Impact; the design's Migration Plan |
| M25 | Whether `extension-source-layout` needs a delta | List it now: "The bar has its own file" is already stale; the design's O1 answer adds the new homes to the same delta | The feature-spec standard; M3; OpenSpec's archive rule | New `extension-source-layout` delta |
| M26 | The same fact stated in two or three places | One home each: the clamp in "A bar of a value that is no number draws empty"; the bar's grammar in "$bar names the variable it draws"; the width-taking rule in "$bar takes the width the rest of the format leaves"; the modifier requirement points to them | The feature-spec standard: "State each rule once." | `statusline` those four requirements |
| M27 | Delta scenarios write a provider's variables bare | Respell `$saved`, `$stubs`, `$state` as `$taiknr.saved`, `$taiknr.stubs`, `$taiknr.state` in the named scenarios | R2; the delta's own "A default format that writes its own variable bare" | `statusline` "A document defines a custom instrument" and "Only a variable the format names can blank an instrument" |
| M28 | The `$idle\m` escape sits where `$idle` is not a shared name | Move the scenario into "A notice's text is a format with declared variables" | R5; the delta's "Jefferson's variables are the bare names" | `statusline` "A notice's text is a format with declared variables" |
| M29 | The Impact misses files | Add `docs/instruments.md`, `docs/configuration.md`, `docs/formats.md`, ADR 0021; the three notice-path source files; and the real test files and helpers | The implementation-readiness standard §2; Joel's "documentation never blocks a feature" | `proposal.md` Impact |
| M30 | The boundary scenarios do not cover the `then` getter | Add a custom and a shipped scenario; the instrument renders nothing, the other rows render, one fault, pi keeps running; the test must go red on a build that wraps only provided names | S8 and T4; the delta's "Jefferson MUST wrap any instrument whose format names a provider's variable" | `instrument-registration` "The boundary follows the variable" (added), which carries the custom, shipped and `then` getter scenarios; "A state is chosen inside a provided instrument's boundary" keeps only the escaping throw and points at the added requirement |
| M31 | An unspellable extension name compiles cleanly | Add the compile-time check beside the runtime refusal; keep `ProviderExtension` as the constraint and put the character check on the property's type; the renamed sample must compile; the guide states the runtime backstop | Joel's 2026-11-16 compile-time check for `jefferson.` names | `instrument-registration` "A provided instrument's name is namespaced to its extension" |
| M32 | The provider opt-in no longer guards a provider's numbers | No spec change; the docs pass says the opt-in governs the provider's own instrument entry | Joel's *"2 is 1"*; R1 | `proposal.md` Impact; the docs pass |
| M33 | A bar of a count draws full and red | No spec change; the docs pass says a bar draws a percentage and uses `$bar(contextPercent)` | R7's clamp; ADR 0022 | `proposal.md` Impact; the docs pass |
| M34 | A shared provider variable resolved once per instrument per render | No change and no memo; each instrument resolves what its format names; faults stay once per variable | AGENTS.md's no-cache rule; `ARCHITECTURE.md`'s row memo; "don't invent what we don't have to" | `statusline` "A variable is shared, and any instrument may name it" |
| M35 | A custom name Jefferson later ships | Record it as accepted in the model's ADR and the migration notes; the shipped name wins; no scenario can test a future name | R1's "doesn't collide"; Joel's "documentation never blocks a feature" | `proposal.md` Impact; the design's ADR |
| M36 | No complete document or typed registration example | The design's contract section shows the typed `Registration` and a complete document; the card's scenario already places `llm` in a row | Joel's "documentation never blocks a feature"; the implementation-readiness standard §1 | The design's contract section; `statusline` "A document defines a custom instrument" |
| M37 | Whether `/jefferson` should report what the document refused | Out of this change; no ruling asks for it; the new refusals use the existing channels; the conductor may offer Joel a card | "Don't invent what we don't have to"; the card's scope | `proposal.md` "What this change deliberately does not do" |

## Owner Decisions Required

**None.** Nothing is open. Michael marked exactly one row `joel`: M4, where a notice's visible time
is set once any instrument can show `$notice`. He offered three options and recommended (b). Joel set
all three aside and answered with a timed visual instead. His answer is recorded verbatim in
`owner-rulings.md`, "2026-11-30: The council's one owner question", and it settles M4 as follows.

**Joel's answer.** A visual shows and hides itself on a configured number of seconds, acting just as
`$bar(percentConsumed)` does, and any instrument may place it. Asked whether the whole instrument
hides or only that piece, he chose the second: when the time runs out, only the timed piece renders
nothing, and the rest of the format and the label stay. Asked whether to keep the name the source
already uses, he said to use whatever name exists so long as it is comprehensible.

**Ruled.** `seconds` leaves the `notice` instrument. The format's `$timed(variable, seconds)` carries
a notice's visible time, and the shipped default is `$timed(notice, 10)`. This artifact and every
delta write the shipped spelling. The retired spelling Joel typed while describing the idea survives
only in `owner-rulings.md`'s verbatim record, where it is his words and not the language.

**Where it landed.** `proposal.md` "A visual shows a piece for a number of seconds, then hides it"
and "A notice's visible time is the format's `$timed(name, seconds)`"; `statusline` "$timed names the
variable it shows and for how long", "A hidden piece takes nothing with it" and "The notice
instrument"; `session-data-store` "The store's visible time comes from the format's `$timed`" and
"A timed datum carries the instant its value last changed"; `extension-source-layout` "The bar has
its own file". No open owner decision remains before drafting `design.md`.
