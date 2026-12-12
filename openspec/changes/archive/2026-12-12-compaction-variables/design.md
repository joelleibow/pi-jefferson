# Design

## Context

Jefferson has no compaction reading today. It reads context usage once per render sample through `readUsage` (`ctx.getContextUsage()`) and holds the tokens, window and percent in the store (`research-eleanor.md`, "Data path"). No file under `extensions/` calls `pi.getSettings()` or any other settings API (`research-eleanor.md`, "Settings and model"). Jefferson uses compaction in three places: the notice's `compaction` kind, the cache-stats walk's reset at a compaction entry (`data/cache-stats.ts`:105), and the entry scan's usage totals, which add a compaction entry's usage (`session-data-store.ts`:176-182) (`research-eleanor.md`, "Compaction and feed behavior").

pi supplies three pieces this change needs.

- `pi.getSettings()` returns a deep clone of the merged global and project settings, unresolved (`research-chidi.md` Q1; `settings-manager.js`:342 in 1.9.1).
- `SettingsManager` is a root export with `static inMemory(settings)` and the public `getCompactionSettings(model)` that pi's own trigger calls (`research-chidi.md` Q1; `michael-orientation.md` T3; `agent-session.js`:2538-2539 in 1.9.1).
- The trigger is `shouldCompact`: a falsy `enabled` means no compaction, otherwise the check is `contextTokens > window - reserveTokens` (`research-chidi.md` Q3; `compaction.js`:173-177).

The limit's two halves follow different keys. The reserve follows the selected model's `provider/id` key through its override, then the setting, then 16384. The window is the one `getContextUsage()` reports, which is the model's own `contextWindow` in the ordinary case (`research-chidi.md` Q3, Q6; `michael-orientation.md` T10). The count of compactions is a branch fact: `getBranch()` walks from the leaf up to the root, and `getEntries()` returns the whole session across branches (`research-chidi.md` Q5).

Four constraints shape the approach. The store's living contract holds: "A read is synchronous and total", "Unknown is a distinguished value", "Freshness never exceeds the host's delivery", and "Expensive derivations are bounded and invalidated by name". The change adds no host subscription. The peer range is `*` against a `^1.4.0` dev dependency. And it ships in one release with `format-arithmetic` (`owner-rulings.md` R6; `michael-orientation.md` B6, B20). The motivation is `proposal.md`'s.

The terms are the repository's. `ARCHITECTURE.md`'s "The parts" gives the path a datum takes, from the feed to the store's readings, then to a variable, then to an instrument's format, then to a row. `AGENTS.md`'s "Words" gives row and instrument. The statusline spec's "Only a variable the format names can blank an instrument" gives blanking. The session-data-store spec's "A timed datum carries the instant its value last changed" gives the instant `$timed(...)` counts from.

## Goals / Non-Goals

**Goals:**

- Publish `$compactionLimit` and `$compactions` in the shared set under the `Context` heading, each with a number and a one-line meaning, so `$calc(contextTokens / compactionLimit * 100)` and `$bar(...)` measure context against the point pi compacts at (R2, R5).
- Derive the limit through pi's own resolution, keyed so a render that changes nothing costs one settings read and no derivation (CR-3).
- Count the current branch's compactions from the host's branch walk, on the same key as the entry scan (CAT-3, O3).
- Keep every existing behaviour: no new instrument, no changed default, no new subscription, no fault threaded, and no warning from Jefferson (S5, B20; ruling 10).
- Record why Jefferson reaches pi's resolution instead of copying it, and teach the docs what the two names read (S11, C7).

**Non-Goals:**

- Everything `proposal.md` lists under "Not in this change": the reserve, keep-recent, an enabled flag, the compaction's reason, its `tokensBefore`, its cost, a last-compaction time, and any pre-calculated percentage.
- A ninth heading or a second painting colour, a second host read per key, or a fault threaded to the notice ledger.
- Any change to taiknr, the provider contract, `$contextPercent`/`$contextWindow`, the `$calc` grammar, `number-format.ts`'s pinned strings, or the four existing copied-rule pins.

## Module & File Placement

### Created

| Action | Path | Single responsibility |
| --- | --- | --- |
| create | `extensions/jefferson/data/compaction-limit.ts` | Turn pi's `compaction` settings, the selected model's provider and id, and the reported window into the limit or unknown: pi's `getCompactionSettings` resolution under the one narrow catch, then pi's trigger arithmetic with its `shortcut:` comment. It exports `compactionLimitOf` and the types `SelectedModel` and `CompactionLimitOf`. |
| create | `extensions/jefferson/components/variables/compaction.ts` | The two names: each one's text, number, last-change instant, `Context` heading and one-line meaning. |
| create | `docs/adr/0040-jefferson-reaches-pi-s-compaction-resolution.md` | The record of why Jefferson reaches pi's resolution rather than copying it, why Jefferson never keeps a second one, the two pi methods a pin bump re-checks, and why the trigger's arithmetic is copied rather than called (Alternatives weighed). |

**Why `data/compaction-limit.ts` cannot live in an existing module.** The feed wires host events, readers and the release; it holds no rule. The store holds data and imports no host value: its header says the feed supplies readers, never a host handle (`session-data-store.ts`:2), and the catch has to run against pi's real resolver in a test, which needs the host package imported somewhere. A variable file reads the store and never host state (`AGENTS.md`, "Adding an instrument", step 3), so the resolution cannot live in `components/variables/`. The new file is the one place that changes when pi moves this rule on a pin bump, and `data/` may import a host package (`ARCHITECTURE.md`:68; its "Import direction").

