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
| create | `extensions/jefferson/data/compaction-limit.ts` | Turn pi's `compaction` settings, the selected model's provider and id, and the reported window into the limit or unknown: pi's `getCompactionSettings` resolution under the one narrow catch, then pi's trigger arithmetic with its `shortcut:` comment. |
| create | `extensions/jefferson/components/variables/compaction.ts` | The two names: each one's text, number, last-change instant, `Context` heading and one-line meaning. |
| create | `docs/adr/0040-jefferson-reaches-pi-s-compaction-resolution.md` | The record of why Jefferson reaches pi's resolution rather than copying it, and why Jefferson never keeps a second one. |

**Why `data/compaction-limit.ts` cannot live in an existing module.** The feed wires host events, readers and the release; it holds no rule. The store holds data and imports no host value: its header says the feed supplies readers, never a host handle (`session-data-store.ts`:2), and the catch has to run against pi's real resolver in a test, which needs the host package imported somewhere. A variable file reads the store and never host state (`AGENTS.md`, "Adding an instrument", step 3), so the resolution cannot live in `components/variables/`. The new file is the one place that changes when pi moves this rule on a pin bump, and `data/` may import a host package (`ARCHITECTURE.md`:68; its "Import direction").

**Why `components/variables/compaction.ts` is its own datum file.** `AGENTS.md` step 1 puts one datum group in one file under `components/variables/`, and `shipped.ts` spreads each file into the shared set. The two names are one group: both describe pi's compaction, both sit under `Context`, and one file gives `shipped.ts` one import instead of two. Two alternatives lost. `context.ts` owns the window the limit subtracts from, but it would then hold a host resolution and a copied rule inside the context group. `branch.ts` walks the branch the count is read from, but the count is a compaction fact, not a branch name or status.

**Why the ADR is a new file.** S11 asks for a record of a decision that outlives this change: Jefferson reads pi's compaction settings through pi's own resolver, and keeps no second resolution. `docs/adr/` is where this repository keeps reasons that outlive a change (`AGENTS.md`, "Where decisions live"), and `0040` is free after `0039-a-format-calculates.md`.

### Changed

| Action | Path | What changes |
| --- | --- | --- |
| modify | `extensions/jefferson/data/session-data-store.ts` | Two required `Readings` members and their instant names; the per-sample settings read and the keyed derivation; the branch read in the scan; the released sample's literal; `turnEnded`; two required options. |
| modify | `extensions/jefferson/data/session-data-feed.ts` | Injects the settings reader and the resolver at the store's creation (`:52`). |
| modify | `extensions/jefferson/components/variables/compact-count.ts` | The negative branch, first in the function. |
| modify | `extensions/jefferson/shipped.ts` | Imports `compactionVariables` from `./components/variables/compaction.ts` and spreads it into `variables` directly after `...contextVariables`, so the declaration order mirrors the `Context` heading the reference draws. |
| modify | `tests/session-harness.ts` | `branchEntries`, `settings`, `reads.branch`, `reads.settings`. |
| modify | `tests/session-data-feed.test.ts` | `fakePi.getSettings`, and one end-to-end test where a known limit renders. |
| modify | `tests/session-data-store.test.ts` | The derivation key, the count's key, release and the empty session, and three store-creation sites to fill. |
| modify | `tests/configuration.test.ts` | The rendered texts, the negative and zero cases, the blank instrument and its neighbour, in the pattern of `:708`. |
| modify | `tests/notice.test.ts` | The negative rows beside the pinned compact-count table. |
| modify | `tests/instrument.test.ts` | Its store-creation site, and the shipped-instrument assertion that neither name is used. |
| modify | `tests/jefferson.test.ts` | The shipped-file export pin and `INSTANT_NAMES`. |
| modify | `tests/reference-content.test.ts` | The datum-file-by-heading list. |
| modify | `tests/row-renderer.test.ts`, `tests/footer-setup.test.ts` | The new required store options at each store-creation site. |
| modify | `docs/instruments.md` | The shared-variables rows, the blanking reasons and their remedy, the reserve sentence, and the post-compaction state, as C7 details. |
| modify | `docs/notices.md` | The read half of "never reads or writes", and the stale `showCacheMissNotices` name, as C7 details. |
| modify | `ARCHITECTURE.md` | The new `data/` part, the feed's two new readers, the store's two new datums. |
| modify | `AGENTS.md` | The counts in "pi's rules, copied", and the new copy's clause, as C7 details. |
| none | `README.md` | No change: it lists no variable name and links to `docs/instruments.md`, which is where the two names appear. |

