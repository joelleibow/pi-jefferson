# Proposal

<!-- Part 2 of two. On 2026-11-30 Joel split `custom-instruments` (*"split it as you see fit. See each
     split through to completion"*), and Michael's plan
     `.pi/marbleization/custom-instruments/split-plan.md` decided the cut. **This change assumes
     `shared-variables` (part 1)**, which merges first: the shared variable set, the namespaced names,
     `$bar(name)` and its closures, the options that follow the parsed formats, the new provider
     contract, the provider lifecycle, and part 1's D20 refusing `$notice` outside the `notice`
     instrument. Every decision number below is the whole change's, so D1–D9, D12, D13, D15, D16 and
     D19 are part 1's design's, as is the shared set this part builds on. -->

## Why

Part 1 made the session's data one shared, namespaced set of variables and gave providers a contract
that declares its variables once. What is still missing is the thing Joel's card asked for
(2026-11-07): a user cannot compose an instrument of their own, because the only instruments that
exist are the ones Jefferson ships and the ones an extension registers. His goal (2026-11-30):
*"allow variable usage across instruments so folks can build custom instruments"*.

This part makes the set usable from the document — `llm` as `$model via|dim $provider 🤔
$thinking|capitalize` — and finishes the notice's move onto the format language, so any instrument can
show the notice and only that piece hides. Part 1's D20 refusal exists only until `$timed` does; this
part retires it.

## What Changes

- **A document defines custom instruments.** An `instruments` entry under a bare name no shipped
  instrument has, writing a `format`, is an instrument any row of that document may place. Joel's card
  example — `llm` as `$model via|dim $provider 🤔 $thinking|capitalize` — is the acceptance case. A
  row's key and the block both read the document's own definitions before the registry, and a
  definition MUST NOT outlive the read that carried it (M21). A custom instrument takes the options a
  shipped one takes and is held, contained and refused alone as a shipped one naming a provider's
  variable is (M7, M11, M30).
- **A visual shows a piece for a number of seconds, then hides it.** `$timed(name, seconds)` acts like
  `$bar(name)`: it names the variable it shows — any of Jefferson's variables; an extension's is
  refused until a provider's variable carries a change to count from (the 2026-11-16 follow-up) — and
  it takes a whole number of seconds from 1 to 60. Unlike the bar, it takes the chain its variable
  takes, so `$timed(notice, 8)|accent` colours the notice. When the time runs out, or while its
  variable is unknown, only that piece renders nothing: the rest of the format and the instrument's
  label stay, so `$model $timed(notice, 8)` keeps showing the model, and a format whose only content is
  that piece renders no label either. **BREAKING —** `seconds` leaves the `notice` instrument, whose
  default format becomes `$timed(notice, 10)` and keeps today's default of 10 seconds. Joel: *"only
  that piece renders nothing; the rest of the format, and the label, stay"* (`owner-rulings.md`,
  2026-11-30).
- **The notice's gate follows the parsed formats, not an instrument's name.** The feed subscribes to
  the notice events while some placed instrument's formats can name `$notice` — from the moment one is
  bound until the feed's release — and a late bind opens it. With no such format it subscribes to
  nothing, scans no entries and takes no visible time. Part 1's D20, which refused `$notice` anywhere
  but `notice`, is retired: `$timed` is what makes another instrument's notice honest (M3).