**Why `components/variables/compaction.ts` is its own datum file.** `AGENTS.md` step 1 puts one datum group in one file under `components/variables/`, and `shipped.ts` spreads each file into the shared set. The two names are one group: both describe pi's compaction, both sit under `Context`, and one file gives `shipped.ts` one import instead of two. Two alternatives lost. `context.ts` owns the window the limit subtracts from, but it would then hold a host resolution and a copied rule inside the context group. `branch.ts` holds the git branch's name under the `Workspace` heading and walks nothing, while the count is a fact about the session branch's compactions, so it belongs with the limit in the compaction group.

**Why the ADR is a new file.** S11 asks for a record of a decision that outlives this change: Jefferson reads pi's compaction settings through pi's own resolver, and keeps no second resolution. `docs/adr/` is where this repository keeps reasons that outlive a change (`AGENTS.md`, "Where decisions live"), and `0040` is free after `0039-a-format-calculates.md`.

### Changed

| Action | Path | What changes |
| --- | --- | --- |
| modify | `extensions/jefferson/data/session-data-store.ts` | Two required `Readings` members and their instant names; `pulled` gains `compactionLimit` and `compactions` (`:237-248`); the per-sample settings read and the keyed derivation; `Scan` (`:139`) gains `compactions`, counted from `readBranch()` in the scan block, and its docstring (`:138`) names the branch read beside the entries read; the released sample's guard and literal; `dispose()`; the two required options `readCompactionSettings` and `compactionLimitOf` and the held derivation record (the seam in "The reading"). `turnEnded` is not edited: its deep compare covers a datum the scan gains (`:452-454`). |
| modify | `extensions/jefferson/data/session-data-feed.ts` | Passes `readCompactionSettings: () => pi.getSettings().compaction` and `compactionLimitOf` from `./compaction-limit.ts` at the store's creation (`:52`). |
| modify | `extensions/jefferson/components/variables/compact-count.ts` | The negative branch, first in the function. |
| modify | `extensions/jefferson/shipped.ts` | Imports `compactionVariables` from `./components/variables/compaction.ts` and spreads it into `variables` directly after `...contextVariables`, so the declaration order mirrors the `Context` heading the reference draws. |
| modify | `tests/session-harness.ts` | `branchEntries`, `settings`, `reads.branch`, `reads.settings`. |
| modify | `tests/session-data-feed.test.ts` | `fakePi.getSettings` over settings a case holds, `fakeContext`'s context usage a case holds, and the cases that reach pi's real resolution through the faked `pi.getSettings()` boundary, the feed's reader and the store: the limit's unknown cases (2) and (3) and its known inputs as "When the limit is unknown" names them, the override the selected model keys, and a model selection. They sit here rather than in the store's file because a store case would import `data/compaction-limit.ts`, which the base lacks, so the whole file would fail at load instead of each case at its assertion. |
| modify | `tests/session-data-store.test.ts` | The derivation key, the count's key, release and the empty session, three store-creation sites to fill, a test that `compactionLimit` and `compactions` are instant names, in the idiom at `:403-407`, and the limit's instant across "Usage that returns at an unchanged key"; and the key-order test "Sites the change makes false" names. |
| modify | `tests/configuration.test.ts` | The rendered texts, the negative and zero cases, the blank instrument and its neighbour, in the pattern of `:708`; and the instant list "Sites the change makes false" names; the count's timed cases; the unrounded limit; and the A45 pin. |
| modify | `tests/registration.test.ts` | The two names join A8's name lists, as "Sites the change makes false" says. |
| modify | `tests/notice.test.ts` | A new test for the negative counts, beside the pinned compact-count table. |
| modify | `tests/instrument.test.ts` | Its store-creation site, and the shipped-instrument assertion that neither name is used. |
| modify | `tests/jefferson.test.ts` | Two rows join the export-pin test (`:794`): `../extensions/jefferson/data/compaction-limit.ts` with `["compactionLimitOf"]` and `../extensions/jefferson/components/variables/compaction.ts` with `["compactionVariables"]`. Three harness cases join it: C1's branch count; RDY-10's refused setting with its control; and the case for "No subscription for the count", which first asserts that its document is accepted, its instrument rendering `0`, and then that the feed holds the subscriptions it holds when no format names the count, as "a document naming only the counts and the re-billing takes no message_end subscription" (`:997`) does, so the case is red at the base, where the document is refused, rather than green because nothing names the count. |
| modify | `tests/reference-content.test.ts` | The datum-file-by-heading list, and two cases: both names under `Context` in that heading's colour with the eight headings unchanged, and each name's heading and one-line meaning. |
| modify | `tests/row-renderer.test.ts`, `tests/footer-setup.test.ts` | The new required store options at each store-creation site. |
| modify | `docs/instruments.md` | The shared-variables rows, the blanking reasons with the window remedy where a window still reads, the reserve sentence, and the post-compaction state, as C7 details. |
| modify | `docs/notices.md` | The read half of "never reads or writes", and the stale `showCacheMissNotices` name, as C7 details. |
| modify | `ARCHITECTURE.md` | Four edits. (1) The tree's `data/` line names pi's compaction limit beside the session data. (2) The Data feed paragraph says the feed hands the store a compaction-settings reader, `() => pi.getSettings().compaction`, and pi's resolution, `compactionLimitOf`. (3) The Store paragraph's datum list gains the compaction limit and the branch's compaction count, and its "Injected readers sample context usage and the statuses each render" gains pi's compaction settings. (4) The Store paragraph's "One read serves two walks … No datum is derived from a second read under another key, so no two of them can disagree." is restated: the entries read serves the two walks; the branch is read under the same `(sessionId, leafId)` key in the same sample, so the count agrees with the scan's datums; and the limit is derived under its own key (the compaction settings, the selected model and the window) and takes its window from the same usage read the context names do, so it agrees with `$contextWindow` in every sample. |
| modify | `AGENTS.md` | The counts in "pi's rules, copied", and the new copy's clause, as C7 details. |
| none | `README.md` | No change: it lists no variable name and links to `docs/instruments.md`, which is where the two names appear. |