### Sites the change makes false

- `tests/session-harness.ts`: the two options and the two counters C1 and C2 answer for.
- The seven `createSessionDataStore(` sites a required option refuses: `session-data-feed.ts`:52; `session-data-store.test.ts`:70, `:137`, `:817`; `row-renderer.test.ts`:549; `footer-setup.test.ts`:29; `instrument.test.ts`:432.
- Every `Readings` literal, in about ten files: the set `rg cacheRebilling` finds (`michael-orientation.md` T14). Each takes the two new required members by path, not by a count kept here.
- `session-data-store.ts`: the four datum sites C8 names.
- `tests/jefferson.test.ts`:794-862, which pins every shipped file and its exports, and `:820`, which pins `INSTANT_NAMES`; `tests/reference-content.test.ts`:95-101, which lists the datum files by heading.
- `AGENTS.md`'s three counts, `docs/notices.md`'s two sentences, and `ARCHITECTURE.md`'s parts list, feed paragraph and store paragraph, all as C7 details.

## Council Obligations

| ID | Design answer | Evidence |
| --- | --- | --- |
| C1 | The seam is in `tests/session-harness.ts`: `SessionOptions.branchEntries` defaults to the session's entries, the session-manager fake's `getBranch` returns `host.branchEntries ?? host.entries`, and each call counts in `reads.branch`. The store reaches it through the reader the feed already supplies (`readBranch`, `session-data-feed.ts`:68), which the store already holds (`session-data-store.ts`:205, `:224`), and never through a new host call. A harness test sets entries `[a,b,c]` with `branchEntries` `[a,b]` and asserts the count is 2 where the session holds 3, so an implementation that counted `getEntries()` fails. | Ruling 7's seam ran in a copy: the probe read 3 and 2, `tsc` passed, and 1317 of 1317 tests passed. |
| C2 | The seam is `SessionOptions.settings`, default `{}`, which the fake `pi.getSettings()` returns as a clone of the current session's settings, counted in `reads.settings`, typed `ReturnType<ExtensionAPI["getSettings"]>`. The store's two new options are required, so typecheck refuses the seven `createSessionDataStore(` sites until each passes its readers, and one feed test asserts a known limit end to end through the faked `pi` boundary and the real resolver. | Ruling 7: with the root `Settings` type `tsc` failed with TS2305 and with the `ReturnType` form it passed, with 1317 of 1317 tests green. The seven sites are listed under "Sites the change makes false". |
| C4 | The call is `SettingsManager.inMemory({ compaction: pi.getSettings().compaction }).getCompactionSettings(model)`: the resolution pi's own trigger makes, given only the keyed input, which measured identical to `inMemory(fullSettings)`. `model` is the selected model's provider and id, the store's own held values, or `undefined` when the store holds no model, which is what pi passes when it has none. `docs/adr/0040-jefferson-reaches-pi-s-compaction-resolution.md` records why the resolution is reached rather than copied: a copy would duplicate pi's validation, drift at a pin bump, and speak for a trigger pi never applies, and a second `SettingsManager.create` would read the files and miss a `/settings` toggle. | Orientation T3 and S11; `research-chidi.md` Q1 (the resolver matched the live manager on 1.4.0 and 1.9.1 for four model keys; `model` arrived in 0.86.0, and 0.74.0 and 0.80.1 take none); CR-3's equivalence probe. |
| CR-3 | The key has four parts, each compared with `===` against the last derivation's: `JSON.stringify(compaction)`, which is `undefined` when pi holds no `compaction`; the selected model's provider; its id; and the window the sample read. `getSettings()` returns a fresh clone on every call, so reference equality would never hit. Equal clones stringify equal (measured). A value that differs only in key order, as `/settings` produces by adding `enabled` at the end, costs one extra derivation and never a stale read, because pi's resolution reads the same fields from both. The feed injects the resolver as it already injects `cacheReadRate` (`session-data-feed.ts`:48-49 and `:71`), so the store imports no host value and a test counts calls at the seam instead of spying on internals. The settings are read every sample; the derivation runs only when the key moves. | 4.92 µs keyed against 19.35 µs unkeyed per sample, with 19,999 key hits in 20,000; `inMemory({compaction})` resolved identically to the full settings on both versions; the `cacheReadRate` precedent and the store header's "readers, never a host handle". |
| C6 | The catch is the one "The reading" describes, so a wiring fault or a fake without `getSettings` throws in a test instead of reading unknown. The import is by name, with no guard, no feature check, no fifth unknown case and no peer change. The Migration Plan's "The pi floor and the residual" classifies every published pi. | Ruling 6's measured API presence across ten releases; pi `docs/packages.md`:112 for the `*` range; `ARCHITECTURE.md`:68 for the host import in `data/`; workspace `AGENTS.md`, "Strict and loud at contract boundaries". |
| C7 | One docs task. `docs/instruments.md`'s "## The shared variables" gains the two rows beside `$contextTokens` and `$contextWindow`, plus a note naming the three pi-owned reasons the limit is blank (no context usage, automatic compaction off, a setting pi refuses) and the remedy, a window instrument beside it. One sentence says a reserve at or above the window makes pi compact at every check, so a ratio against the limit means nothing there. A second names the post-compaction state, where the ratio reads `?` until the next response. The same pass narrows `docs/notices.md`:22 to "never writes", replaces `:24`'s stale `showCacheMissNotices` with pi 1.6.0's `notices.*` names, and moves `AGENTS.md`'s counts with the new copy's clause. No fault is threaded to the ledger. | B19, because documentation never blocks; rulings 3, 12 and 13; orientation T13; `research-chidi.md`'s changelog table (1.6.0); C7's docs inventory. |
| C8 | `INSTANT_NAMES` (`session-data-store.ts`:62-69) gains `compactionLimit` and `compactions`. The per-sample pulled block reads the settings and derives the limit; the released sample's literal (`:457-470`) writes both as `undefined` and drops the readers; `turnEnded` (`:444-455`) compares the count with the scan's datums by value, and the limit takes its instant from the sample that first reads a change, as every pulled value does. Each variable's `changedAt` reads its own instant. The limit refreshes only at a render: a turn boundary never repaints for it, and only the existing `model_select` repaint does. | Those sites, named by symbol; `tests/jefferson.test.ts`:820 pins `INSTANT_NAMES`; ruling 14. |
| STRUCT-02 | The standalone provenance requirement is gone. One clause in "The reserve is the one pi resolves" names the trigger as a copy of pi's `shouldCompact`, with pi's file, lines and version, and carries no scenario. The code side is one `shortcut:` comment in `data/compaction-limit.ts`, and the File Boundary names that file. | Ruling 12; `AGENTS.md`, "pi's rules, copied"; the living precedent "A cache miss is the miss pi's own rule names". |
| RDY-7 | The provenance is checked by review, not by a test: `tasks.md` carries one check where the reviewer reads the `shortcut:` comment and matches it to pi 1.4.0's `shouldCompact`. No scenario and no grep assertion exists, so nothing under `tests/` depends on a comment. | Ruling 12 (the reviewer observes the comment); `rg shortcut:` finds the existing comments and no test greps for them. |
| RDY-10 | The observable is the harness's `notified` list. While a refused setting is sampled it stays empty, and a control in the same test file makes a document fault, a format naming an undeclared variable, reach `ctx.ui.notify`, so the assertion can fail. `tasks.md`'s Check Inventory carries that control. | Ruling 15's probe produced exactly one `notified` entry for a document naming an undeclared `$compactionLimit`, so the control path is live. |
| O1 | The resolution and the copy live in a new `data/compaction-limit.ts`, injected by the feed; the store holds no host value. `Readings` gains `compactionLimit` and `compactions`, each a number or `undefined`, both required, because every sample resolves each one: unknown is written as `undefined` the way `contextUsage` writes it, so a literal that omits either one is a typecheck error rather than a silent blank. `notice` stays the only optional member, because the store holds a notice only after one arrives. | `Readings` (`session-data-store.ts`:76-106) makes every member but `notice` required and writes unknown as `undefined`; `ARCHITECTURE.md`:68 lets `data/` import a host package; `AGENTS.md` step 3 keeps host state out of a variable. |
| O3 | The branch walk sits in the scan block that already calls `readEntries`, on the same `(sessionId, leafId)` key, so `getBranch` runs only when that key moves. The store's "one read serves both walks" comment concerns `getEntries` and stays true: the count adds a different host read, `getBranch`, not a second read of the same one. Equal `(sessionId, leafId)` means an equal branch, because pi's session manager only appends: `_appendEntry` pushes the entry and moves the leaf to its new id, and it is the only push (`session-manager.js`:845-849 in 1.9.1, :815 in 1.4.0); `branch()` moves the leaf without modifying or deleting an entry (:1196-1207); every whole-list replacement takes a new session id (:717-731, :740-743, :1317-1318, :1347-1348); and entries change in place only in load-time migration. An empty session's leaf is `null`, and the empty branch counts `0`. Its first append moves the leaf to that entry's id, and `resetLeaf()` returns it to `null`, so every transition moves the key. | `session-data-feed.ts`:68 supplies `readBranch`; `session-data-store.ts`:205 and `:224` hold the reader and `:296` the comment; ruling 14. |
| O5 | The answer is the steps under `## Live Check` below, each recorded in `tasks.md` as `Joel observes`: a scratch trusted project with a model override and no `compaction.enabled`; a model switch; the `/settings` toggle with its blank and its neighbour; the scratch project's hand edit that waits for `/reload`; `/compact` with the count, the timed piece and the `?` ratio; a `/tree` move with no `$notice` placed; `/jefferson` showing both names under `Context`; and the restore of the three global keys the check writes. No step edits `~/.pi/agent/pi-jefferson.json`. | Rulings 8 and 11; orientation O5 and T16; B16 and B17. |
| RDY-11 | The Migration Plan states it: additive and stateless, so reverting PR #34 rolls back both `$calc` and the compaction names together; an earlier Jefferson rejects a document that names either name, renders the default row and tells the user why; no post-merge actions. | The downgrade was measured on this branch: a document naming `$compactionLimit` rendered the default row with one notice; ADR 0032's Consequences. |
| STRUCT-01 | The negative text goes in the shared `compactCount` as its first statement, `count < 0` answering `"-" + compactCount(-count)`, beside the pinned table in `tests/notice.test.ts`. The limit gets no private formatter. Three rows join that table: `-400000` writing `-400k`, `-1500` writing `-1.5k`, and `-500` writing `-500`. | Ruling 4's remedy in a copy: those outputs, `-0` and `0` both writing `0`, 1317 of 1317 tests passed, and `rg compactCount(` showed only non-negative callers. |
| STRUCT-06 | Two requirements stay, one per name: the limit carries four unknown cases and an unclamped number, the count is never unknown until release and is never negative, and one requirement would mix two contracts and push the paragraph past the 500-character cap `openspec validate --strict` enforces. | `openspec validate --strict`'s cap; ADR 0032's first bullet; `openspec validate compaction-variables --strict` passes with both bodies under that cap. |

