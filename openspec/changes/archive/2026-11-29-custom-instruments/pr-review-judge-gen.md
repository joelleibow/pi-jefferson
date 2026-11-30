# PR review: custom-instruments (PR #28)

Reviewed head commit: `8bf9f2d8ac3afa7db8162cce0ca148dbcd508746` (branch `custom-instruments`, base `shared-variables`).
Read: PR description and diff, `proposal.md`, the three spec deltas, and the code the diff touches and its callers. Ran `pnpm typecheck` (clean) and `pnpm test` (854 pass, 0 fail).
Assumed load: one person running pi in a terminal, one footer repaint per host frame. Nothing here has a many-users or many-processes concern.

## What this change does

A user can now define their own instruments in settings (`instruments.llm` with a `format`), and a format can show one variable for a set number of seconds with `$timed(name, seconds)`. The `notice` instrument's `seconds` option is gone; its default format is now `$timed(notice, 10)`. The store now records the instant each value last changed and sets one repaint timer for the earliest instant a showing timed piece runs out. Any instrument may now name `$notice`, and the notice subscriptions open when any placed format can name it.

I traced the flow end to end: document read (definitions, row keys, the block), parse (`$timed` grammar), bind (names, label count), render (hidden-piece rules, expiries), store (instants, one pending repaint, commit after each footer render), feed (late `openNotice`), and the late-bind join. I found no wrong result, crash or race against the proposal and specs. One user-facing doc promise is untrue (finding 1). The rest is small.

## Should fix

1. **The docs promise a behaviour that cannot happen** (`docs/formats.md:129`, `extensions/jefferson/components/variables/path.ts`, `extensions/jefferson/data/session-data-store.ts`)
   - **What this is:** The "timed piece" section says `$timed(path, 5)` "shows the directory's name for five seconds after you change directory".
   - **Problem:** The store never changes the working directory. `cwd` and `home` are constants read once at store creation (`const cwd = options.seed.cwd`), and their instants are only ever set to the creation time. A user who writes `$timed(path, 5)` and then changes directory sees nothing. The piece shows for five seconds after startup and never again. The spec scenario "A form after it" is honest ("within five seconds of the store's creation"); the user doc is not.
   - **Fix:** Reword the example in `docs/formats.md` to a value that does change, such as `$timed(model, 5)` ("for five seconds after you switch model"). Optionally also drop the `cwd` and `home` entries from `INSTANT_NAMES` and make `path`'s `changedAt` return the creation instant. That removes two always-equal instants and a `Math.max` that can never differ. This is about 6 lines, and it is optional.
   - **If we skip it:** Users read the docs, try the example, and report a bug that is really a wrong sentence.

## Nice to have

2. **The store's `sample()` now does four jobs** (`extensions/jefferson/data/session-data-store.ts`, `sample`, about L166-230)
   - **What this is:** `sample()` used to read usage and totals and build the result. It now also compares five pulled readings against the store's own copy and stamps their instants (context by key, totals by field, statuses by sorted pairs).
   - **Problem:** The change detection is correct and tested, but it sits inline between the scan cache and the return object, so a reader has to hold all of it in mind to see what a sample returns. `turnEnded` also calls `sample()` for its side effects, so the stamping runs from there too.
   - **Fix:** Move the stamping into one local function, for example `stampPulled(sampledAt, contextUsage, totals, statuses)`, called once from `sample()`. Split by job, not by line count.
   - **If we skip it:** The next reading someone adds makes the function longer, and a missed stamp is easy to write.

3. **The hidden-piece check is written three ways in `resolveFormat`** (`extensions/jefferson/format.ts`, the `arrived`, `texts` and final `map` blocks)
   - **What this is:** "Is this timed segment hidden?" appears as `timedPieces.get(index) === undefined` in the `texts` and final maps, and as the `hidden(index)` closure later on. `timedPiece` also repeats the lookup, known and value steps that the `values` loop above it does.
   - **Problem:** They must change together. If one drifts, a hidden piece could keep its style span or a shown piece could lose it.
   - **Fix:** Define `hidden` once, before `texts`, and use it in all three places. This saves about 4 lines.
   - **If we skip it:** Nothing breaks today. It is a small future-drift risk.

4. **A `notice` format written without `$timed` now never expires, with no warning** (`extensions/jefferson/components/instruments/notice.ts`; spec scenario "A notice format with no timed piece")
   - **What this is:** Before this change, a user with `"notice": {"format": "$notice|accent"}` and no `seconds` got the 10-second default. Now the same file shows the notice until a newer one replaces it.
   - **Problem:** The spec and `docs/configuration.md:271` both say this on purpose and give the migration, so it is a decision and not a bug. The only gap is that a document with `seconds` is refused loudly, while one with a bare `$notice` changes meaning silently.
   - **Fix:** None needed if the break is accepted. If it is not, a one-line startup warning for a `notice` format that names `$notice` with no `$timed` would catch it. That costs more code than it saves.
   - **If we skip it:** A user who only coloured their notice sees it stay on screen after the upgrade.

## Checked and found sound

- `$timed` grammar: every spec scenario shape (bare, empty, unclosed, space before comma, none after, second argument, 0, 61, 1.5, `08`, unknown name, provider name, kind text) is refused, and seconds 1 to 60 are accepted. A chain and a form after `)` attach to the timed segment.
- Hidden piece: edge whitespace is trimmed only at the content's edges, and the label is excluded through `labelCount`. Whitespace between two showing pieces stays. A format whose only content is hidden timed pieces drops the label, and a known empty value keeps it.
- One repaint: expiries are collected during a render and committed only after the footer render returns, so a throwing render leaves the old timer armed. Early fire re-arms, dispose cancels, and an empty set arms nothing. The notice path opens once through `openNotice`, and `release` blocks a late open.
- Late bind: the join runs `noticeNamed` only when holders exist for that name and its bound names include `notice`. An unplaced or refused instrument opens nothing, matching the three "held / never binds / unplaced" scenarios.
- Definitions: built before anything resolves, last one read, both spellings refuse together, a shipped name wins, and a dotted key defines nothing.
- Every Jefferson variable carries `changedAt` (17 of 17), and none for an extension's variable, which `$timed` refuses at parse.

## Verdict

Verdict: fix 1 first (a one-line docs change). The code matches the proposal and the specs.

Lean: -10 lines possible (findings 1 optional part, 3).

Not checked: I did not run pi itself, so the real host's repaint timing and the footer's behaviour on a live notice are checked only through the tests' fake clock and scheduler. I did not read the ADR bodies line by line. ADR 0011's body still describes the store converting seconds, and its header says it was narrowed.