- **Every reading carries the instant its value last changed, and one repaint hides a timed piece.**
  `seconds` no longer reaches the store from a declaration. The store holds each reading's last-change
  instant, hands it out beside each sample's `sampledAt`, and never hides a datum; the timed visual is
  the one place a piece is judged showing; the store requests exactly one repaint at the earliest
  instant a showing piece's time runs out, re-arms for the time left when its callback fires early, and
  never polls (M3; Joel's 2026-11-30 answer).
- **A name a document defines today may be an instrument Jefferson ships later, and the shipped name
  wins.** Recorded in the model ADR, as accepted rather than designed away (M35); the `statusline`
  scenario “A name a shipped instrument has” already pins which one wins.
- **What this change deliberately does not do:** re-do anything part 1 settles; move taiknr
  (`owner-rulings.md` Q1(b)); give a provider's variable a change for `$timed` to count from, so a
  format may not time one (S10, the 2026-11-16 follow-up, left open); add session data (S12); build the
  spinner card's `$working`; revise the 2026-11-25 provider opt-in to `thresholds`/`fill` (S9); report
  refusals from `/jefferson` (M37); and memoise a shared provider variable across instruments (M34).

## Capabilities

### New Capabilities

None. The behaviour lands where it already lives: `statusline` owns the format language, the variables
a format substitutes, and every instrument a row can place; `session-data-store` owns the notice path
and the clock; and `extension-source-layout` owns where the timed visual's source file sits.

### Modified Capabilities

- `statusline`: a document's custom instrument, its full name and its resolution; `$timed(name,
  seconds)` and the hidden piece's rules; a notice's visible time in the format rather than an option;
  and the retirement of part 1's `$notice`-only rule.
- `session-data-store`: the notice path running while some placed format can name `$notice`; each datum
  carrying the instant its value last changed, in place of a stored shown-until instant; and the one
  repaint at the instant a shown piece's time runs out.
- `extension-source-layout`: the bar's own file re-based on part 1's text, and the imports rule restated
  for a shipped instrument's file.

## Impact

- **Source**, over part 1's tree: `configuration.ts`'s definitions, the option-before-parse order it
  already has, the parsed-format notice gate, `expireAt` and `noticeNamed`; `format.ts`'s `$timed`
  grammar, the hidden piece's edges and the expiries a resolution returns; `components/visuals/timed.ts`;
  `instrument-binding.ts`'s label count and its expiries; `footer-setup.ts`'s one commit point;
  `startup.ts`'s late-bound members and its namespace warning; `data/session-data-store.ts`'s instants,
  `expireAt` and `rendered`; `data/session-data-feed.ts`'s gate and `openNotice`; and
  `components/instruments/notice.ts`'s default format.
- **Tests**: the timed visual's, the store's, the feed's and the new footer-setup suite, the
  configuration suite's definition and gate cases, and the export pin.
- **Docs**: `docs/notices.md` (`seconds` to `$timed`), `$timed` in `docs/formats.md`, definitions in
  `docs/configuration.md`, `AGENTS.md` step 6, and `ARCHITECTURE.md`'s Startup, Data feed and Store
  paragraphs and the timed visual. Documents never block this feature.
- **Migration**: this part runs after part 1 archives. Its own order — rebase, re-derive citations, the
  re-diff gate on its blocks over part 1's text, readiness review, build, validate, Joel's live check,
  merge, docs pass, archive — is the design's Migration Plan. At Joel's live check `seconds: 8` becomes
  `"format": "$timed(notice, 8)"`, and he builds `llm`.
- **Baseline**: part 1's code, after `shared-variables` merges.

## Open Questions

O1–O3, O5–O8 and O10 are part 1's, and its design decides them.

- **O4** `$notice` on any instrument. Settled by `owner-rulings.md` and
  `michael-council-rulings.md`: `formats` belongs to any instrument whose formats name a composed
  variable (M5); the notice path runs while some placed format can name `$notice` (M3); and `seconds`
  becomes the number in a format's `$timed(...)` (Joel's answer). Still open: how the instant a
  rendered piece's seconds run out reaches the timer that requests the one repaint. The design decides
  that mechanism; the delta specs state only the repaint and the absence of polling.
- **O9** A custom instrument's full-name spelling in a row, and resolving the read's own definitions
  before the registry. Settled by M21: `jefferson.custom.<name>`, either spelling in a row, and the
  read builds its definitions before anything resolves.
- **O11** The ADRs this part writes — in part: a document defines instruments, which carries M35's
  collision note, and the timed visual, which supersedes ADR 0013. D20 gets no ADR, because it does not
  outlive this part (`AGENTS.md`, “Where decisions live”).