## Decisions

### The reading

The store's sample gains two calls and one derivation. It reads pi's settings through a reader the feed supplies, compares the key CR-3 names, and calls the injected resolver only when the key moves. The resolver answers the limit or `undefined`. Nothing in the sample throws on host state: in `data/compaction-limit.ts`, `SettingsManager.inMemory({ compaction })` is built outside the try, because it validates nothing. Every shape measured constructs on 1.4.0 and 1.9.1 and resolves to pi's defaults: a number, a string, `null`, `true`, an array, or a `modelOverrides` that is not an object. The try holds only `getCompactionSettings(model)`, the one call that refuses a setting, and its catch answers `undefined`. `pi.getSettings()` runs in the feed's reader, outside both, and throws only on a stale context or on a host without it. The trigger arithmetic cannot throw. The usage reader already answers `undefined`, and the release drops the readers, so no read outlives its context. A wiring fault or a fake without `getSettings` fails a test loudly (C6). The two new members, their instant names and `changedAt` are O1's and C8's answers.

**When the limit is unknown.** The limit is `undefined` in exactly four cases, each set by one input:

(1) **No context usage.** `readUsage` answers `undefined`, which pi does with no model or with a window at or below 0 (`agent-session.js`:3647-3653 in 1.9.1). The window comes only from that reading, so a missing window is this case. The sample writes `undefined`, runs no derivation, and leaves the last derivation's key as it is.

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

