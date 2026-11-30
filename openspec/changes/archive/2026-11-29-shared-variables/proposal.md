# Proposal

<!-- Part 1 of two. Split from `custom-instruments` on 2026-11-30 by
     `.pi/marbleization/custom-instruments/split-plan.md`, which is the authority for the cut. This part
     holds everything the shared set and the new provider contract force; it is written to stand alone.
     Part 2, which keeps the name `custom-instruments`, assumes this part and adds document-defined
     instruments, `$timed(name, seconds)` and the notice's move to it, and retires D20 below. -->

## Why

Joel's card (2026-11-07): a user cannot compose an instrument of their own, because every
instrument carries its own small vocabulary of variables. His goal (2026-11-30): *"allow variable
usage across instruments so folks can build custom instruments"*. The session's data is already in
the store; what is missing is that the **names** of that data belong to whoever provides them
rather than to the instrument that shows them.

This part builds that model — one shared, namespaced set of variables, and a provider contract that
declares its variables once — and the one visual the model forces a new shape on, `$bar(name)`.
Everything that composes an instrument out of the set follows in part 2.

## What Changes

- **Variables become one shared set, namespaced by who provides them.** A bare `$model` is
  Jefferson's data; `$taiknr.tokensWithheld` is an extension's. One level of namespace, no `pi`
  namespace. Any instrument Jefferson ships or a provider registers may name any variable, and an
  instrument holds none of its own (`owner-rulings.md`, 2026-11-30; `michael-orientation.md` S1).
- **A limit this part adds for one release: `$notice` is shown only by the `notice` instrument.** An
  instrument other than `notice` whose formats name `$notice` is refused — the document, that
  provided instrument alone, or the registration whose default format names it. Until part 2's
  `$timed(name, seconds)` exists, no other instrument can honour the notice's visible time, and a
  shared name that is silently always-unknown is worse than a refusal (design D20).
- **BREAKING — nine variables are renamed.** `$level` becomes `$thinking`; `$tokens`, `$window` and
  `$percent` become `$contextTokens`, `$contextWindow` and `$contextPercent`; `$input`, `$output`,
  `$cacheRead` and `$cacheWrite` become `$inputTokens`, `$outputTokens`, `$cacheReadTokens` and
  `$cacheWriteTokens`; `$name` becomes `$sessionName`. The other eight keep their spelling, and a
  notice kind's own values stay local to its kinds' texts. No alias: *"No one is using this and
  we're pre 1.0.0"* (`owner-rulings.md`, 2026-11-30).
- **BREAKING — `$bar` names what it draws**: `$bar(x)`, and a bare `$bar` is refused. A value that
  is no number draws 0, a value out of range clamps, and the clamped number is what thresholds
  watch (`owner-rulings.md`, 2026-11-30; `michael-orientation.md` S4). One function turns the
  reading into the clamped number; the drawing and the state choice both read it. A known variable
  whose text answers something but whose number is `null`, missing, not a number or not finite draws
  0; a variable whose text is unknown blanks the instrument; a number below 0 draws empty and above
  100 full (`michael-council-rulings.md` M2).
- **Nine of the seventeen shared names carry a number.** The number column of the seventeen-name
  table in `statusline`, "Nine of Jefferson's variables carry a number", is the one home for which
  names carry one, and each of the nine carries it unrounded (M19).
- **Thresholds attach to a bar, not to `context`.** Any instrument whose formats draw a bar takes
  `thresholds` and `fill`, and they watch that bar's variable; writing either where no format draws
  a bar refuses the document. Joel: *"2 is 1."* This retires the 2026-11-25 sentence *"If someone
  sticks a bar into an instrument besides any that are context-specific then it is just the default
  bar."* The provider opt-in stays, and a provided instrument takes them only when it opts in and a
  format draws a bar (M7).
- **An instrument has at most one bar variable.** Its formats name at most one distinct `$bar(x)`
  argument, counted across the top level and every threshold's own format; a second rejects the
  document, or refuses that provided instrument alone. The argument is found from all its formats
  when it binds, never from the state in force, so the choice is not circular (M6).
- **An instrument's options follow its parsed formats.** A shipped declaration and a provided one
  offer `format`, `style` and `label`, and a provided one offers `thresholds`, `fill` and `formats`
  only when its declaration opts in; whether a key is *supported* comes from what the parsed formats
  name. The reader therefore parses an instrument's formats before it checks the entry's keys (M7).