### Sites the change makes false

- `tests/session-harness.ts`: the two options and the two counters C1 and C2 answer for.
- The seven `createSessionDataStore(` sites a required option refuses: `session-data-feed.ts`:52; `session-data-store.test.ts`:70, `:137`, `:817`; `row-renderer.test.ts`:549; `footer-setup.test.ts`:29; `instrument.test.ts`:432.
- Every `Readings` literal, in about ten files: the set `rg cacheRebilling` finds (`michael-orientation.md` T14). Each takes the two new required members by path, not by a count kept here.
- Three tests that pin a list of names, which no typecheck refuses: `tests/registration.test.ts`'s "A8 startup posts Jefferson's payload, the shared set beside the declarations" (`:3109`), whose `names` and `numbered` lists each gain `compactionLimit` and `compactions`, because both hand out a number ("The texts"); `tests/configuration.test.ts`'s "each of Jefferson's variables counts from the instant of the reading it shows" (`:2329`), whose `named` list gains `["compactionLimit", at("compactionLimit")]` and `["compactions", at("compactions")]`; and `tests/session-data-store.test.ts`'s "the seeded datums, every instant and the render's instant, in order, and no notice" (`:159`), whose key list gains the two names at the place O1 gives. Each edit only adds the two names: it is what O1 and C8 make true, not an expectation reshaped to pass.
- `session-data-store.ts`: the datum sites C8 names, and `Scan`'s docstring (`:138`), as the `session-data-store.ts` row says.
- `tests/jefferson.test.ts`'s export-pin test (`:794`), which fails until the two new files have rows; `GROUPED` in `tests/reference-content.test.ts` (`:98`), which lists the datum files by heading.
- `tests/reference-view.test.ts`'s 'redgreen look-D9' (`:2998`), whose title and comment call `$uncachedTokens`'s meaning the longest shipped one; `$compactionLimit`'s becomes the longest, so both are reworded to claim no ranking, and no assertion moves.
- `AGENTS.md`'s three counts and `docs/notices.md`'s two sentences, as C7 details; `ARCHITECTURE.md`'s `data/` line, Data feed paragraph and Store paragraph, its "No datum is derived from a second read under another key" sentence included, as the `ARCHITECTURE.md` row details.

## Council Obligations

