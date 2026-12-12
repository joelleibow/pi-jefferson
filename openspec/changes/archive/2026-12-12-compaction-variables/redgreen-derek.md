# Red/green spike: compaction-variables

Every check the design and the delta specs imply has a red at `f3ef683` and a green under the smallest change the design specifies, except the three pins, which were already green at the base and are recorded as pins, and the checks this report names under **Gaps**. Nothing outside the temporary copy was touched, no model call was made, and the copy is the only place anything was committed.

## How the spike ran

- **Base:** `f3ef683` on `format-arithmetic`, which is the checkout's HEAD. `git status` there showed only files under `openspec/changes/compaction-variables/`, as the brief said; no code file differs from the commit.
- **The copy:** `mktemp -d` gave `/var/folders/bg/vzcr9n991d90wx8q5g5n8jhc0000gn/T/tmp.ADvvqrAEcQ`. `git archive f3ef683 | tar -x` filled it, `git init` made its own repository, and `pnpm install --frozen-lockfile` installed its dependencies inside it (pnpm 12.17.0, `@earendil-works/pi-coding-agent` 1.4.0, `@earendil-works/pi-tui` 1.4.0). Nothing links to another checkout's `node_modules`.
- **Runners:** the project's own — `node --test` for the suite and `pnpm typecheck` for the types. Node 26.13.1 as installed, and Node 22.22.0 through `fnm exec --using=22.22.0`, because the statusline deltas pin ICU-written strings.
- **The red state:** the base sources with the change's tests present. All 51 new tests were written before any source changed, and each was then run against the base on its own: **48 fail and 3 pass**, and each failure is quoted below at the assertion it failed. (The first full base run, before A19, A20 and A23 gained the control that makes an "unknown" answer distinguish itself from an absent feature, showed 46 failures; those three were strengthened afterwards.) `pnpm typecheck` at that state reports **81 errors, exit 1**.
- **The green state:** the base suite was **1317 tests, all passing**; the change adds 51 tests and none else, so **1368 tests, 0 fail** on both Node versions, with `pnpm typecheck` at **exit 0**.
- **No model call.** Every measurement is a local run in the copy.

## The smallest change the design specifies

Code only; the Markdown the change also owes is listed under Gaps, because a spike does not write it.

| Action | Path | Lines |
| --- | --- | --- |
| create | `extensions/jefferson/data/compaction-limit.ts` | 52 |
| create | `extensions/jefferson/components/variables/compaction.ts` | 32 |
| modify | `extensions/jefferson/data/session-data-store.ts` | +99 |
| modify | `extensions/jefferson/data/session-data-feed.ts` | +5 |
| modify | `extensions/jefferson/components/variables/compact-count.ts` | +3 |
| modify | `extensions/jefferson/shipped.ts` | +2 |

The test-side change is 51 tests plus the harness seam: `SessionOptions.branchEntries`, `SessionOptions.settings`, the fake `pi.getSettings()` and `reads.branch` / `reads.settings`, as C1 and C2 state them.

## Notes

**Two seams, and which check reads which.** A store case cannot reach pi's real resolver at the base, because the file that holds it is what the change creates; so the store's cases hand the store a counting stand-in whose answer is the window minus the reserve it is passed. That is the seam CR-3 created — the resolver is an injected dependency, not the unit under test. The resolution itself is proved separately, through the faked `pi.getSettings()` boundary with pi's real `SettingsManager` and `getCompactionSettings`, in eleven cases in `tests/session-data-feed.test.ts` (A16–A26). No case mocks the store.