Two tests pin the set. `tests/reference-content.test.ts`:95-101 lists the datum files by heading and checks every shipped name's group, heading and meaning; `tests/jefferson.test.ts`:794-862 pins every shipped file and its exports. Neither counts the set: both check it name by name, so no numeric total needs updating.

### Alternatives weighed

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
- **After a compaction.** pi reports no token estimate until the next response, so the ratio writes `?` and the bar keeps an empty track. → Documented beside the example (T9), and pinned in the statusline delta.
- **A settings change pi never announces.** A `/settings` toggle shows at the next render; a hand-edited `settings.json` waits for `/reload`. → The Freshness scenarios state exactly that, and Joel observes the pi-side halves in step 3 and step 4.
- **`/tree` with no `$notice` placed.** The count updates at pi's own next draw, which nothing here requests. → Named as Joel's step 6; the count behaves like `$totalMessages` after a move.
- **A registry refresh that swaps the model object.** pi looks the model up again by the same provider and id and fires no `model_select` (`agent-session.js`:2879-2889 in 1.9.1). The store's pair, seeded at session start (`session-data-feed.ts`:54-55) and updated only by `model_select` (:75-76), stays the pair pi passes. Only the window can change, and the window is read every sample from `getContextUsage()`, so the key moves. → The next render derives the new limit; no subscription is added.
- **A pi from 0.74.0 through 0.87.1.** It lacks `getSettings`, so a sample would throw. → The Migration Plan's floor classification; no guard is added (C6).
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
- **0.74.0 through 0.87.1.** These lack `getSettings`, so a sample there would throw.
- **Before 0.74.0.** No release of the package exists, and Jefferson already imports runtime values from it (`startup.ts`:7), so this change moves no floor there.