- **BREAKING for providers — a registration declares its variables once, at the registration
  level**, and each provided instrument is a name, a default format, and optionally a default label,
  `fills` and its options. A provider's default format spells its own variables with its namespace.
  An extension's variables are fixed by its first accepted registration; a later registration that
  carries `variables` is refused whole. A provider variable or form name a format cannot spell is
  refused at registration. taiknr's current registration is refused, and Joel chose *"B for 1."*:
  its move is a separate card, and until it ships its rows show placeholders (`owner-rulings.md`
  Q1; M13, M14, M16).
- **A provider's numeric reading has three outcomes.** A value returned that is not a finite number,
  `null` or `undefined` draws 0: the track is empty, the state is chosen at 0, the instrument keeps
  its label and text, and one fault is recorded. A call that throws leaves the bar unknown, and the
  instrument blanks only when the format of the state in force draws that bar. A `then` getter that
  throws still escapes to the outer boundary. A returned `null`/`undefined` with a known text draws
  0 and records no fault (M1).
- **A provider's fault names the extension and the variable.** A throw, a wrong type, a promise or a
  bad colour is recorded once per session for each extension, variable and kind; the instruments
  that name the variable blank or degrade without a warning each. A fault table in the design gives
  each new refusal's scope, kind, sentence, channel and dedupe (M12).
- **An instrument naming a provider's variable is held, not refused, while the provider is
  absent.** The check runs once the document and every registration it depends on are in hand. A
  fault refuses that instrument alone; its rows render `blank` with one warning. An unregistered
  provider's instrument recovers when the provider registers, before or after startup. A refused
  registration follows the same case (M11).
- **The registration channel stays `jefferson:registration`.** A key Jefferson never knew is still
  ignored; a retired declaration member (one of the members `instrument-registration`'s “Jefferson
  reads both messages tolerantly” lists) is refused with one warning naming the instrument and the
  member. ADR 0017's new-channel sentence is amended (M15).
- **An instrument naming a provider's variable runs inside the provider boundary**, whichever
  instrument it is and whoever registered it (S8, T4).
- **An extension name the format language cannot spell is refused at registration** with one
  warning, and the sample provider is renamed to carry a name a format can write. A compile-time
  check sits beside the runtime refusal in the published types (S11, T14; M31).
- **The foreground belongs to the variable.** `$thinking` takes the level's colour in any
  instrument, and a colour written in the format still wins; the same goes for `$notice`'s warning
  colour (M22).
- **What this change deliberately does not do:** define an instrument in the document (part 2); add
  `$timed(name, seconds)`, so `$notice` cannot be shown by another instrument here (part 2); move
  taiknr (`owner-rulings.md` Q1(b)); give a provider's variable a change for a timed piece to count
  from (S10, the 2026-11-16 follow-up, left open); add session data (S12); build the spinner card's
  `$working`; revise the 2026-11-25 provider opt-in to `thresholds`/`fill`; report refusals from
  `/jefferson` (M37); and memoise a shared provider variable across instruments (M34).

## Capabilities

### New Capabilities

None. The variable model lands where its behaviour already lives: in `statusline`, which owns the
format language, the variables a format substitutes, and every instrument a row can place; in
`instrument-registration`, which owns what a provider declares; and in `extension-source-layout`,
which owns where the shared set's source files live. No capability has a purpose that this change
cannot express in those three.

### Modified Capabilities

- `statusline`: the shared variable set and its namespacing; the nine renames in each instrument's
  requirement; instruments holding no variables; `$bar(x)` and the clamped number it draws;
  thresholds on any instrument whose formats draw a bar; forms and colour on the variable; an
  instrument's options following its parsed formats; and, for one release, `$notice` nameable only
  by the `notice` instrument.
- `instrument-registration`: variables declared once for the registration and read over the
  provider's own fields; a declaration of a name, a default format and its options, keeping an
  optional default label and `fills`; a default format's namespaced spelling; an unspellable
  extension name refused; an unspellable variable or form name refused; a second registration
  carrying variables refused; the provider's numeric-reading outcomes; the provider boundary
  reaching any instrument that names a provider's variable; a provider variable's fault reported once
  for the variable; the tolerance rule amended for each retired member.
- `extension-source-layout`: the shared set's new source home; the bar's own file re-based on
  `$bar(name)`; and the grouping rule for any new home the design's O1 answer adds.