**Pins (already green at the base).** A45 (a document written before the change renders as it rendered), A46 (no shipped instrument names either name, and `context`'s default is unchanged) and A51 (the count takes no subscription) were exit 0 at the base commit as well. The base suite's existing tests already pin most of what they claim — `context`'s default format, the twelve shipped declarations, the eight headings, and a session with no compaction name — so no new test can fail on them. They are recorded as pins, not reds.

**Mutations: the new tests were shown catching mistakes.** Each was applied in the copy, run, and reverted; the suite was green again after each.

1. Count `entries` instead of the branch → A8 and A50 failed (`undefined !== 2` / `'Lorem ips…' !== '2'` when counting the session's three).
2. Derive the limit on every sample, ignoring the key → A3, A4 and A5 failed on the derivation count; A26 stayed green, as it should, because it counts the settings read and not derivations.
3. Answer `?` when the limit is unknown → A36 and A37 failed.
4. Run the scan block on every sample instead of on its key → A3 failed on `a render that moved nothing walks the branch no second time`.

**Node 22 and Node 26.** The full suite is green on 22.22.0 and 26.13.1. The one string in this change that the platform writes is the negative ratio `-25` in A30, which goes through `number-format.ts`'s `Intl` path in `en-US`; `400k`, `-400k`, `-1.5k`, `-500` and `2` are the shared `compactCount` and a `String(...)`, which no ICU build can move.

**Four existing expectations had to change, and each is a repair the design implies rather than a new decision.**

- `tests/session-data-store.test.ts`'s "the seeded datums, every instant and the render's instant, in order" pins `Object.keys(sample())` literally; `Readings` gains two required members, so the list gained `compactionLimit` and `compactions`. This is the one edit in the change that changes an existing expectation rather than adding to it, and it is exactly what O1 and C8 make true — flagged for Michael rather than settled here.
- Every live `Readings` fixture gained `compactionLimit: undefined, compactions: 0`, because a session with no compaction counts zero and not unknown. Every released (`unknown`) fixture gained both as `undefined`.
- `tests/registration.test.ts`'s `names` and `numbered` lists gain the two names.
- `tests/configuration.test.ts`'s "each of Jefferson's variables counts from the instant of the reading it shows" list gains the two names and their instants.

**A bar takes no modifier.** A31 first wrote `$bar(contextTokens / compactionLimit * 100)|accent` and the document was rejected: a bar draws no modifier. The implementer's version of the statusline delta's "negative limit against the bar" scenario keeps the format plain.

**A false green this tool can report.** `node --test --test-name-pattern="…"` whose pattern matches no subtest exits 0 with one passing file-level test. A label whose name is not in the test therefore measures a pass it did not earn; every command below was checked to select exactly one test. The bare `^A1 ` style pattern also collides with the `A1`–`A40` labels earlier changes left in `configuration.test.ts`, so each command carries enough of its own test name to be unambiguous.

**One check has no test path, so it is not in the table.** A53, the store's two required options: its red is `pnpm typecheck` at **exit 1 with 81 errors**, the first being `tests/configuration.test.ts(49,3): error TS2353: Object literal may only specify known properties, and 'compactionLimit' does not exist in type 'Readings'`, and its green is `pnpm typecheck` at **exit 0**. It names no test, so it cannot satisfy the inventory's "one test path" column.

Three checks are **pins**, green at the base commit, so they are not inventory rows. Michael accepted A45 and A46 as pins (`redgreen-resolve.md`, redgreen/A45 and redgreen/A46); each task citing one names the mutation it is shown catching. A51 was green at the base for the wrong reason, and the design now has it assert first that its document is accepted (redgreen/A51), so it awaits the pending proof round. The rows as measured:

- A45: `node --test --test-name-pattern="^A45 a document written" tests/configuration.test.ts`, exit 0 at the base and after.
- A46: `node --test --test-name-pattern="^A46 no shipped instrument" tests/instrument.test.ts`, exit 0 at the base and after.
- A51: `node --test --test-name-pattern="^A51 the count takes" tests/jefferson.test.ts`, exit 0 at the base and after, superseded by redgreen/A51.

## Check Inventory

| Label | Test path | Command | Red | Green |
| --- | --- | --- | --- | --- |
| A1 | `tests/notice.test.ts` | `node --test --test-name-pattern="^A1 a negative count" tests/notice.test.ts` | exit 1 — `the shared formatter's answer for -400000`: `'-400000' !== '-400k'` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A2 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A2 no context usage" tests/session-data-store.test.ts` | exit 1 — `pi's settings are read on every sample, whether or not a name asks`: `0 !== 1` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A3 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A3 two renders with" tests/session-data-store.test.ts` | exit 1 — `the window minus the reserve`: `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A4 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A4 a change derives" tests/session-data-store.test.ts` | exit 1 — `undefined !== 170000` (the changed setting's limit) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A5 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A5 usage that returns" tests/session-data-store.test.ts` | exit 1 — `undefined !== 170000` (the known limit) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A6 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A6 a null token" tests/session-data-store.test.ts` | exit 1 — `the window and the reserve are both known`: `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A7 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A7 release reads the" tests/session-data-store.test.ts` | exit 1 — `undefined !== 170000` (the limit before the release) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A8 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A8 the count is" tests/session-data-store.test.ts` | exit 1 — `a compaction off the branch never shaped this context`: `undefined !== 2` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A9 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A9 a session with" tests/session-data-store.test.ts` | exit 1 — `undefined !== 0` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A10 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A10 an empty session" tests/session-data-store.test.ts` | exit 1 — `a null leaf and no entries still count nothing`: `undefined !== 0` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A11 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A11 a leaf move" tests/session-data-store.test.ts` | exit 1 — `undefined !== 2` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A12 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A12 an append no" tests/session-data-store.test.ts` | exit 1 — `undefined !== 0` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A13 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A13 compactionLimit and compactions" tests/session-data-store.test.ts` | exit 1 — `compactionLimit is an instant name` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A14 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A14 each new datum" tests/session-data-store.test.ts` | exit 1 — `undefined !== 0` (the count's instant after the first sample) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A15 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A15 a compaction setting" tests/session-data-store.test.ts` | exit 1 — `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A16 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A16 the reserve in" tests/session-data-feed.test.ts` | exit 1 — `the selected model's own override`: `undefined !== 150000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A17 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A17 a reserve at" tests/session-data-feed.test.ts` | exit 1 — `pi clamps no reserve, and neither does Jefferson`: `undefined !== -200000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A18 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A18 a reserve equal" tests/session-data-feed.test.ts` | exit 1 — `undefined !== 0` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A19 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A19 automatic compaction off" tests/session-data-feed.test.ts` | exit 1 — `the same settings with the trigger on read known`: `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A20 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A20 a setting pi" tests/session-data-feed.test.ts` | exit 1 — `undefined !== 170000` (the accepted control) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A21 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A21 an entry that" tests/session-data-feed.test.ts` | exit 1 — `pi validates only the selected model's key`: `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A22 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A22 a truthy enabled" tests/session-data-feed.test.ts` | exit 1 — `the "no" … is truthy` message: `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A23 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A23 a falsy enabled" tests/session-data-feed.test.ts` | exit 1 — `and a truthy value reads on`: `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A24 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A24 a null or" tests/session-data-feed.test.ts` | exit 1 — `pi's ?? true default resolves it to on`: `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A25 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A25 a model selection" tests/session-data-feed.test.ts` | exit 1 — `model A's override against A's window`: `undefined !== 150000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A26 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="^A26 the feed hands" tests/session-data-feed.test.ts` | exit 1 — `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A27 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A27 the limit's own" tests/configuration.test.ts` | exit 1 — `the document is accepted: … was rejected ("compactLimit"'s format names a variable Jefferson does not provide: "$compactionLimit")` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A28 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A28 a negative limit" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactionLimit"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A29 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A29 context measured against" tests/configuration.test.ts` | exit 1 — the document was rejected (`"context"`'s format names `"$compactionLimit"`) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A30 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A30 a reserve past" tests/configuration.test.ts` | exit 1 — the document was rejected (`"context"`'s format names `"$compactionLimit"`) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A31 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A31 a negative limit" tests/configuration.test.ts` | exit 1 — the document was rejected (`"context"`'s format names `"$compactionLimit"`) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A32 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A32 a limit of" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactionLimit"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A33 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A33 a zero limit" tests/configuration.test.ts` | exit 1 — the document was rejected (`"context"`'s format names `"$compactionLimit"`) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A34 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A34 a zero limit" tests/configuration.test.ts` | exit 1 — the document was rejected (`"context"`'s format names `"$compactionLimit"`) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A35 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A35 after a compaction" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactionLimit"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A36 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A36 automatic compaction off" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactionLimit"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A37 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A37 no context usage" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactionLimit"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A38 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A38 a neighbour in" tests/configuration.test.ts` | exit 1 — `+ actual - expected`: the rejection warning where `undefined` was expected | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A39 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A39 the compaction count" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactions"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A40 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A40 a session with" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactions"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A41 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A41 a timed count" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactions"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A42 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A42 a first render" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactions"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A43 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A43 a leaf move" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactions"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A44 | `tests/configuration.test.ts` | `node --test --test-name-pattern="^A44 an equal count" tests/configuration.test.ts` | exit 1 — the document was rejected, naming `"$compactions"` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A47 | `tests/reference-content.test.ts` | `node --test --test-name-pattern="^A47 the two compaction" tests/reference-content.test.ts` | exit 1 — `$compactionLimit sits under Context: #Model $provider … #Context $contextTokens …` (the name is absent from the tab) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A48 | `tests/reference-content.test.ts` | `node --test --test-name-pattern="^A48 each compaction name" tests/reference-content.test.ts` | exit 1 — `no line named $compactionLimit in […]` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A49 | `tests/jefferson.test.ts` | `node --test --test-name-pattern="exported keys are pinned" tests/jefferson.test.ts` | exit 1 — `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '…/extensions/jefferson/components/variables/compaction.ts'` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A50 | `tests/jefferson.test.ts` | `node --test --test-name-pattern="^A50 the count is" tests/jefferson.test.ts` | exit 1 — `'Lorem ips…' !== '2'`: the default row renders, because the document is rejected | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A52 | `tests/jefferson.test.ts` | `node --test --test-name-pattern="^A52 a refused compaction" tests/jefferson.test.ts` | exit 1 — `pi reports its own error; Jefferson adds none`: `notified` holds the rejection | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A54 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^a leaf move moves the count's instant" tests/session-data-store.test.ts` | exit 1 — `undefined !== 2` (the count's own value) | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A55 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="the seeded datums, every instant" tests/session-data-store.test.ts` | exit 1 — the key list: `- 'compactionLimit'`, `- 'compactions'` after `cacheRebilling` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A56 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^A14 each new datum" tests/session-data-store.test.ts` | exit 1 — `the count is stamped at the store's creation`: `undefined !== 0` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A57 | `tests/session-data-feed.test.ts` | `node --test --test-name-pattern="a compaction or modelOverrides" tests/session-data-feed.test.ts` | exit 1 — `a compaction that is not an object reads pi's default`: `undefined !== 183616` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A58 | `tests/jefferson.test.ts` | `node --test --test-name-pattern="exported keys are pinned" tests/jefferson.test.ts` | exit 1 — `Error [ERR_MODULE_NOT_FOUND]` for `extensions/jefferson/data/compaction-limit.ts`, at that row's import | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A59 | `tests/configuration.test.ts` | `node --test --test-name-pattern="the limit's number is unrounded" tests/configuration.test.ts` | exit 1 — `the document is accepted`: the rejection naming `"$compactionLimit"` where `undefined` was expected | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A60 | `tests/jefferson.test.ts` | `node --test --test-name-pattern="^A51 the count takes" tests/jefferson.test.ts` | exit 1 — `the document is accepted, and a session with no compaction counts zero`: `'Lorem…' !== '0'` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A61 | `tests/registration.test.ts` | `node --test --test-name-pattern="A8 startup posts Jefferson's payload" tests/registration.test.ts` | exit 1 — `every name a statusline requirement gives the shared set`: `- 'compactionLimit'`, `- 'compactions'` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A62 | `tests/configuration.test.ts` | `node --test --test-name-pattern="each of Jefferson's variables counts from the instant" tests/configuration.test.ts` | exit 1 — `every variable the shared set holds is named once`: `+ 'compactionLimit'`, `+ 'compactions'` | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A63 | `tests/reference-content.test.ts` | `node --test --test-name-pattern="^B2 every one of Jefferson's variables carries" tests/reference-content.test.ts` | exit 1 — `every shipped variable is walked`, from the staged state Gaps 11 describes | exit 0 — ℹ tests 1, pass 1, fail 0 |
| A64 | `tests/session-data-store.test.ts` | `node --test --test-name-pattern="^a selected model alone, or a window alone, derives the limit once" tests/session-data-store.test.ts` | exit 1 — `the seed's window minus the reserve`: `undefined !== 170000` | exit 0 — ℹ tests 1, pass 1, fail 0 |

## Pending round

The one proof round after Stage 5, over exactly the ten tests `tasks.md` cites as `RG:pending` and the two pins it names. Nothing else was proved, and Gaps 11–12 record where the plan did not survive contact with the code.

**How it ran.** Same shape as the first round: base `f3ef683` on `format-arithmetic`, a full copy at `/var/folders/bg/vzcr9n991d90wx8q5g5n8jhc0000gn/T/tmp.kI9NtKHePa` filled from `git archive` with its own `git init`, and `pnpm install --frozen-lockfile` inside it (pi 1.4.0, pi-tui 1.4.0, pnpm 12.17.0). Nothing links to another checkout. Node 26.13.1 as installed, and 22.22.0 through `fnm exec --using=22.22.0`. No model call. The base checkout was not touched.

**Each pending task and its label.** Each row's command selected exactly one test and its report names that title.

| Task | Pending citation | Label |
| --- | --- | --- |
| 2.1 | the new case `a leaf move moves the count's instant only when the count changes` | A54 |
| 2.1, 2.5 | the key-order test "the seeded datums, every instant and the render's instant, in order, and no notice", whose list gains `compactionLimit` and `compactions`; both tasks cite that one test, so it carries one label | A55 |
| 2.2 | `A14 each new datum takes its instant from the sample whose reading first differs` | A56 |
| 2.2 | `a selected model alone, or a window alone, derives the limit once` | A64 |
| 2.3 | `a compaction or modelOverrides that is not an object reads pi's defaults` | A57 |
| 2.4 | the export-pin row for `data/compaction-limit.ts`, red at its own import | A58 |
| 2.6 | `the limit's number is unrounded` | A59 |
| 2.7 | `A51 the count takes no subscription` | A60 |
| 2.7 | `tests/registration.test.ts`'s "A8 startup posts Jefferson's payload", its two name lists | A61 |
| 2.7 | `tests/configuration.test.ts`'s "each of Jefferson's variables counts from the instant of the reading it shows" | A62 |
| 2.8 | `tests/reference-content.test.ts`'s "B2 every one of Jefferson's variables carries one of the eight headings", its `GROUPED` row and every-shipped-variable walk | A63 |

**Green state.** The smallest change the design specifies, as the first round's table gives it: `data/compaction-limit.ts` (39 lines), `components/variables/compaction.ts` (22), `data/session-data-store.ts` (+93), `data/session-data-feed.ts` (+5), `shipped.ts` (+2), with the harness's `settings` and `branchEntries` seams and the `Readings` literals taking the two members. `pnpm typecheck` exits 0. The full suite is **1324 tests, 0 fail on 26.13.1** and **1324 pass on 22.22.0** (base 1317, plus this round's 7 new tests: A54, A56, A57, A59, A60, A45, A46).

**Node 22 and Node 26.** A59's `184k 0` is the only string in this round that a platform formatter writes, through `$calc`'s `formatNumber` in `en-US`; the compact counts are hand-formatted. A59 is green on both: `ok 1 - the limit's number is unrounded` under 22.22.0, and `ℹ tests 1, pass 1, fail 0` under 26.13.1.

**The two pins.** Neither test exists at `f3ef683`, so both were written as tasks 2.8 gives them and measured at the base first: both exit 0 there, and exit 0 against the finished code. A mutation makes each exit nonzero, applied in the copy and reverted, with the suite green again after the revert.

- **A45**, `node --test --test-name-pattern="^A45 a document written" tests/configuration.test.ts`. Mutation: a lookup of `compactionLimit` in `resolveFormat`'s blanking, beside the values loop, answering nothing when its text is unknown — `const limit = lookup("compactionLimit"); if (limit.kind === "known" && arrivedText(limit.variable, "compactionLimit", undefined) === undefined) return { text: "", expiries: [] };`. Under it the pin exits 1 at its rendered-cells assertion; reverted, exit 0.
- **A46**, `node --test --test-name-pattern="^A46 no shipped instrument" tests/instrument.test.ts`. Mutation: `context`'s `defaultFormat` becomes `$contextPercent/$compactionLimit`. Under it the pin exits 1 with `jefferson.default.context's default format names no compaction variable`; reverted, exit 0.

**The mutations this round did not run.** The first round's "shown catching" mutations stay as they were recorded, and tasks 2.1–2.8's own "It is shown catching" sentences are the implementer's to act on. This round applied only the two `tasks.md` names.

## Gaps

1. **The design's "Sites the change makes false" omits three tests that pin completeness, and all three must change.** `tests/registration.test.ts`'s "A8 startup posts Jefferson's payload" holds two name lists (the shared set's names, and the names that carry a number); `tests/configuration.test.ts`'s "each of Jefferson's variables counts from the instant of the reading it shows" holds a third; and `tests/session-data-store.test.ts`'s key-order test holds a fourth expectation. The design names none of them, and its Changed table does not list `tests/registration.test.ts` at all. Evidence: red for each with `+ 'compactionLimit' + 'compactions'` where the pinned list ended, and green once the two names joined. The design's evidence sentence — "the set `rg cacheRebilling` finds" — does not find a name list.
2. **The value of `compactions` in a live fixture is `0`, and the design's wording does not say so.** "Every `Readings` literal … takes the two new required members" reads as if both are `undefined`; a live fixture is a session, and a session with no compaction counts zero. Evidence: three existing tests failed with `compactions: undefined` where the store read `0` (`a restore-style push carrying the seeded values changes nothing`, `a sample handed out earlier keeps its values after a later push`, `a sample handed out before disposal keeps its values`).
3. **An existing expectation had to be edited, not added to.** The key-order test above. Michael's gate should rule on it; I did not treat it as mine to settle, and it is the only such edit.
4. **The pi-resolution cases are placed in `tests/session-data-feed.test.ts`, not in the store's file.** The design asked for "one end-to-end test where a known limit renders" there and named the store file for "the derivation key, the count's key, release and the empty session". Eleven resolution cases had to move to the feed's file, because a store case at the base cannot import a resolver that the change creates without failing at a module load instead of at an assertion — the very red the design wants. Evidence: the eleven cases are A16–A26, and each failed at its assertion at the base.
5. **The design's "pinned strings" belong to another change.** `number-format.ts`'s strings are a Non-Goal and none is touched, so the only ICU-written string this change adds to a test is the negative ratio `-25` in A30; 22.22.0 and 26.13.1 agree on it, and the compact counts are hand-formatted. A future change that moves `number-format.ts` inherits the two-version requirement and this spike does not prove it.
6. **Joel's live check is unexercised.** All eight steps of `## Live Check` need a real pi, real models, `/settings`, `/reload`, `/tree` and `/compact`. Nothing here stands in for them, and seven of them are the only evidence for behaviours no test can reach: the `/settings` toggle with no append, the hand-edited file that waits for `/reload`, the post-compaction `?` beside a known limit, the `/tree` move with no `$notice` placed, and the reference's `Context` rows under a real theme.
7. **The virtual-model open question stays unpinned,** exactly as the design says. Nothing in the specs or the tests reaches a routed model whose window differs from its override key, and this spike did not add one.
8. **The pi floor below 1.4.0 is unverified here.** No release that lacks `getSettings` was installed in the copy, so the design's "pi exits at the first footer render" claim for 0.74.0–0.87.1 rests on the research it cites, not on this spike.
9. **The Markdown the change owes is unwritten,** by a spike's boundary: `docs/adr/0040-jefferson-reaches-pi-s-compaction-resolution.md` (new), `docs/instruments.md` (C7's rows, the three blanking reasons, the reserve sentence, the post-compaction state), `docs/notices.md` (the read half of "never reads or writes", the stale `showCacheMissNotices` name), `ARCHITECTURE.md` (four edits, including the restated "No datum is derived from a second read under another key" sentence) and `AGENTS.md` (the counts in "pi's rules, copied" and the new copy's clause). These are Doug Forcett's after the implementation gate.
10. **The `shortcut:` comment is review-only evidence, as RDY-7 states.** No test reads it, so nothing here proves it survives a later edit; A53's typecheck is what catches the rename it guards against.
11. **(pending-round) A63's red cannot be taken at the base, so it is staged inside 2.8.** `tests/reference-content.test.ts` imports `compactionVariables` statically, so with `GROUPED`'s row added and the file absent the whole file fails to load — which is not a red. The red `tasks.md` 2.8 describes was measured in the state it describes: both new source files present and `GROUPED`'s row added, with `shipped.ts` not yet spreading the set. It fails at `every shipped variable is walked`, and it is green the moment the spread lands. A base red would need a dynamic import in `GROUPED`, which the file's own convention does not use.
12. **(pending-round) A57 needs no `unknown` cast, and tasks.md 2.3's sentence assumes one.** The feed helper's `settings` option is typed `unknown`, so `{ compaction: "x" }` and the `modelOverrides` object pass as written. `tasks.md` says "The settings are cast through `unknown`, because the type refuses them", which describes an option typed as pi's `Settings`. The check and its red are the same either way; only the sentence differs.