| ID | Design answer | Evidence |
| --- | --- | --- |
| C1 | The seam is in `tests/session-harness.ts`: `SessionOptions.branchEntries` defaults to the session's entries, the session-manager fake's `getBranch` returns `host.branchEntries ?? host.entries`, and each call counts in `reads.branch`. The store reaches it through the reader the feed already supplies (`readBranch`, `session-data-feed.ts`:68), which the store already holds (`session-data-store.ts`:205, `:224`), and never through a new host call. A harness test sets entries `[a,b,c]` with `branchEntries` `[a,b]` and asserts the count is 2 where the session holds 3, so an implementation that counted `getEntries()` fails. | Ruling 7's seam ran in a copy: the probe read 3 and 2, `tsc` passed, and 1317 of 1317 tests passed. |
| C2 | The seam is `SessionOptions.settings`, default `{}`, which the fake `pi.getSettings()` returns as a clone of the current session's settings, counted in `reads.settings`, typed `ReturnType<ExtensionAPI["getSettings"]>`. The store's two new options are required, so typecheck refuses the seven `createSessionDataStore(` sites until each passes its readers, and the feed's tests reach the real resolver end to end through the faked `pi` boundary, as the `tests/session-data-feed.test.ts` row says. | Ruling 7: with the root `Settings` type `tsc` failed with TS2305 and with the `ReturnType` form it passed, with 1317 of 1317 tests green. The seven sites are listed under "Sites the change makes false". |
| C4 | The call is `getCompactionSettings(model)` on `SettingsManager.inMemory(compaction === undefined ? {} : { compaction })`, where `compaction` is what the feed's reader took from `pi.getSettings()` (the seam in "The reading"): the resolution pi's own trigger makes, given only the keyed input, which measured identical to `inMemory(fullSettings)`. `model` is the selected model's provider and id, the store's own held values, or `undefined` when the store holds no model, which is what pi passes when it has none. `docs/adr/0040-jefferson-reaches-pi-s-compaction-resolution.md` records why the resolution is reached rather than copied: a copy would duplicate pi's validation, drift at a pin bump, and speak for a trigger pi never applies, and a second `SettingsManager.create` would read the files and miss a `/settings` toggle. | Orientation T3 and S11; `research-chidi.md` Q1 (the resolver matched the live manager on 1.4.0 and 1.9.1 for four model keys; `model` arrived in 0.86.0, and 0.74.0 and 0.80.1 take none); CR-3's equivalence probe. |
| CR-3 | The key has four parts, each compared with `===` against the last derivation's: `JSON.stringify(compaction)`, which is `undefined` when pi holds no `compaction`; the selected model's provider; its id; and the window the sample read. `getSettings()` returns a fresh clone on every call, so reference equality would never hit. Equal clones stringify equal (measured). A value that differs only in key order, as `/settings` produces by adding `enabled` at the end, costs one extra derivation and never a stale read, because pi's resolution reads the same fields from both. The feed injects `compactionLimitOf` as it already injects `cacheReadRate` (`session-data-feed.ts`:48-49 and `:71`), so the store imports no host value and a test counts calls at the seam instead of spying on internals. The settings are read every sample; the derivation runs only when the key moves. | 4.92 µs keyed against 19.35 µs unkeyed per sample, with 19,999 key hits in 20,000; `inMemory({compaction})` resolved identically to the full settings on both versions; the `cacheReadRate` precedent and the store header's "readers, never a host handle". |
| C6 | The catch is the one "The reading" describes, so a wiring fault or a fake without `getSettings` throws in a test instead of reading unknown. The import is by name, with no guard, no feature check, no fifth unknown case and no peer change. The Migration Plan's "The pi floor and the residual" classifies every published pi. | Ruling 6's measured API presence across ten releases; pi `docs/packages.md`:112 for the `*` range; `ARCHITECTURE.md`:68 for the host import in `data/`; workspace `AGENTS.md`, "Strict and loud at contract boundaries". |
| C7 | One docs task. `docs/instruments.md`'s "## The shared variables" gains the two rows beside `$contextTokens` and `$contextWindow`, plus a note naming the three pi-owned reasons the limit is blank (no context usage, automatic compaction off, a setting pi refuses). For automatic compaction off and a refused setting, the remedy is a window instrument beside it. With no context usage, the window and every other context name blank too, and `$compactions` is the reading that still moves. One sentence says a reserve at or above the window makes pi compact at every check, so a ratio against the limit means nothing there. A second names the post-compaction state, where the ratio reads `?` until the next response. The same pass narrows `docs/notices.md`:22 to "never writes", replaces `:24`'s stale `showCacheMissNotices` with pi 1.6.1's `notices.*` names, and moves `AGENTS.md`'s counts with the new copy's clause. No fault is threaded to the ledger. | B19, because documentation never blocks; rulings 3, 12 and 13; orientation T13; `research-chidi.md`'s changelog table (1.6.1); C7's docs inventory. |
| C8 | `INSTANT_NAMES` (`session-data-store.ts`:62-69) gains `compactionLimit` and `compactions`. The per-sample pulled block reads the settings and derives the limit; `sample()`'s released branch (its guard at `:282`, which the change extends to test `readBranch` and the two new options, and the literal at `:284-290`) writes both new members as `undefined`, and `dispose()` (`:456-471`) drops the two new options and the held derivation; `pulled` (`:237-248`) gains `compactionLimit` and `compactions`; `turnEnded` (`:444-455`) is not edited: its `isDeepStrictEqual` over the scan's datums (`:452-454`) compares the count by value once `Scan` holds it. Each of the two takes its instant from the sample whose reading first differs from `pulled`'s copy, unknown included, and never from the derivation record (the seam in "The reading"). Each variable's `changedAt` reads its own instant. The limit refreshes only at a render: a turn boundary never repaints for it, and only the existing `model_select` repaint does. | Those sites, named by symbol. `tests/session-data-store.test.ts`:403-407 asserts instant names by inclusion, the idiom the new names' test follows. `tests/jefferson.test.ts`:820 pins the store file's export keys, which this change leaves as they are. Ruling 14. |
| STRUCT-02 | The standalone provenance requirement is gone. One clause in "The reserve is the one pi resolves" names the trigger as a copy of pi's `shouldCompact`, with pi's file, lines and version, and carries no scenario. The code side is one `shortcut:` comment in `data/compaction-limit.ts`, and Module & File Placement's Created table names that file. | Ruling 12; `AGENTS.md`, "pi's rules, copied"; the living precedent "A cache miss is the miss pi's own rule names". |
| RDY-7 | The provenance is checked by review, not by a test: `tasks.md` carries one check where the reviewer reads the `shortcut:` comment and matches it to pi 1.4.0's `shouldCompact`. No scenario and no grep assertion exists, so nothing under `tests/` depends on a comment. | Ruling 12 (the reviewer observes the comment); `rg shortcut:` finds the existing comments and no test greps for them. |
| RDY-10 | The observable is the harness's `notified` list. While a refused setting is sampled it stays empty, and a control in the same test file makes a document fault, a format naming an undeclared variable, reach `ctx.ui.notify`, so the assertion can fail. Task 2.7 carries that control beside `RG:A52`; it is green at the base and after, so it is a control and not a red/green proof, and 3.1 re-runs it with the pins. | Ruling 15's probe produced exactly one `notified` entry for a document naming an undeclared `$compactionLimit`, so the control path is live. |
| O1 | The resolution and the copy live in a new `data/compaction-limit.ts`, injected by the feed; the store holds no host value. `Readings` gains `compactionLimit` and `compactions`, each a number or `undefined`, both required. `Readings` declares them directly after `cacheRebilling`, and `sample()`'s returned literal and its released literal write them directly after `cacheRebilling`, so `Object.keys(sample())` lists them between `cacheRebilling` and `instants`. Every sample resolves each one: unknown is written as `undefined` the way `contextUsage` writes it, so a literal that omits either one is a typecheck error rather than a silent blank. `notice` stays the only optional member, because the store holds a notice only after one arrives. | `Readings` (`session-data-store.ts`:76-108) makes every member but `notice` required and writes unknown as `undefined`; `ARCHITECTURE.md`:68 lets `data/` import a host package; `AGENTS.md` step 3 keeps host state out of a variable. |
| O3 | The branch walk sits in the scan block that already calls `readEntries`, on the same `(sessionId, leafId)` key, so `getBranch` runs only when that key moves. The store's "one read serves both walks" comment concerns `getEntries` and stays true: the count adds a different host read, `getBranch`, not a second read of the same one. Equal `(sessionId, leafId)` means an equal branch, because pi's session manager only appends: `_appendEntry` pushes the entry and moves the leaf to its new id, and it is the only push (`session-manager.js`:845-849 in 1.9.1, :815 in 1.4.0); `branch()` moves the leaf without modifying or deleting an entry (:1196-1207); every whole-list replacement takes a new session id (:717-731, :740-743, :1317-1318, :1347-1348); and entries change in place only in load-time migration. An empty session's leaf is `null`, and the empty branch counts `0`. Its first append moves the leaf to that entry's id, and `resetLeaf()` returns it to `null`, so every transition moves the key. `ARCHITECTURE.md`'s Store paragraph is restated to match, as its Changed row says. | `session-data-feed.ts`:68 supplies `readBranch`; `session-data-store.ts`:205 and `:224` hold the reader and `:296` the comment; ruling 14. |
| O5 | The answer is the steps under `## Live Check` below, each recorded in `tasks.md` as `Joel observes`: a scratch trusted project with a model override and no `compaction.enabled`; a model switch; the `/settings` toggle with its blank and its neighbour; the scratch project's hand edit that waits for `/reload`; `/compact` with the count, the timed piece and the `?` ratio; a `/tree` move with no `$notice` placed; `/jefferson` showing both names under `Context`; and pi run under a scratch agent directory, so `~/.pi/agent/settings.json` is never written. No step edits `~/.pi/agent/pi-jefferson.json`. | Rulings 8 and 11; orientation O5 and T16; B16 and B17. |
| RDY-11 | The Migration Plan states it: additive and stateless, so reverting PR #34 rolls back both `$calc` and the compaction names together; an earlier Jefferson rejects a document that names either name, renders the default row and tells the user why; no post-merge actions. | The downgrade was measured on this branch: a document naming `$compactionLimit` rendered the default row with one notice; ADR 0032's Consequences. |
| STRUCT-01 | The negative text goes in the shared `compactCount` as its first statement, `count < 0` answering `"-" + compactCount(-count)`, beside the pinned table in `tests/notice.test.ts`. The limit gets no private formatter. A new test beside that table asserts `compactCount` alone: `-400000` writing `-400k`, `-1500` writing `-1.5k`, `-500` writing `-500`, and `0` and `-0` writing `0`. The table's rows also assert `formatTokens`, which takes no negative branch. | Ruling 4's remedy in a copy: those outputs, `-0` and `0` both writing `0`, 1317 of 1317 tests passed, and `rg compactCount(` showed only non-negative callers. |
| STRUCT-06 | Two requirements stay, one per name: the limit carries four unknown cases and an unclamped number, the count is never unknown until release and is never negative, and one requirement would mix two contracts and push the paragraph past the 500-character cap `openspec validate --strict` enforces. | `openspec validate --strict`'s cap; ADR 0032's first bullet; `openspec validate compaction-variables --strict` passes with both bodies under that cap. |

