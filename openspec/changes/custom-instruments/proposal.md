# Proposal

## Why

Joel's card (2026-11-07): a user cannot compose an instrument of their own, because every
instrument carries its own small vocabulary of variables. His goal (2026-11-30): *"allow variable
usage across instruments so folks can build custom instruments"*. The session's data is already in
the store; what is missing is that the **names** of that data belong to whoever provides them
rather than to the instrument that shows them.

## What Changes

- **Variables become one shared set, namespaced by who provides them.** A bare `$model` is
  Jefferson's data; `$taiknr.tokensWithheld` is an extension's. One level of namespace, no `pi`
  namespace. Any instrument — shipped, provided, or one a document defines — may name any variable,
  and an instrument holds none of its own (`michael-orientation.md` S1, S2; the card's model).
- **A document defines custom instruments.** An `instruments` entry under a bare name no shipped
  instrument has, writing a `format`, is an instrument any row of that document may place. Joel's
  card example — `llm` as `$model via|dim $provider 🤔 $thinking|capitalize` — is the acceptance
  case (S5).
- **BREAKING — nine variables are renamed.** `$level` becomes `$thinking`; `$tokens`, `$window` and
  `$percent` become `$contextTokens`, `$contextWindow` and `$contextPercent`; `$input`, `$output`,
  `$cacheRead` and `$cacheWrite` become `$inputTokens`, `$outputTokens`, `$cacheReadTokens` and
  `$cacheWriteTokens`; `$name` becomes `$sessionName`. The other eight keep their spelling, and a
  notice kind's own values stay local to its kinds' texts. No alias: *"No one is using this and
  we're pre 1.0.0"* (R5, R6).
- **BREAKING — `$bar` names what it draws**: `$bar(x)`, and a bare `$bar` is refused. A value that
  is no number draws 0, a value out of range clamps, and the clamped number is what thresholds
  watch (R7, S4).
- **Thresholds attach to a bar, not to `context`.** Any instrument whose formats draw a bar takes
  `thresholds` and `fill`, and they watch that bar's variable; writing either where no format draws
  a bar refuses the document. Joel: *"2 is 1."* This retires the 2026-11-25 sentence *"If someone
  sticks a bar into an instrument besides any that are context-specific then it is just the default
  bar."* The provider opt-in stays (S9).
- **BREAKING for providers — a registration declares its variables once, at the registration
  level**, and each provided instrument is a name, a default format and its options. A provider's
  default format spells its own variables with its namespace. taiknr's current registration is
  refused, and Joel chose *"B for 1."*: its move is a separate card, and until it ships its rows show
  placeholders (R2, S1; Q1).
- **An instrument naming a provider's variable runs inside the provider boundary**, whichever
  instrument it is and whoever registered it (S8, T4).
- **An extension name the format language cannot spell is refused at registration** with one
  warning, and the sample provider is renamed to carry a name a format can write (S11, T14).
- **What this change deliberately does not do:** move taiknr (Q1(b)); give a provider's variable a
  `shownUntil` (S10, the 2026-11-16 follow-up, left open); add session data (S12); build the
  spinner card's `$working`; and revise the 2026-11-25 provider opt-in to `thresholds`/`fill` (S9).

## Capabilities

### New Capabilities

None. The variable model lands where its behaviour already lives: in `statusline`, which owns the
format language, the variables a format substitutes, and every instrument a row can place, and in
`instrument-registration`, which owns what a provider declares. No capability has a purpose that
this change cannot express in those two.

### Modified Capabilities

- `statusline`: the shared variable set and its namespacing; the nine renames in each instrument's
  requirement; instruments holding no variables; a document's custom instrument; `$bar(x)` and the
  clamped number it draws; thresholds on any instrument whose formats draw a bar; forms on the
  variable; `$notice` nameable by any instrument.
- `instrument-registration`: variables declared once for the registration and read over the
  provider's own fields; a declaration reduced to a name, a default format and its options; a default
  format's namespaced spelling; an unspellable extension name refused; the provider boundary reaching
  any instrument that names a provider's variable.

## Impact

- **Source**, by the homes `ARCHITECTURE.md` states: the variable declarations now beside the data
  they read (`extensions/jefferson/data/`, `components/instruments/`); `format.ts`'s name grammar,
  `$bar` parsing and unknown-name rejection; `configuration.ts`'s document read, custom instrument
  definitions, bare-name resolution and the option-before-parse order; `thresholds.ts` and the bar's
  reading; `instrument-binding.ts`'s seam and provider boundary; `registration.ts`,
  `registration-listener.ts` and `instrument-contract.ts`'s registration shape; `shipped.ts` and one
  file per instrument; `components/visuals/bar.ts`'s clamp.
- **Tests**: the format, instrument, configuration, threshold, bar, notice and provider suites, plus
  the export-surface pin and the sample provider fixture.
- **Docs**: `README.md`, `docs/notices.md`, the extension-author guide and the published contract's
  prose; ADRs 0010, 0012, 0019, 0020 and 0022 need amending or superseding, and the data, variables
  and instruments model wants a new ADR (`michael-orientation.md` O11). Documents never block this
  feature.
- **Outside this repository**: taiknr's registration (a separate card, Q1(b)), and Joel's own
  `~/.pi/agent/pi-jefferson.json`, rewritten during his live check (T1).
- **Baseline**: measured on `custom-instruments` at `76fb548` — `pnpm typecheck` clean, `pnpm test`
  648 of 648. The branch starts from `bar-thresholds` (PR #26, approved, unmerged) and rebases after
  it merges, absorbing anything Joel's live check of #26 changes.

## Open Questions

These are open for the council and the design, as `michael-orientation.md` §5 lists them. This
proposal settles none of them, and the delta specs state only what the rulings and the settled items
decide.

- **O1** Where Jefferson's shared variables live in source, and how `format.ts` reads a set of
  variables rather than a declaration, inside the import rules.
- **O2** A variable's shape (text, forms, foreground, numeric reading, a boolean, a composed set,
  timing) and the contract that changes with it.
- **O3** What a provider's default format may name.
- **O4** `$notice` on any instrument: where `formats` and `seconds` live, the notice gate, and
  whether one format may name two composed variables. The delta specs leave the notice's visible time
  exactly as it is today until the design answers this.
- **O5** One bar variable per instrument across all its states.
- **O6** Options that come from what the formats name, and the order of the option check and the
  parse.
- **O7** The scope and sentence of a provider variable's fault.
- **O8** How the delayed provider check is triggered.
- **O9** A custom instrument's full-name spelling in a row, and resolving the read's own definitions
  before the registry.
- **O10** One home for the seventeen shared names: `statusline`, "Jefferson's variables are the bare
  names".
- **O11** The ADRs to amend or supersede, and the new ADR for the data, variables and instruments
  model.