The `SettingsManager` import is by name with no guard (C6).

**The live check.** The steps are under `## Live Check` below, and each is a `tasks.md` task marked `Joel observes`.

## Live Check

Every step is one task in `tasks.md`, marked `Joel observes`. Joel's own `~/.pi/agent/pi-jefferson.json` is never edited (B16). The check writes three keys in `~/.pi/agent/settings.json`: `defaultProvider` and `defaultModel` when the model is switched (`settings-manager.js`:575-581), and `compaction.enabled` when the `/settings` toggle is used. Step 1 notes them and step 8 restores them.

1. **Set up.**
   - Note the values of `defaultProvider`, `defaultModel` and `compaction.enabled` in `~/.pi/agent/settings.json`; `compaction.enabled` may be absent.
   - Choose model A, any model you can select.
   - Choose model B, one with no entry under `compaction.modelOverrides` in that file. A global per-model value beats the project's ordinary reserve.
   - Make a scratch directory with `.pi/settings.json`:
     ```json
     { "compaction": { "reserveTokens": 30000, "modelOverrides": { "<provider>/<model A id>": { "reserveTokens": 50000 } } } }
     ```
     It leaves `compaction.enabled` out, because a project value would win the merge and mask the toggle (T16).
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
   - Start pi there and choose `Trust (this session only)`, so pi stores no trust for the directory. Answer the same way if pi asks again.
   - Expect: with automatic compaction on, the timed piece shows `0` for the first eight seconds (ruling 8).

2. **Switch models.** Select model A with `/model`, then model B, sending one prompt on each so that pi reports usage.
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

8. **Restore.** Quit pi. Set `defaultProvider`, `defaultModel` and `compaction.enabled` in `~/.pi/agent/settings.json` back to the values noted in step 1, removing `compaction.enabled` if it was absent. Delete the scratch directory.

## Open Questions

- **A virtual model selection.** Under a routed model the override key follows the selected model and the window follows the physical model that answered, and the orientation did not run that case (T10). Jefferson passes pi exactly the pair pi uses, so it reproduces pi's pairing rather than inventing one; no scenario pins it, and a Jefferson test would only pin its own fake's numbers. The live check does not exercise it.