## Decisions

### The reading

The store's sample gains two calls and one derivation. It reads pi's settings through a reader the feed supplies, compares the key CR-3 names, and calls the injected resolver only when the key moves. The resolver answers the limit or `undefined`. Nothing in the sample throws on host state: in `data/compaction-limit.ts`, `SettingsManager.inMemory(...)`, built as the seam gives it, sits outside the try, because it validates nothing. Every shape measured constructs on 1.4.0 and 1.9.1 and resolves to pi's defaults: a number, a string, `null`, `true`, an array, or a `modelOverrides` that is not an object. The try holds only `getCompactionSettings(model)`, the one call that refuses a setting, and its catch answers `undefined`. `pi.getSettings()` runs in the feed's reader, outside both, and throws only on a stale context or on a host without it. The trigger arithmetic cannot throw. The usage reader already answers `undefined`, and the release drops the readers, so no read outlives its context. A wiring fault or a fake without `getSettings` fails a test loudly (C6). The two new members, their instant names and `changedAt` are O1's and C8's answers.

**The seam.** `data/compaction-limit.ts` exports one runtime value, `compactionLimitOf`, and two types:

- `SelectedModel`: `{ readonly provider: string; readonly id: string }`, the pair pi keys an override on.
- `CompactionLimitOf`: `(compaction: CompactionSettings | undefined, model: SelectedModel | undefined, window: number) => number | undefined`.

`CompactionSettings` is pi's root type export, and `ReturnType<ExtensionAPI["getSettings"]>["compaction"]` is assignable to and from `CompactionSettings | undefined` under the repository's `tsconfig.json` (measured).

`compactionLimitOf` builds `SettingsManager.inMemory(compaction === undefined ? {} : { compaction })`, because `exactOptionalPropertyTypes` refuses `{ compaction: undefined }` (TS2379, measured).

The store takes two new required options:

- `readCompactionSettings: () => CompactionSettings | undefined`, which the feed supplies as `() => pi.getSettings().compaction`;
- `compactionLimitOf: CompactionLimitOf`, which the feed passes from `data/compaction-limit.ts`.

The store imports both types with `import type`, so it holds no host value.

The store holds the last derivation as one record, `{ compaction: string | undefined; provider: Reading; model: Reading; window: number; limit: number | undefined }`. The record is `undefined` until the first derivation and after release.

The record caches the derivation. It is never what an instant is compared against. `pulled`, the store's copy of the last reading (`session-data-store.ts`:237-248), gains `compactionLimit: number | undefined` and `compactions: number | undefined`. Each sample compares its `compactionLimit` and its `compactions` with that copy by `!==`, unknown included. On a difference it stamps that name's instant at `sampledAt`, and then it stores the reading, as `pulled.context` is compared and stored (`:310-319`).

Each sample that is not released calls `readCompactionSettings()` once, after `readUsage()`. With usage known, it builds CR-3's key, taking the window from that same `readUsage()` result. When a part differs from the record's, it calls `compactionLimitOf(compaction, provider !== undefined && model !== undefined ? { provider, id: model } : undefined, window)` and replaces the record. The reading's `compactionLimit` is the record's `limit`. With usage unknown, the sample follows case (1).