## Impact

- **Source**, by the homes `ARCHITECTURE.md` states: the shared variables in `components/variables/`
  (design D2, O1's answer), with `components/instruments/` keeping one declaration per instrument;
  `format.ts`'s name grammar, `$bar` parsing and unknown-name rejection; `configuration.ts`'s
  document read, the option-before-parse order and D20's refusal; `thresholds.ts` and the bar's
  reading; `instrument-binding.ts`'s seam and provider boundary; `registration.ts`,
  `registration-listener.ts` and `instrument-contract.ts`'s registration shape; `shipped.ts` and one
  file per instrument; and `components/visuals/bar.ts`'s clamp.
- **Tests**: `format.test.ts`, `width-plan.test.ts`, `row-renderer.test.ts` and `registration.test.ts`,
  plus the instrument, configuration, threshold and notice suites, the export-surface pin and the
  sample provider fixture. Two helpers encode today's assumptions and change with the model:
  `tests/configuration-source.ts` (its registry accept call) and `tests/shipped-instrument.ts` (a
  lookup that finds only shipped instruments).
- **Docs**: `ARCHITECTURE.md`, `docs/instruments.md` (the variable table), `docs/configuration.md`
  (the `$bar` and threshold examples), `docs/formats.md`, the extension-author guide
  (`docs/extension-authors.md`), `docs/notices.md` (the `$tokens` note) and `AGENTS.md`; ADRs 0010,
  0012, 0017, 0019, 0020, 0021 and 0022 need amending or superseding, and the data, variables and
  instruments model wants a new ADR (`michael-orientation.md` O11). Documents never block this
  feature.
- **Migration**: the design's Migration Plan states the order — #26's live check, merge and archive;
  the rebase; the re-diff gate on every MODIFIED block; this change's verify; Joel's live check; the
  merge. Joel's `~/.pi/agent/pi-jefferson.json` is rewritten as a step only he observes, with a copy
  kept first. The revert set is the design's Migration Plan's.
- **Outside this repository**: taiknr's registration (a separate card, Q1(b)), and Joel's own
  `~/.pi/agent/pi-jefferson.json`, rewritten during his live check.
- **Baseline**: this branch at the split commit, `352cd5e`. The branch starts from `bar-thresholds`
  (PR #26, approved, unmerged) and rebases after it merges, absorbing anything Joel's live check of
  #26 changes.

## Open Questions

These are what the design still decides. Each item names the ruling that settled the rest, so the
delta specs state only what the rulings and the settled items decide. O4 and O9 belong to part 2.

- **O1** Where Jefferson's shared variables live in source, and how `format.ts` reads a set of
  variables rather than a declaration, inside the import rules. Settled in part by M20: the set is
  passed in, never referenced by a declaration, and only its type lives in a file `format.ts` may
  import. The source home is still the design's, and it carries an `extension-source-layout` delta.
- **O2** A variable's shape (text, forms, foreground, numeric reading, a boolean, a composed set)
  and the contract that changes with it. Settled in part by M2, M19 and M22: the numeric reading, the
  17-name table's number column and the foreground's ownership.
- **O3** What a provider's default format may name. Settled in part by M11 and M16: a provided
  instrument's default format spells its own variables with its namespace and may name the earlier
  variables a later registration leaves in place.
- **O5** One bar variable per instrument across all its states. Settled by M6.
- **O6** Options that come from what the formats name, and the order of the option check and the
  parse. Settled by M7: parse the formats before checking the keys.
- **O7** The scope and sentence of a provider variable's fault. Settled by M12: once per extension,
  variable and kind, naming both.
- **O8** How the delayed provider check is triggered. Settled in part by M11: the check runs when
  both the document and the registration are in hand, whichever arrives second. The design names the
  trigger.
- **O10** One home for the seventeen shared names: `statusline`, "Jefferson's variables are the bare
  names". Settled by M19, with a column for the number.
- **O11** The ADRs to amend or supersede, and the new ADR for the data, variables and instruments
  model — in part: this part writes three new ADRs and amends two. Settled in part by M15 (ADR
  0017) and M29 (ADR 0021); the model ADR's custom-name note (M35) belongs to part 2's definitions.
  The design's contract section pins the typed `Registration` and `ProvidedDeclaration` shapes
  (M16, M36).