The count is computed in the scan block from `readBranch()`, as the number of entries whose `type` is `"compaction"`, and held in the scan's datums as `compactions`, beside `cacheRebilling`.

**When the limit is unknown.** The limit is `undefined` in exactly four cases, each set by one input:

(1) **No context usage.** `readUsage` answers `undefined`, which pi does with no model or with a window at or below 0 (`agent-session.js`:3647-3653 in 1.9.1). The window comes only from that reading, so a missing window is this case. The sample writes `undefined` to the reading, runs no derivation, and leaves the held derivation record, both its key and its limit, untouched, so a later sample whose key matches reads the held limit without deriving. Measured in a copy: usage absent for one sample and then back at the same key read `undefined` and then `170000`, with one derivation in all, and the limit's instant moved at both of those samples.

(2) **Automatic compaction off.** The `enabled` that pi's resolution returns is falsy (`false`, `0`, `""`). `null` and an absent value resolve to on through pi's `?? true`.

(3) **A setting pi refuses.** `getCompactionSettings(model)` throws. It does so for an ordinary or selected-model `reserveTokens` or `keepRecentTokens` that is not a non-negative safe integer, and for a selected-model entry that is not an object.

(4) **Release.** The readers are dropped and no host read runs.

Every other input gives a known limit:

- an absent `compaction`, or a `compaction` or `modelOverrides` that is not an object, resolves to pi's defaults (measured on 1.4.0 and 1.9.1);
- a limit at or below 0 stays known;
- a null token count leaves the limit known.

With no model held, the resolver passes `undefined` as `model`, and pi's resolution skips the override. pi reports no usage without a model, though, so case (1) answers first.

### The texts

`$compactionLimit` hands out the limit as an unrounded number and writes it through the shared `compactCount`, so 400,000 renders `400k`, 183,616 renders `184k`, 0 renders `0`, and a negative renders a hyphen-minus before the compact magnitude: `-400k`, `-1.5k`, `-500`. While the limit is unknown the variable has no text and no number, so the instrument that names it blanks, label included, and a neighbour in the row stays. It never renders `?` and never falls back to the window (S2; ADR 0020; the statusline deltas). What a ratio or bar against the limit draws when the limit is negative or zero, or when the usage has no number, follows the living statusline requirements "A calculation with no number renders ? and draws 0" and "A bar of a value that is no number draws empty", which clamps a negative share to an empty track. The statusline delta pins each case.

`$compactions` hands out the branch's count as a whole number and writes it as digits, with no unit and no compact form, as `$totalMessages` writes one. With no compaction it writes `0`, and it is unknown only after release. `$timed(compactions, 8)` counts from the store's change stamp, so it shows after a compaction lands, at a session's first render, and on a leaf move that changes the count (ruling 8; the statusline deltas).

### The `/jefferson` reference

Both names join the existing `Context` heading with the one-line meanings this design drafts:

- `$compactionLimit`: "the context tokens above which pi compacts automatically"
- `$compactions`: "how many compactions the current branch holds"

The reference reads the shared set, so no builder, column or palette file changes, and the eight headings stay the eight. C7's docs task adds each name's row to `docs/instruments.md`'s table: `Shows` holds an example text (`184k`, `2`) and `Carries a number` reads `Yes`. The meanings stay in the reference alone (ADR 0033).

Two tests pin the set. `GROUPED` in `tests/reference-content.test.ts` (`:98`) lists the datum files by heading and checks every shipped name's group, heading and meaning; the export-pin test at `tests/jefferson.test.ts`:794 pins every shipped file and its exports. Neither counts the set: both check it name by name, so no numeric total needs updating.

### Alternatives weighed

- **Call pi's exported `shouldCompact`.** It is a root export (`index.d.ts`:6 in 1.4.0), but it answers whether a given token count compacts (`compaction.d.ts`:59), not the token count at which compaction starts, so it cannot give the limit's number. Its two-line body is copied instead, under the one `shortcut:` comment STRUCT-02 places. Lost because the limit is a number.
- **Copy pi's resolution**, as the four existing rules are copied. It would duplicate pi's validation (`research-chidi.md` Q1) and drift at a pin bump while speaking for a trigger pi never applies. Lost to C4 and the ADR.
- **A second `SettingsManager.create`**, the way one prior-art extension does it. It reads the files itself, misses a `/settings` toggle until pi saves, and validates a second time. Lost to C4.
- **A namespace import with a guard and a fifth unknown case.** `SettingsManager` is a root export of every release measured, so the guard would protect only a host that cannot resolve Jefferson's existing imports either. Lost to C6.
- **Recompute the limit on every sample.** The living "Expensive derivations are bounded and invalidated by name" forbids it, and it costs 19.35 µs against 4.92 µs. Lost to CR-3.
- **Read the limit as unknown at or below zero.** It would hide the one number that explains a reserve past the window, in the case where compaction fires at every check. Lost to ruling 3, R5 and "Unknown is a distinguished value".
- **A formatter private to the limit for negatives.** It would make two homes for compact-count text. Lost to STRUCT-01.
- **The newest compaction entry's timestamp for `$timed`.** The entry carries a wall-clock string and the store's clock is monotonic (`performance.now()`, ADR 0011), so the two instants have different origins. Lost to ruling 8.
- **Thread a fault to the notice ledger when the limit is unknown.** The narrow catch leaves no Jefferson cause, and the remaining three are pi's, which pi reports itself. Lost to C7 and B19.
- **A new heading, a new instrument, or a boolean "compaction is on" variable.** No new heading earns a ninth colour, no default changes, and a Boolean is not a number (B12, B15, S4, T11, T12). Lost to `proposal.md`, "Not in this change".
- **Count the session's entries instead of the branch's.** A compaction off the branch never shaped the context the token figures measure (`research-chidi.md` Q5; orientation S3). Lost to the store delta's "A branch's compactions".
- **One requirement for both names.** Lost to STRUCT-06.

## Risks / Trade-offs

- **A reserve at or above the window.** A 600,000-token reserve on a 200,000-token model leaves −400,000: the bar draws an empty track and `$calc(...)` writes `-25`, so the limit's own instrument is what explains the case. → The pinned scenarios at both boundaries, one sentence in `docs/instruments.md`, and a window instrument beside it.
- **A limit of exactly 0.** The limit writes `0` while the ratio writes `?`, which reads as inconsistent until the reader knows a zero divisor has no number. → The zero scenarios pin both, and the docs sentence names the state.
- **Automatic compaction off.** An instrument that names only the limit disappears with no explanation on screen. → The reason list and the remedy in `docs/instruments.md`; no fault is threaded, by C7.
- **A model that reports no window.** pi's `getContextUsage()` answers `undefined` for a window at or below 0 (`agent-session.js`:3647-3653 in 1.9.1), so the limit and every context name read unknown. Yet pi's post-run `_checkCompaction` takes `contextWindow ?? 0` with no guard (:2552), and `shouldCompact` is true at a window of 0 for any token count (measured on 1.9.1). So pi would compact after each response.

  → The limit stays unknown (case (1)), because the host states no window and Jefferson guesses none. `$compactions` still moves, and the docs say so. Whether pi reaches the check with such a model was read from source, not exercised.
- **After a compaction.** pi reports no token estimate until the next response, so the ratio writes `?` and the bar keeps an empty track. → Documented beside the example (T9), and pinned in the statusline delta.
- **A settings change pi never announces.** A `/settings` toggle shows at the next render; a hand-edited `settings.json` waits for `/reload`. → The Freshness scenarios state exactly that, and Joel observes the pi-side halves in step 3 and step 4.
- **`/tree` with no `$notice` placed.** The count updates at pi's own next draw, which nothing here requests. → Named as Joel's step 6; the count behaves like `$totalMessages` after a move.
- **A registry refresh that swaps the model object.** pi looks the model up again by the same provider and id and fires no `model_select` (`agent-session.js`:2879-2889 in 1.9.1). The store's pair, seeded at session start (`session-data-feed.ts`:54-55) and updated only by `model_select` (:75-76), stays the pair pi passes. Only the window can change, and the window is read every sample from `getContextUsage()`, so the key moves. → The next render derives the new limit; no subscription is added.
- **A pi from 0.74.0 through 0.87.1.** It lacks `getSettings`, so pi exits at the first footer render for every Jefferson user there; the Migration Plan's floor classification gives the evidence. → No guard is added (C6).
- **pi renames or removes `getCompactionSettings`.** On a pi newer than Jefferson's pin, the call throws a `TypeError` inside the try. The limit then reads unknown on every sample, and its instrument blanks as it does with automatic compaction off. Measured in a copy: with the method removed from pi's prototype, `compactionLimitOf` answered `undefined`.

  The catch is not narrowed to pi's message text. That would copy a second pi fact, and a reworded message would then throw a user's invalid setting out of `sample()`, which the living "A read is synchronous and total" forbids.

  → The call is typed against the dev dependency, so the pin bump that meets a rename fails `pnpm typecheck` (TS2339, measured). ADR 0040 names `SettingsManager.inMemory` and `getCompactionSettings` among what a pin bump re-checks.
- **Re-deriving the limit on every sample.** It would cost 19.35 µs where the keyed derivation costs 4.92 µs. → The key and the injected resolver (CR-3).
- **A negative limit through the shared formatter.** `compactCount` serves the context window, the token counts and the re-billed count, so a negative branch changes what any of them writes for a negative input. → Measured: `rg compactCount(` shows only non-negative callers, and the full run stayed green in a copy (STRUCT-01).
- **The count's extra host read.** Each leaf move adds one `getBranch()` call beside the scan's `getEntries()`. → It runs on the same key change as the scan, so a render that moved nothing costs no read at all (ruling 14).

## Migration Plan

**Delivery.** The `format-arithmetic` archive is committed on branch `format-arithmetic` first, on its own, because it is not committed yet and this change builds after it (T1). This change's commits build on that. One PR, #34, carries `$calc(...)` and the two compaction names, and the release workflow derives one bump from that PR's label, so both ship in one release. Nothing merges and nothing releases until Joel says so, and no release label is applied until then (R6, S12). Joel's live check comes before the archive (B17), and his `~/.pi/agent/pi-jefferson.json` is not edited by any step (B16).

**Rollback and downgrade.** The change is additive and holds no state. Reverting PR #34 rolls back both `$calc` and the compaction names together. An earlier Jefferson rejects a document that names either new name, renders the default row and tells the user why; it does not blank the instrument (RDY-11; ADR 0032's Consequences). No post-merge actions.

**The pi floor and the residual.** Every published `@earendil-works/pi-coding-agent` release falls in one of these classes:

- **1.4.0 and later.** Supported, because Jefferson's dev dependency is `^1.4.0`. Behaviour was verified on 1.4.0 and 1.9.1, and 1.10.0 matched by diff (`research-chidi.md`).
- **0.99.0 through 1.3.0.** Each carries `getSettings`, `SettingsManager.inMemory` and `getCompactionSettings(model)`; presence was measured on 0.99.0, 1.0.0, 1.2.0 and 1.3.0. Their behaviour is unverified, and all predate Jefferson's first commit (2026-10-31).
- **Nothing between 0.87.1 and 0.99.0.** npm's version list has no release there.
- **0.74.0 through 0.87.1.** These lack `getSettings`. Every sample reads the settings whether or not a format names either new name, so on these releases the first footer render throws for every Jefferson user, and pi exits. pi-tui 0.87.1's render loop lets a footer child's throw reach `uncaughtException` (measured with `TuiMainScreen` and `TuiAltScreen`), and pi 0.87.1's handler for it calls `process.exit(1)` (`interactive-mode.js`:3417-3442 and :3483-3484, read). These releases also lack the theme's `style` and pi-tui's `parseColor` and `backgroundAnsi`, which Jefferson already calls (`format.ts`:786 and :770; `components/reference/palette.ts`); measured in the published 0.74.0, 0.86.0 and 0.87.1 packages. All of them predate Jefferson's first commit.
- **Before 0.74.0.** No release of the package exists, and Jefferson already imports runtime values from it (`startup.ts`:7), so this change moves no floor there.

The `SettingsManager` import is by name with no guard (C6).

**The live check.** The steps are under `## Live Check` below, and each is a `tasks.md` task marked `Joel observes`.

## Live Check

Every step is one task in `tasks.md`, marked `Joel observes`. Joel's own `~/.pi/agent/pi-jefferson.json` is never edited (B16). pi runs with `--agent-dir` set to a scratch agent directory, so the `/settings` toggle's write of `compaction.enabled` (`settings-manager.js`:667 in 1.9.1) lands in that directory's own `settings.json` (`settings-manager.js`:123 in 1.10.0) and `~/.pi/agent/settings.json` is never touched. Models are chosen with Enter in `/model`, which is session-only and writes no setting (`interactive-mode.js`:4711). The selector's Ctrl+S, "set as default", is never used, because it writes `defaultProvider` and `defaultModel` and can append to `enabledModels` (`agent-session.js`:2169-2190).

1. **Set up.**
   - Make a scratch directory with `.pi/settings.json`:
     ```json
     { "compaction": { "reserveTokens": 30000, "modelOverrides": { "<provider>/<model A id>": { "reserveTokens": 50000 } } } }
     ```
     It leaves `compaction.enabled` out, because a project value would win the merge and mask the toggle (T16).
   - Make a scratch agent directory whose `settings.json` loads this checkout as a package, and link `auth.json`, `models-store.json` and `themes` into it from `~/.pi/agent`.
   - Choose models A and B, each reporting a context window of at least 128k tokens. With the scratch reserves of 50,000, 30,000 and later 40,000, the limit then stays at least 78k, so the check's few prompts never cross it: pi never compacts on its own, and step 5's count starts at `0`. Model B has no entry under `compaction.modelOverrides` in the scratch agent directory's `settings.json`, because a global per-model value beats the project's ordinary reserve.
   - Add `.pi/pi-jefferson.json`:
     ```json
     {
       "rows": [
         [{ "instrument": "limit" }, { "instrument": "window" }, { "instrument": "used" }, { "instrument": "compactions" }, { "instrument": "justCompacted" }],
         [{ "instrument": "towardCompaction" }]
       ],
       "instruments": {
         "limit": { "label": "Limit:", "format": "$compactionLimit" },
         "window": { "label": "Window:", "format": "$contextWindow" },
         "used": { "label": "Used:", "format": "$calc(contextTokens / compactionLimit * 100)" },
         "compactions": { "label": "Compactions:", "format": "$compactions" },
         "justCompacted": { "label": "", "format": "$timed(compactions, 8)" },
         "towardCompaction": { "label": "Toward compaction:", "format": "$bar(contextTokens / compactionLimit * 100)" }
       }
     }
     ```
   - Start pi there with `pi --agent-dir <scratch agent directory>` and choose `Trust (this session only)`, so pi stores no trust for the directory. Answer the same way if pi asks again.
   - Expect: at the first render, `Compactions:` reads `0` and the timed piece shows `0` for eight seconds, then renders nothing (ruling 8).
   - If `/settings` shows automatic compaction off, turn it on.

2. **Switch models.** In `/model`, select model A with Enter, then model B the same way, sending one prompt on each so that pi reports usage.
   - On A, `Limit:` reads `Window:` minus 50,000: `200k` gives `150k`.
   - On B, it reads `Window:` minus 30,000: `200k` gives `170k`.

3. **Toggle automatic compaction.** Turn it off in `/settings`.
   - By pi's next redraw, `Limit:`, `Used:` and `Toward compaction:` render nothing, labels included, while `Window:` and `Compactions:` still render.
   - Turn it back on, and all three return.

4. **Hand-edit the reserve.** On model B, change the scratch `.pi/settings.json`'s `"reserveTokens": 30000` to `40000` while pi runs.
   - `Limit:` does not move.
   - After `/reload`, it reads 10,000 lower: `170k` becomes `160k` for a `200k` window.

5. **Compact.** Exchange prompts until `/compact` has something to compact, then run it.
   - `Compactions:` goes from `0` to `1`, and the timed piece shows `1` for eight seconds.
   - `Used:` reads `?` until the next response.
   - `Toward compaction:` draws an empty track with its label.

6. **Move the leaf.** With no `$notice` placed, use `/tree` to select an entry from before step 5's compaction.
   - At pi's own redraw, `Compactions:` reads `0` and the timed piece shows `0` for eight seconds.

7. **Check the reference.** Open `/jefferson`; both names appear under `Context`.

8. **Clean up.** Quit pi, then delete the scratch directory and the scratch agent directory.

## Open Questions

- **A virtual model selection.** Under a routed model the override key follows the selected model and the window follows the physical model that answered, and the orientation did not run that case (T10). Jefferson passes pi exactly the pair pi uses, so it reproduces pi's pairing rather than inventing one; no scenario pins it, and a Jefferson test would only pin its own fake's numbers. The live check does not exercise it.
